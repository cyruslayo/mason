/**
 * Phase 3 Batch 3Y — Pickers & Multi-Select controls.
 *
 * Isolated registration barrel for the parallel batches (3X / 3Y / 3Z). It
 * imports `../index` so every Tier 1 atom and Tier 2 molecule (plus the icon
 * libraries) is registered before these composites render, then registers the
 * six Batch 3Y tags idempotently.
 */

import '../index';

export { FxMultiSelect } from './fx-multi-select';
export { FxRadioCard } from './fx-radio-card';
export { FxRadioCardGroup } from './fx-radio-card-group';
export { FxColorPicker } from './fx-color-picker';
export { FxCalendar } from './fx-calendar';
export { FxDatePicker } from './fx-date-picker';

import { FxMultiSelect } from './fx-multi-select';
import { FxRadioCard } from './fx-radio-card';
import { FxRadioCardGroup } from './fx-radio-card-group';
import { FxColorPicker } from './fx-color-picker';
import { FxCalendar } from './fx-calendar';
import { FxDatePicker } from './fx-date-picker';

const BATCH_3Y_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-multi-select', FxMultiSelect],
  ['fx-radio-card', FxRadioCard],
  ['fx-radio-card-group', FxRadioCardGroup],
  ['fx-color-picker', FxColorPicker],
  ['fx-calendar', FxCalendar],
  ['fx-date-picker', FxDatePicker],
];

/** Idempotent so Vite HMR reloads never throw on a duplicate tag. */
export const registerBatch3Y = (): void => {
  for (const [name, ctor] of BATCH_3Y_ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch3Y();
