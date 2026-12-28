# Slot & Event Extension Contracts for Contributor-Facing Components

**Issue:** casehub-mosaic#363
**Branch:** issue-363-slot-event-contracts
**Date:** 2026-12-28

## Summary

Add named `<slot>` elements and typed `CustomEvent` contracts to 5 mosaic
components so downstream apps (devtown) can inject domain-specific content
and react to user interactions without wrapping the components.

## Design Decision

Extension events use **direct named CustomEvents** with `bubbles: true,
composed: true` and `HTMLElementEventMap` augmentation for compile-time
type safety. This is distinct from the existing `pages-event` bus used for
internal component coordination — extension events are public API for
downstream consumers who should not need to understand the pages routing
protocol. Where an existing `pages-event` emission covers the same
interaction, both fire from the same trigger. See `decisions.md` D1.

## Extension Pattern

Each component adds:

1. **Named `<slot>` elements** in its `render()` template at specified
   locations. When nothing is slotted, the slot renders empty (or its
   fallback children), preserving existing behavior unchanged.

2. **Typed CustomEvents** dispatched via:
   ```typescript
   this.dispatchEvent(new CustomEvent('event-name', {
     detail: { ... },
     bubbles: true,
     composed: true,
   }));
   ```

3. **TypeScript declarations** augmenting `HTMLElementEventMap` for type
   safety at `addEventListener` call sites.

4. **An `events.ts` module** (new or extended) exporting event name
   constants and payload type interfaces.

## Component Specifications

### 1. contributor-workbench

**File:** `components/contributor-workbench/src/contributor-workbench.ts`

#### Slots

| Slot | Location | Purpose |
|------|----------|---------|
| `header-actions` | After the intake lane badge in `_renderSummary()` | Custom action buttons in the workbench header |
| `detail-extra` | Below the outcome list in `render()` detail panel | Additional detail panels below standard view |

#### Events

| Event | Detail | Trigger |
|-------|--------|---------|
| `contributor-selected` | `{ actorId: string; globalScore: number }` | When `_detail` loads successfully — exposes the loaded contributor's identity and score to slotted/listening content |

**New file:** `components/contributor-workbench/src/events.ts`

### 2. notification-inbox

**File:** `components/notification-inbox/src/notification-inbox.ts`

#### Slots

| Slot | Location | Purpose |
|------|----------|---------|
| `notification-content` | Below the filter bar in `render()`, above the items list | Custom content area that receives notification data via events — not inside the table cell renderer (column renderers return `TemplateResult` fragments without shadow DOM, so `<slot>` cannot work there) |
| `action-bar-extra` | Inside `renderBatchActionBar()`, after the existing buttons | Additional bulk actions beyond mark-read/dismiss |

#### Events

| Event | Detail | Trigger |
|-------|--------|---------|
| `notification-action` | `{ notificationId: string; action: string }` | For custom actions triggered by slotted content — listened for on the host element |

**Existing `events.ts` extended** with the new event constant and type.
Existing `emitNotificationEvent` calls unchanged.

### 3. channel-activity (conversation-workbench)

**File:** `components/channel-activity/src/conversation-workbench.ts`

#### Slots

| Slot | Location | Purpose |
|------|----------|---------|
| `sidebar-extra` | Below member panel content in `_renderDesktop()` right panels | Additional sidebar panels |
| `message-context` | In the main panel area of `_renderDesktop()`, below the chat section — receives the selected channel context via the `channel-selected` event rather than per-message injection (slot forwarding through `agency-channel-feed` would require modifying the feed component and cannot target individual messages) | Contextual information panel alongside the conversation |
| `header-extra` | In `_renderPhone()` header and desktop dock strip area | Custom header content |

#### Events

| Event | Detail | Trigger |
|-------|--------|---------|
| `channel-selected` | `{ channelId: string; channelName: string }` | Fires alongside existing `SELECT_CHANNEL` pages-event in `_onChatEvent` |
| `message-action` | `{ messageId: string; action: string }` | For custom message actions from slotted content |

**Existing `events.ts` extended** with the new extension event constants
and types. Existing `ChannelEventTopics` unchanged.

### 4. narrative-timeline

**File:** `components/narrative-timeline/src/narrative-timeline.ts`

#### Slots

| Slot | Location | Purpose |
|------|----------|---------|
| `signal-renderer` | Below the built-in signal list in `render()` — a region where downstream apps can render additional signal types the base component doesn't know about. The component emits `step-selected` events so slotted content can react to which step is active. (A per-signal custom renderer is better served by a callback property like `renderSignal?: (signal: SignalDigest) => TemplateResult`, but that is a separate enhancement beyond this issue's scope.) | Custom signal type content |
| `narrative-extra` | Below the narrative explanation in `render()` | Additional content below the narrative |

#### Events

| Event | Detail | Trigger |
|-------|--------|---------|
| `step-selected` | `{ caseId: string; stepName: string }` | When a timeline step is clicked — adds click handler to step items |

**New file:** `components/narrative-timeline/src/events.ts`

### 5. similarity-panel

**File:** `components/similarity-panel/src/similarity-panel.ts`

#### Slots

| Slot | Location | Purpose |
|------|----------|---------|
| `row-extra` | Below the table, visible when a row is selected — receives the selected precedent's data via the `precedent-selected` event. (Cannot be inside the table cell renderer — column renderers return `TemplateResult` fragments without shadow DOM, so `<slot>` cannot work there.) | Extra detail or badges for the selected similarity row |
| `detail-panel` | Below the table in `render()` | Expanded detail view when a case is selected |

#### Events

| Event | Detail | Trigger |
|-------|--------|---------|
| `precedent-selected` | `{ caseId: string; similarity: number; outcome: string }` | Fires alongside existing `emitPagesEvent` in `_handleRowActivate` |

**Existing topics file extended.** Existing `emitPagesEvent` call unchanged.

## What Does Not Change

- Existing `pages-event` emissions remain — no breaking changes
- Components render identically when no slots are filled
- No new package dependencies
- Existing test suites continue to pass

## ARIA

All new slots and interactive elements include appropriate ARIA attributes
per CLAUDE.md requirements. Slot containers use semantic roles where
applicable; new click targets for events (narrative-timeline steps) include
`role="button"` and keyboard activation.

## References

- devtown#302 — Contributor Visibility (consumer of these extension points)
- devtown D4 design decision — mosaic components extensible via slots and CustomEvent contracts
- `components/work-item-detail/src/work-item-detail.ts:652` — existing slot pattern (`payload-renderer`)
- `components/approval-gate/src/approval-gate.ts:375` — existing slot pattern with `@slotchange`
- `components/channel-activity/src/events.ts` — existing `ChannelEventTopics` and event typing
- `components/notification-inbox/src/events.ts` — existing `emitNotificationEvent` helper
- `components/similarity-panel/src/similarity-panel.ts:14-16` — existing `SimilarityPanelTopics`
