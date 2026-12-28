import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('avatar-kit-bars')
export class AvatarKitBars extends LitElement {
  @property({ type: Number }) amplitude = 0;
  @property({ type: Boolean }) active = false;

  private _frame = 0;

  static override readonly styles = css`
    :host { display: flex; align-items: center; justify-content: center; height: 100%; gap: 3px; }
    .bar {
      width: 6px; border-radius: 3px;
      background: var(--pages-accent-9, #2563eb);
      transition: height 0.08s ease-out, opacity 0.2s;
    }
    :host(:not([active])) .bar { opacity: 0.3; }
  `;

  override render() {
    this._frame++;
    const bars = Array.from({ length: 8 }, (_, i) => {
      const offset = Math.sin((this._frame * 0.15) + i * 0.4) * 0.5 + 0.5;
      const h = 8 + (this.active ? this.amplitude * offset * 40 : 4);
      return html`<div class="bar" style="height: ${h}px"></div>`;
    });
    return html`${bars}`;
  }
}
