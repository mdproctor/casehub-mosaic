export const NarrativeExtensionEvents = {
  STEP_SELECTED: 'step-selected',
} as const;

export interface StepSelectedDetail {
  readonly caseId: string;
  readonly stepName: string;
}

export function emitNarrativeExtensionEvent<T>(
  target: EventTarget,
  name: string,
  detail: T,
): void {
  target.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
}

declare global {
  interface HTMLElementEventMap {
    'step-selected': CustomEvent<StepSelectedDetail>;
  }
}
