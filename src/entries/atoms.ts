import { defineElements } from '../registry';

export * from './kinetic';
export * from './icons';

import { FxButton } from '../atoms/fx-button';
import { FxToggle } from '../atoms/fx-toggle';
import { FxInput } from '../atoms/fx-input';
import { FxCopyButton } from '../atoms/fx-copy-button';
import { FxSlider } from '../atoms/fx-slider';
import { FxIcon } from '../atoms/fx-icon';
import { FxIconButton } from '../atoms/fx-icon-button';
import { FxCloseButton } from '../atoms/fx-close-button';
import { FxLink } from '../atoms/fx-link';
import { FxSurface } from '../atoms/fx-surface';
import { FxDivider } from '../atoms/fx-divider';
import { FxKbd } from '../atoms/fx-kbd';
import { FxCode } from '../atoms/fx-code';
import { FxShaderSurface } from '../atoms/fx-shader-surface';
import { FxBadge } from '../atoms/fx-badge';
import { FxCheckbox } from '../atoms/fx-checkbox';
import { FxChip } from '../atoms/fx-chip';
import { FxColorSwatch } from '../atoms/fx-color-swatch';
import { FxRadio } from '../atoms/fx-radio';
import { FxRadioGroup } from '../atoms/fx-radio-group';
import { FxStatusDot } from '../atoms/fx-status-dot';
import { FxTooltip } from '../atoms/fx-tooltip';
import { FxProgress } from '../atoms/fx-progress';
import { FxProgressRing } from '../atoms/fx-progress-ring';
import { FxSpinner } from '../atoms/fx-spinner';
import { FxSkeleton } from '../atoms/fx-skeleton';
import { FxMeter } from '../atoms/fx-meter';
import { FxNumberFlow } from '../atoms/fx-number-flow';
import { FxTime } from '../atoms/fx-time';
import { FxAvatar } from '../atoms/fx-avatar';
import { FxFileInput } from '../atoms/fx-file-input';
import { FxImage } from '../atoms/fx-image';
import { FxLabel } from '../atoms/fx-label';
import { FxNumberInput } from '../atoms/fx-number-input';
import { FxOtpInput } from '../atoms/fx-otp-input';
import { FxPasswordInput } from '../atoms/fx-password-input';
import { FxTextarea } from '../atoms/fx-textarea';
import { FxFab } from '../atoms/fx-fab';
import type { FabAction } from '../atoms/fx-fab';

export {
  FxButton,
  FxToggle,
  FxInput,
  FxCopyButton,
  FxSlider,
  FxIconButton,
  FxCloseButton,
  FxLink,
  FxSurface,
  FxDivider,
  FxKbd,
  FxCode,
  FxShaderSurface,
  FxBadge,
  FxCheckbox,
  FxChip,
  FxColorSwatch,
  FxRadio,
  FxRadioGroup,
  FxStatusDot,
  FxTooltip,
  FxProgress,
  FxProgressRing,
  FxSpinner,
  FxSkeleton,
  FxMeter,
  FxNumberFlow,
  FxTime,
  FxAvatar,
  FxFileInput,
  FxImage,
  FxLabel,
  FxNumberInput,
  FxOtpInput,
  FxPasswordInput,
  FxTextarea,
  FxFab,
};
export type { FabAction };

export const ATOM_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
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
  ['fx-shader-surface', FxShaderSurface],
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
  ['fx-fab', FxFab],
];

/** Registers all 38 Tier 1 Atom custom elements idempotently. */
export const registerAtoms = (): void => {
  defineElements(ATOM_ELEMENTS);
};

registerAtoms();

declare global {
  interface HTMLElementTagNameMap {
    'fx-button': FxButton;
    'fx-toggle': FxToggle;
    'fx-input': FxInput;
    'fx-copy-button': FxCopyButton;
    'fx-slider': FxSlider;
    'fx-icon': FxIcon;
    'fx-icon-button': FxIconButton;
    'fx-close-button': FxCloseButton;
    'fx-link': FxLink;
    'fx-surface': FxSurface;
    'fx-divider': FxDivider;
    'fx-kbd': FxKbd;
    'fx-code': FxCode;
    'fx-shader-surface': FxShaderSurface;
    'fx-badge': FxBadge;
    'fx-checkbox': FxCheckbox;
    'fx-chip': FxChip;
    'fx-color-swatch': FxColorSwatch;
    'fx-radio': FxRadio;
    'fx-radio-group': FxRadioGroup;
    'fx-status-dot': FxStatusDot;
    'fx-tooltip': FxTooltip;
    'fx-progress': FxProgress;
    'fx-progress-ring': FxProgressRing;
    'fx-spinner': FxSpinner;
    'fx-skeleton': FxSkeleton;
    'fx-meter': FxMeter;
    'fx-number-flow': FxNumberFlow;
    'fx-time': FxTime;
    'fx-avatar': FxAvatar;
    'fx-file-input': FxFileInput;
    'fx-image': FxImage;
    'fx-label': FxLabel;
    'fx-number-input': FxNumberInput;
    'fx-otp-input': FxOtpInput;
    'fx-password-input': FxPasswordInput;
    'fx-textarea': FxTextarea;
    'fx-fab': FxFab;
  }
}
