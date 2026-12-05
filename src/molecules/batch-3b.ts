/**
 * Molecule Batch 3B — Navigation & Overlays.
 *
 * Isolated registration barrel for the parallel worktree. Importing this module
 * registers the Tier 1 atoms (via `../index`) and the six Batch 3B molecules
 * (seven tags) so stories and ad-hoc pages can use them without touching the
 * shared `src/index.ts` barrel.
 */

import '../index';

import { FxAccordion } from './fx-accordion';
import { FxAccordionItem } from './fx-accordion-item';
import { FxBreadcrumb } from './fx-breadcrumb';
import { FxPagination } from './fx-pagination';
import { FxMenu } from './fx-menu';
import { FxDialog } from './fx-dialog';
import { FxDrawer } from './fx-drawer';

export { FxAccordion } from './fx-accordion';
export { FxAccordionItem } from './fx-accordion-item';
export { FxBreadcrumb } from './fx-breadcrumb';
export { FxPagination } from './fx-pagination';
export { FxMenu } from './fx-menu';
export { FxDialog } from './fx-dialog';
export { FxDrawer } from './fx-drawer';

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-accordion-item', FxAccordionItem],
  ['fx-accordion', FxAccordion],
  ['fx-breadcrumb', FxBreadcrumb],
  ['fx-pagination', FxPagination],
  ['fx-menu', FxMenu],
  ['fx-dialog', FxDialog],
  ['fx-drawer', FxDrawer],
];

/** Idempotent: safe across HMR reloads and repeated story imports. */
export const registerBatch3B = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch3B();
