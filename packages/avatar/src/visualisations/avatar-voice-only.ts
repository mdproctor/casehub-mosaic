import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('avatar-voice-only')
export class AvatarVoiceOnly extends LitElement {
  @property({ type: Number }) amplitude = 0;
  @property({ type: Boolean }) active = false;

  static override readonly styles = css`
    :host { display: flex; align-items: center; justify-content: center; height: 100%; }
    .dot {
      width: 48px; height: 48px; border-radius: 50%;
      background: var(--pages-accent-9, #2563eb);
      transition: transform 0.1s ease-out, opacity 0.2s;
    }
    :host([active]) .dot { opacity: 1; }
    :host(:not([active])) .dot { opacity: 0.4; }
  `;

  override render() {
    const scale = 1 + this.amplitude * 0.5;
    return html`<div class="dot" style="transform: scale(${scale})"
                     role="img" aria-label="Voice indicator"></div>`;
  }
}
