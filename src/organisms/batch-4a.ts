/**
 * Phase 4 — Batch 4A registration barrel (application chrome & navigation).
 *
 * Imports `../index` so all 73 Tier 1–2 elements and the icon libraries are
 * registered before the organisms mount, then exports the five organism
 * classes and an idempotent `registerBatch4A()`.
 */

import '../index';

export { FxCommandPalette } from './fx-command-palette';
export { FxNavbar } from './fx-navbar';
export { FxSidebar } from './fx-sidebar';
export { FxPageHeader } from './fx-page-header';
export { FxSectionHeader } from './fx-section-header';

import { FxCommandPalette } from './fx-command-palette';
import { FxNavbar } from './fx-navbar';
import { FxSidebar } from './fx-sidebar';
import { FxPageHeader } from './fx-page-header';
import { FxSectionHeader } from './fx-section-header';

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-command-palette', FxCommandPalette],
  ['fx-navbar', FxNavbar],
  ['fx-sidebar', FxSidebar],
  ['fx-page-header', FxPageHeader],
  ['fx-section-header', FxSectionHeader],
];

/** Idempotent registration so HMR reloads never throw. */
export const registerBatch4A = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch4A();
