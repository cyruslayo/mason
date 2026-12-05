/**
 * Batch 3Z registration barrel — Rich Media & Utility Controls.
 *
 * Importing `../index` guarantees Tier 1–2 elements and the icon engine are
 * registered first, then each control in this batch self-registers on import.
 * `registerBatch3Z()` is an idempotent safety net for HMR reloads.
 */

import '../index';

import { FxRichTextEditor } from './fx-rich-text-editor';
import { FxVideoPlayer } from './fx-video-player';
import { FxQrCode } from './fx-qr-code';
import { FxPaymentCard } from './fx-payment-card';
import { FxContextMenu } from './fx-context-menu';

export { FxRichTextEditor } from './fx-rich-text-editor';
export { FxVideoPlayer } from './fx-video-player';
export { FxQrCode } from './fx-qr-code';
export { FxPaymentCard } from './fx-payment-card';
export { FxContextMenu } from './fx-context-menu';

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-rich-text-editor', FxRichTextEditor],
  ['fx-video-player', FxVideoPlayer],
  ['fx-qr-code', FxQrCode],
  ['fx-payment-card', FxPaymentCard],
  ['fx-context-menu', FxContextMenu],
];

export const registerBatch3Z = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch3Z();
