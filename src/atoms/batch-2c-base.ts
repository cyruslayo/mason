import { FxElement } from './base';

/**
 * Batch 2C shared base.
 *
 * Identical to {@link FxElement} except `attributeChangedCallback` short-circuits
 * when the value did not actually change. Every observed attribute write in this
 * batch is guarded against re-setting the same value, but this belt-and-braces
 * check prevents a synchronous recursion loop if a component ever normalises an
 * attribute to its current value.
 */
export abstract class FxBatch2CElement extends FxElement {
  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;
    super.attributeChangedCallback(name, oldValue, newValue);
  }
}
