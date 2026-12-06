/**
 * Phase 4 — Batch 4B (Data & Dashboard Powerhouses) registration barrel.
 *
 * Importing this module registers the whole Tier 1–2 library (via `../index`)
 * plus the six Batch 4B organism tags. Stories import this file instead of
 * `../index` so the new organisms are always available.
 */

import '../index';

import { FxDataTable } from './fx-data-table';
import { FxChart } from './fx-chart';
import { FxActivityGauge } from './fx-activity-gauge';
import { FxFilterBar } from './fx-filter-bar';
import { FxBentoGrid } from './fx-bento-grid';
import { FxBentoTile } from './fx-bento-tile';

export {
  FxDataTable,
  FxChart,
  FxActivityGauge,
  FxFilterBar,
  FxBentoGrid,
  FxBentoTile,
};

const BATCH_4B: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-data-table', FxDataTable],
  ['fx-chart', FxChart],
  ['fx-activity-gauge', FxActivityGauge],
  ['fx-filter-bar', FxFilterBar],
  ['fx-bento-grid', FxBentoGrid],
  ['fx-bento-tile', FxBentoTile],
];

/** Idempotent registration so HMR reloads never throw. */
export const registerBatch4B = (): void => {
  for (const [name, ctor] of BATCH_4B) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch4B();
