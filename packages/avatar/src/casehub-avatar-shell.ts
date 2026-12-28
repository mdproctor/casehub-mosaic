import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { AvatarMessage } from './types.js';
import './visualisations/avatar-voice-only.js';
import './visualisations/avatar-kit-bars.js';
import './visualisations/avatar-pulse.js';
import './visualisations/avatar-waveform.js';

export type VisualisationType = 'voice-only' | 'kit-bars' | 'pulse' | 'waveform' | 'talking-head';

@customElement('casehub-avatar-shell')
export class CasehubAvatarShell extends LitElement {
  @property({ type: String }) visualisation: VisualisationType = 'voice-only';
  @property({ type: String, attribute: 'ws-url' }) wsUrl = '';

  @state() private _amplitude = 0;
  @state() private _active = false;
  @state() private _connected = false;

  private _ws: WebSocket | null = null;

  static override readonly styles = css`
    :host {
      display: block; position: relative;
      background: var(--pages-surface, #1a1a1a);
      border-radius: var(--pages-radius-lg, 8px);
      overflow: hidden; min-height: 120px;
    }
    .vis-container { width: 100%; height: 100%; min-height: 120px; }
    .controls {
      position: absolute; bottom: 8px; right: 8px;
      display: flex; gap: 4px;
    }
    .vis-btn {
      padding: 4px 8px; font-size: 10px; cursor: pointer;
      border: 1px solid var(--pages-neutral-5, #555);
      border-radius: var(--pages-radius-sm, 4px);
      background: var(--pages-neutral-2, #2a2a2a);
      color: var(--pages-neutral-11, #ccc);
    }
    .vis-btn.active {
      background: var(--pages-accent-3, #1e3a5f);
      border-color: var(--pages-accent-6, #3b82f6);
      color: var(--pages-accent-11, #93c5fd);
    }
  `;

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'region');
    this.setAttribute('aria-label', 'Avatar visualisation');
    if (this.wsUrl) this._connect();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this._disconnect();
  }

  setAmplitude(value: number): void {
    this._amplitude = Math.max(0, Math.min(1, value));
  }

  setActive(active: boolean): void {
    this._active = active;
  }

  private _connect(): void {
    if (this._ws) return;
    try {
      this._ws = new WebSocket(this.wsUrl);
      this._ws.onopen = () => { this._connected = true; };
      this._ws.onmessage = (event) => { this._handleMessage(event); };
      this._ws.onclose = () => { this._connected = false; this._ws = null; };
    } catch {
      this._connected = false;
    }
  }

  private _disconnect(): void {
    this._ws?.close();
    this._ws = null;
    this._connected = false;
  }

  private _handleMessage(event: MessageEvent): void {
    try {
      const msg: AvatarMessage = JSON.parse(event.data);
      this.dispatchEvent(new CustomEvent('avatar-message', {
        detail: msg, bubbles: true, composed: true,
      }));
    } catch { /* ignore malformed messages */ }
  }

  private _setVisualisation(type: VisualisationType): void {
    this.visualisation = type;
    this.dispatchEvent(new CustomEvent('visualisation-change', {
      detail: { visualisation: type }, bubbles: true, composed: true,
    }));
  }

  override render() {
    const types: VisualisationType[] = ['voice-only', 'kit-bars', 'pulse', 'waveform'];
    return html`
      <div class="vis-container">
        ${this._renderVisualisation()}
      </div>
      <div class="controls">
        ${types.map(t => html`
          <button class="vis-btn ${this.visualisation === t ? 'active' : ''}"
                  @click=${() => this._setVisualisation(t)}
                  aria-label="${t} visualisation">${t}</button>
        `)}
      </div>
    `;
  }

  private _renderVisualisation() {
    switch (this.visualisation) {
      case 'voice-only':
        return html`<avatar-voice-only .amplitude=${this._amplitude} ?active=${this._active}></avatar-voice-only>`;
      case 'kit-bars':
        return html`<avatar-kit-bars .amplitude=${this._amplitude} ?active=${this._active}></avatar-kit-bars>`;
      case 'pulse':
        return html`<avatar-pulse .amplitude=${this._amplitude} ?active=${this._active}></avatar-pulse>`;
      case 'waveform':
        return html`<avatar-waveform .amplitude=${this._amplitude} ?active=${this._active}></avatar-waveform>`;
      case 'talking-head':
        return html`<slot name="talking-head"></slot>`;
      default:
        return nothing;
    }
  }
}
