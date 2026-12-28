import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('avatar-pulse')
export class AvatarPulse extends LitElement {
  @property({ type: Number }) amplitude = 0;
  @property({ type: Boolean }) active = false;

  static override readonly styles = css`
    :host { display: flex; align-items: center; justify-content: center; height: 100%; }
    .ring {
      width: 64px; height: 64px; border-radius: 50%;
      border: 3px solid var(--pages-accent-9, #2563eb);
      transition: transform 0.15s ease-out, opacity 0.2s;
    }
    :host(:not([active])) .ring { opacity: 0.3; }
  `;

  override render() {
    const scale = 1 + this.amplitude * 0.3;
    return html`<div class="ring" style="transform: scale(${scale})"
                     role="img" aria-label="Audio pulse"></div>`;
  }
}
