/**
 * Batch 3A registration barrel — Forms & Input Controls.
 *
 * Importing `../index` first guarantees the Tier 1 Atom registry is installed
 * before these molecules register. Each molecule module also self-defines, so
 * `registerBatch3A()` is idempotent and safe under Vite HMR.
 */

import '../index';

import { FxCombobox } from './fx-combobox';
import { FxFormField } from './fx-form-field';
import { FxRating } from './fx-rating';
import { FxSearchInput } from './fx-search-input';
import { FxTagInput } from './fx-tag-input';

export { FxCombobox, FxFormField, FxRating, FxSearchInput, FxTagInput };

const BATCH_3A: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-form-field', FxFormField],
  ['fx-search-input', FxSearchInput],
  ['fx-combobox', FxCombobox],
  ['fx-tag-input', FxTagInput],
  ['fx-rating', FxRating],
];

export const registerBatch3A = (): void => {
  for (const [name, ctor] of BATCH_3A) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch3A();
