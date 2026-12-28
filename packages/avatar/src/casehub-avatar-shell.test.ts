import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import './casehub-avatar-shell.js';
import type { CasehubAvatarShell } from './casehub-avatar-shell.js';

describe('casehub-avatar-shell', () => {
  let el: CasehubAvatarShell;

  beforeEach(async () => {
    el = document.createElement('casehub-avatar-shell') as CasehubAvatarShell;
    document.body.appendChild(el);
    await el.updateComplete;
  });

  afterEach(() => {
    document.body.removeChild(el);
  });

  it('renders with default voice-only visualisation', () => {
    const vis = el.shadowRoot?.querySelector('avatar-voice-only');
    expect(vis).not.toBeNull();
  });

  it('switches visualisation at runtime', async () => {
    el.visualisation = 'kit-bars';
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('avatar-kit-bars')).not.toBeNull();
    expect(el.shadowRoot?.querySelector('avatar-voice-only')).toBeNull();
  });

  it('renders each visualisation type', async () => {
    for (const type of ['voice-only', 'kit-bars', 'pulse', 'waveform'] as const) {
      el.visualisation = type;
      await el.updateComplete;
      const tagName = type === 'voice-only' ? 'avatar-voice-only'
        : type === 'kit-bars' ? 'avatar-kit-bars'
        : type === 'pulse' ? 'avatar-pulse'
        : 'avatar-waveform';
      expect(el.shadowRoot?.querySelector(tagName)).not.toBeNull();
    }
  });

  it('emits visualisation-change event on switch', async () => {
    const promise = new Promise<string>(resolve => {
      el.addEventListener('visualisation-change', (e: Event) => {
        resolve((e as CustomEvent).detail.visualisation);
      });
    });
    const btn = el.shadowRoot?.querySelectorAll('.vis-btn')[1] as HTMLElement;
    btn?.click();
    const type = await promise;
    expect(type).toBe('kit-bars');
  });

  it('has ARIA attributes on host', () => {
    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('aria-label')).toBe('Avatar visualisation');
  });

  it('renders visualisation selector buttons', () => {
    const buttons = el.shadowRoot?.querySelectorAll('.vis-btn');
    expect(buttons?.length).toBe(4);
  });

  it('marks active visualisation button', () => {
    const activeBtn = el.shadowRoot?.querySelector('.vis-btn.active');
    expect(activeBtn?.textContent).toBe('voice-only');
  });

  it('setAmplitude clamps to [0,1]', async () => {
    el.setAmplitude(1.5);
    await el.updateComplete;
    const vis = el.shadowRoot?.querySelector('avatar-voice-only') as any;
    expect(vis?.amplitude).toBe(1);

    el.setAmplitude(-0.5);
    await el.updateComplete;
    expect(vis?.amplitude).toBe(0);
  });

  it('setActive toggles active state on visualisation', async () => {
    el.setActive(true);
    await el.updateComplete;
    const vis = el.shadowRoot?.querySelector('avatar-voice-only') as any;
    expect(vis?.active).toBe(true);
  });
});
