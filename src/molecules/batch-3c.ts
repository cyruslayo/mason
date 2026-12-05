/**
 * Molecule Batch 3C — Content, Cards & Data.
 *
 * Isolated registration barrel for the six Batch 3C molecules. Importing the
 * root `../index` first guarantees every Tier 1 atom (and the Sprint 2
 * molecules) is registered before these composites are used.
 */

import '../index';

import { FxAlert } from './fx-alert';
import { FxEmptyState } from './fx-empty-state';
import { FxCard } from './fx-card';
import { FxStatCard } from './fx-stat-card';
import { FxCodeBlock } from './fx-code-block';
import { FxMediaPill } from './fx-media-pill';

export { FxAlert } from './fx-alert';
export { FxEmptyState } from './fx-empty-state';
export { FxCard } from './fx-card';
export { FxStatCard } from './fx-stat-card';
export { FxCodeBlock } from './fx-code-block';
export { FxMediaPill } from './fx-media-pill';

const BATCH_3C: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-alert', FxAlert],
  ['fx-empty-state', FxEmptyState],
  ['fx-card', FxCard],
  ['fx-stat-card', FxStatCard],
  ['fx-code-block', FxCodeBlock],
  ['fx-media-pill', FxMediaPill],
];

/** Idempotent registration for the six Batch 3C molecules. */
export const registerBatch3C = (): void => {
  for (const [name, ctor] of BATCH_3C) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch3C();
