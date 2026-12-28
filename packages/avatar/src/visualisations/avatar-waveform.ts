import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

@customElement('avatar-waveform')
export class AvatarWaveform extends LitElement {
  @property({ type: Number }) amplitude = 0;
  @property({ type: Boolean }) active = false;

  @state() private _samples: number[] = new Array(32).fill(0);

  static override readonly styles = css`
    :host { display: flex; align-items: center; justify-content: center; height: 100%; }
    svg { width: 100%; max-width: 200px; height: 48px; }
    polyline {
      fill: none; stroke: var(--pages-accent-9, #2563eb);
      stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
      transition: opacity 0.2s;
    }
    :host(:not([active])) polyline { opacity: 0.3; }
  `;

  pushSample(value: number): void {
    this._samples = [...this._samples.slice(1), value];
  }

  override render() {
    const w = 200;
    const h = 48;
    const mid = h / 2;
    const step = w / (this._samples.length - 1);
    const points = this._samples
      .map((s, i) => `${i * step},${mid - s * mid * 0.8}`)
      .join(' ');
    return html`
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Audio waveform">
        <polyline points="${points}" />
      </svg>
    `;
  }
}
