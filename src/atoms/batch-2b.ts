/**
 * Isolated Batch 2B registration barrel.
 *
 * Deliberately separate from `src/index.ts` so this worktree can be merged
 * without touching the shared entry point. Importing this module registers the
 * eight Selection & Feedback tags exactly once.
 */

import { FxBadge } from './fx-badge';
import { FxCheckbox } from './fx-checkbox';
import { FxChip } from './fx-chip';
import { FxColorSwatch } from './fx-color-swatch';
import { FxRadio } from './fx-radio';
import { FxRadioGroup } from './fx-radio-group';
import { FxStatusDot } from './fx-status-dot';
import { FxTooltip } from './fx-tooltip';

export {
  FxBadge,
  FxCheckbox,
  FxChip,
  FxColorSwatch,
  FxRadio,
  FxRadioGroup,
  FxStatusDot,
  FxTooltip,
};

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-checkbox', FxCheckbox],
  ['fx-radio-group', FxRadioGroup],
  ['fx-radio', FxRadio],
  ['fx-chip', FxChip],
  ['fx-color-swatch', FxColorSwatch],
  ['fx-badge', FxBadge],
  ['fx-status-dot', FxStatusDot],
  ['fx-tooltip', FxTooltip],
];

/** Idempotent so Vite HMR / repeated imports never throw a duplicate define. */
export const registerBatch2B = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch2B();
