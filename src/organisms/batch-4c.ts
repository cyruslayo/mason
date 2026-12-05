/**
 * Phase 4 — Batch 4C registration barrel.
 *
 * Imports `../index` so all 73 Tier 1–2 elements and the icon system are
 * registered first, then registers the six Batch 4C organism tags idempotently.
 */

import '../index';

import { FxStepper } from './fx-stepper';
import { FxActivityFeed } from './fx-activity-feed';
import { FxChatThread } from './fx-chat-thread';
import { FxMessageBubble } from './fx-message-bubble';
import { FxInlineCta } from './fx-inline-cta';
import { FxSplitPane } from './fx-split-pane';

export { FxStepper } from './fx-stepper';
export { FxActivityFeed } from './fx-activity-feed';
export { FxChatThread } from './fx-chat-thread';
export { FxMessageBubble } from './fx-message-bubble';
export { FxInlineCta } from './fx-inline-cta';
export { FxSplitPane } from './fx-split-pane';
export type { ChatMessage } from './fx-chat-thread';

const ORGANISMS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-stepper', FxStepper],
  ['fx-activity-feed', FxActivityFeed],
  ['fx-chat-thread', FxChatThread],
  ['fx-message-bubble', FxMessageBubble],
  ['fx-inline-cta', FxInlineCta],
  ['fx-split-pane', FxSplitPane],
];

/** Idempotent registration so Vite HMR reloads never throw. */
export const registerBatch4C = (): void => {
  for (const [name, ctor] of ORGANISMS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch4C();
