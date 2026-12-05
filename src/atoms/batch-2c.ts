/**
 * Batch 2C — Progress, Loaders & Data atoms.
 *
 * Isolated registration barrel: importing this module pulls in all eight
 * elements and exposes a single idempotent `registerBatch2C()` helper. It
 * intentionally does NOT touch `src/index.ts` so the batch can be developed and
 * reviewed in parallel without merge conflicts on the shared surface.
 */

import { FxProgress } from './fx-progress';
import { FxProgressRing } from './fx-progress-ring';
import { FxSpinner } from './fx-spinner';
import { FxSkeleton } from './fx-skeleton';
import { FxMeter } from './fx-meter';
import { FxNumberFlow } from './fx-number-flow';
import { FxTime } from './fx-time';
import { FxAvatar } from './fx-avatar';

export { FxProgress } from './fx-progress';
export { FxProgressRing } from './fx-progress-ring';
export { FxSpinner } from './fx-spinner';
export { FxSkeleton } from './fx-skeleton';
export { FxMeter } from './fx-meter';
export { FxNumberFlow } from './fx-number-flow';
export { FxTime } from './fx-time';
export { FxAvatar } from './fx-avatar';

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-progress', FxProgress],
  ['fx-progress-ring', FxProgressRing],
  ['fx-spinner', FxSpinner],
  ['fx-skeleton', FxSkeleton],
  ['fx-meter', FxMeter],
  ['fx-number-flow', FxNumberFlow],
  ['fx-time', FxTime],
  ['fx-avatar', FxAvatar],
];

/** Idempotent registration for the Batch 2C atoms. */
export const registerBatch2C = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch2C();
