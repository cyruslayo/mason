import { defineElements } from '../registry';
import { FxIcon } from '../atoms/fx-icon';

/* Register the built-in libraries on module load */
import '../icons/core';
import '../icons/brands';

/* Icon engine — 3-tier hybrid architecture */
export { FxIcon };
export { sanitizeSvg } from '../icons/sanitize';
export {
  registerIcons,
  registerIconLibrary,
  getRegisteredIconNames,
  resolveIcon,
  clearIconCache,
} from '../icons/registry';
export type { IconLibrary, IconEntry } from '../icons/registry';
export { CORE_ICONS, CORE_ICON_CATEGORIES, CORE_ICON_NAMES } from '../icons/core';
export { BRAND_ICONS, BRAND_ICON_NAMES } from '../icons/brands';
export { registerLucideLibrary, normalizeLucideSvg } from '../icons/lucide';

export const ICON_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-icon', FxIcon],
];

/** Registers `<fx-icon>` idempotently. */
export const registerIconsElement = (): void => {
  defineElements(ICON_ELEMENTS);
};

registerIconsElement();

declare global {
  interface HTMLElementTagNameMap {
    'fx-icon': FxIcon;
  }
}
