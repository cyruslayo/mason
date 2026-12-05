/**
 * Batch 3X — Groups & Identity Controls.
 *
 * Isolated registration barrel for the five Phase 3 controls built on the
 * Tier 0 tokens, Tier 1 atoms (including the icon engine) and the locked
 * Tier 2 molecule library. Importing this module pulls in `../index` so every
 * atom, molecule and built-in icon library is registered before these five
 * elements compose them.
 */

import '../index';

import { FxButtonGroup } from './fx-button-group';
import { FxBadgeGroup } from './fx-badge-group';
import { FxAvatarGroup } from './fx-avatar-group';
import { FxFeaturedIcon } from './fx-featured-icon';
import { FxSocialButton } from './fx-social-button';

export { FxButtonGroup } from './fx-button-group';
export { FxBadgeGroup } from './fx-badge-group';
export { FxAvatarGroup } from './fx-avatar-group';
export { FxFeaturedIcon } from './fx-featured-icon';
export { FxSocialButton } from './fx-social-button';

const ELEMENTS_3X: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-button-group', FxButtonGroup],
  ['fx-badge-group', FxBadgeGroup],
  ['fx-avatar-group', FxAvatarGroup],
  ['fx-featured-icon', FxFeaturedIcon],
  ['fx-social-button', FxSocialButton],
];

/**
 * Idempotent registration so Vite HMR reloads never throw
 * "the name has already been used with this registry".
 */
export const registerBatch3X = (): void => {
  for (const [name, ctor] of ELEMENTS_3X) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch3X();
