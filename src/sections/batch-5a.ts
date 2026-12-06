/**
 * Phase 5 — Batch 5A registration barrel (Hero & Navigation sections).
 *
 * Imports `../index` so all 90 Tier 1–3 elements and the icon libraries are
 * registered first, then defines this batch's five section elements. Stories
 * import this module — never the individual section files — so the whole
 * surface is available to the composition.
 */

import '../index';

import { FxAnnouncementBar } from './fx-announcement-bar';
import { FxHero } from './fx-hero';
import { FxEditorialMenu } from './fx-editorial-menu';
import { FxFooter } from './fx-footer';
import { FxErrorPage } from './fx-error-page';

export { FxAnnouncementBar, FxHero, FxEditorialMenu, FxFooter, FxErrorPage };

const SECTION_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-announcement-bar', FxAnnouncementBar],
  ['fx-hero', FxHero],
  ['fx-editorial-menu', FxEditorialMenu],
  ['fx-footer', FxFooter],
  ['fx-error-page', FxErrorPage],
];

/**
 * Idempotent registration so Vite HMR reloads never throw
 * "the name has already been used with this registry".
 */
export const registerBatch5A = (): void => {
  for (const [name, ctor] of SECTION_ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch5A();
