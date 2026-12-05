import './tokens/tokens.css';

export * as motion from './tokens/motion';
export * as audio from './tokens/audio';
export * from './tokens/audio';
export * from './tokens/motion';

export { FxButton } from './atoms/fx-button';
export { FxToggle } from './atoms/fx-toggle';
export { FxInput } from './atoms/fx-input';
export { FxCopyButton } from './atoms/fx-copy-button';
export { FxSlider } from './atoms/fx-slider';
export { FxIcon } from './atoms/fx-icon';
export { FxIconButton } from './atoms/fx-icon-button';
export { FxCloseButton } from './atoms/fx-close-button';
export { FxLink } from './atoms/fx-link';
export { FxSurface } from './atoms/fx-surface';
export { FxDivider } from './atoms/fx-divider';
export { FxKbd } from './atoms/fx-kbd';
export { FxCode } from './atoms/fx-code';

export { FxTabs } from './molecules/fx-tabs';
export { FxDropdown } from './molecules/fx-dropdown';
export { FxToastStack, toast } from './molecules/fx-toast-stack';
export type { ToastOptions, ToastHandle } from './molecules/fx-toast-stack';

import { FxButton } from './atoms/fx-button';
import { FxToggle } from './atoms/fx-toggle';
import { FxInput } from './atoms/fx-input';
import { FxCopyButton } from './atoms/fx-copy-button';
import { FxSlider } from './atoms/fx-slider';
import { FxIcon } from './atoms/fx-icon';
import { FxIconButton } from './atoms/fx-icon-button';
import { FxCloseButton } from './atoms/fx-close-button';
import { FxLink } from './atoms/fx-link';
import { FxSurface } from './atoms/fx-surface';
import { FxDivider } from './atoms/fx-divider';
import { FxKbd } from './atoms/fx-kbd';
import { FxCode } from './atoms/fx-code';
import { FxTabs } from './molecules/fx-tabs';
import { FxDropdown } from './molecules/fx-dropdown';
import { FxToastStack } from './molecules/fx-toast-stack';

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-button', FxButton],
  ['fx-toggle', FxToggle],
  ['fx-input', FxInput],
  ['fx-copy-button', FxCopyButton],
  ['fx-slider', FxSlider],
  ['fx-icon', FxIcon],
  ['fx-icon-button', FxIconButton],
  ['fx-close-button', FxCloseButton],
  ['fx-link', FxLink],
  ['fx-surface', FxSurface],
  ['fx-divider', FxDivider],
  ['fx-kbd', FxKbd],
  ['fx-code', FxCode],
  ['fx-tabs', FxTabs],
  ['fx-dropdown', FxDropdown],
  ['fx-toast-stack', FxToastStack],
];

/**
 * Idempotent registration so Vite HMR reloads never throw
 * "the name has already been used with this registry".
 */
export const registerCustomElements = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerCustomElements();
