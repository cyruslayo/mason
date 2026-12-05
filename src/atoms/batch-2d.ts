/**
 * Batch 2D — Advanced Form Inputs & Media atoms.
 *
 * Isolated registration barrel so this batch can be imported by its stories
 * without touching `src/index.ts` (parallel worktree isolation).
 */

import { FxFileInput } from './fx-file-input';
import { FxImage } from './fx-image';
import { FxLabel } from './fx-label';
import { FxNumberInput } from './fx-number-input';
import { FxOtpInput } from './fx-otp-input';
import { FxPasswordInput } from './fx-password-input';
import { FxTextarea } from './fx-textarea';

export { FxFileInput } from './fx-file-input';
export { FxImage } from './fx-image';
export { FxLabel } from './fx-label';
export { FxNumberInput } from './fx-number-input';
export { FxOtpInput } from './fx-otp-input';
export { FxPasswordInput } from './fx-password-input';
export { FxTextarea } from './fx-textarea';

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-label', FxLabel],
  ['fx-textarea', FxTextarea],
  ['fx-password-input', FxPasswordInput],
  ['fx-number-input', FxNumberInput],
  ['fx-otp-input', FxOtpInput],
  ['fx-file-input', FxFileInput],
  ['fx-image', FxImage],
];

/** Idempotent registration (Vite HMR safe). */
export const registerBatch2D = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch2D();
