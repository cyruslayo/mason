import './tokens/tokens.css';

export * as motion from './tokens/motion';
export * as audio from './tokens/audio';
export * from './tokens/audio';
export * from './tokens/motion';

/* Sprint 1 + Batch 2A atoms */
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

/* Batch 2B — selection & feedback */
export { FxBadge } from './atoms/fx-badge';
export { FxCheckbox } from './atoms/fx-checkbox';
export { FxChip } from './atoms/fx-chip';
export { FxColorSwatch } from './atoms/fx-color-swatch';
export { FxRadio } from './atoms/fx-radio';
export { FxRadioGroup } from './atoms/fx-radio-group';
export { FxStatusDot } from './atoms/fx-status-dot';
export { FxTooltip } from './atoms/fx-tooltip';

/* Batch 2C — progress, loaders & data */
export { FxProgress } from './atoms/fx-progress';
export { FxProgressRing } from './atoms/fx-progress-ring';
export { FxSpinner } from './atoms/fx-spinner';
export { FxSkeleton } from './atoms/fx-skeleton';
export { FxMeter } from './atoms/fx-meter';
export { FxNumberFlow } from './atoms/fx-number-flow';
export { FxTime } from './atoms/fx-time';
export { FxAvatar } from './atoms/fx-avatar';

/* Batch 2D — advanced form inputs & media */
export { FxFileInput } from './atoms/fx-file-input';
export { FxImage } from './atoms/fx-image';
export { FxLabel } from './atoms/fx-label';
export { FxNumberInput } from './atoms/fx-number-input';
export { FxOtpInput } from './atoms/fx-otp-input';
export { FxPasswordInput } from './atoms/fx-password-input';
export { FxTextarea } from './atoms/fx-textarea';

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

import { FxBadge } from './atoms/fx-badge';
import { FxCheckbox } from './atoms/fx-checkbox';
import { FxChip } from './atoms/fx-chip';
import { FxColorSwatch } from './atoms/fx-color-swatch';
import { FxRadio } from './atoms/fx-radio';
import { FxRadioGroup } from './atoms/fx-radio-group';
import { FxStatusDot } from './atoms/fx-status-dot';
import { FxTooltip } from './atoms/fx-tooltip';

import { FxProgress } from './atoms/fx-progress';
import { FxProgressRing } from './atoms/fx-progress-ring';
import { FxSpinner } from './atoms/fx-spinner';
import { FxSkeleton } from './atoms/fx-skeleton';
import { FxMeter } from './atoms/fx-meter';
import { FxNumberFlow } from './atoms/fx-number-flow';
import { FxTime } from './atoms/fx-time';
import { FxAvatar } from './atoms/fx-avatar';

import { FxFileInput } from './atoms/fx-file-input';
import { FxImage } from './atoms/fx-image';
import { FxLabel } from './atoms/fx-label';
import { FxNumberInput } from './atoms/fx-number-input';
import { FxOtpInput } from './atoms/fx-otp-input';
import { FxPasswordInput } from './atoms/fx-password-input';
import { FxTextarea } from './atoms/fx-textarea';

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
  ['fx-badge', FxBadge],
  ['fx-checkbox', FxCheckbox],
  ['fx-chip', FxChip],
  ['fx-color-swatch', FxColorSwatch],
  ['fx-radio', FxRadio],
  ['fx-radio-group', FxRadioGroup],
  ['fx-status-dot', FxStatusDot],
  ['fx-tooltip', FxTooltip],
  ['fx-progress', FxProgress],
  ['fx-progress-ring', FxProgressRing],
  ['fx-spinner', FxSpinner],
  ['fx-skeleton', FxSkeleton],
  ['fx-meter', FxMeter],
  ['fx-number-flow', FxNumberFlow],
  ['fx-time', FxTime],
  ['fx-avatar', FxAvatar],
  ['fx-file-input', FxFileInput],
  ['fx-image', FxImage],
  ['fx-label', FxLabel],
  ['fx-number-input', FxNumberInput],
  ['fx-otp-input', FxOtpInput],
  ['fx-password-input', FxPasswordInput],
  ['fx-textarea', FxTextarea],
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
