export const ContributorExtensionEvents = {
  CONTRIBUTOR_SELECTED: 'contributor-selected',
} as const;

export interface ContributorSelectedDetail {
  readonly actorId: string;
  readonly globalScore: number;
}

export function emitContributorExtensionEvent<T>(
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
    'contributor-selected': CustomEvent<ContributorSelectedDetail>;
  }
}
