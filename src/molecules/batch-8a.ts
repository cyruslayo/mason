import '../index';

import { FxConfirmDialog } from './fx-confirm-dialog';
import { FxPopover } from './fx-popover';
import { FxSelect } from './fx-select';

export { FxPopover } from './fx-popover';
export type { PopoverPlacement, PopoverTriggerMode } from './fx-popover';

export { FxSelect } from './fx-select';
export type { SelectMobileSheet, SelectOption, SelectSize } from './fx-select';

export { FxConfirmDialog, confirmDialog } from './fx-confirm-dialog';
export type { ConfirmDialogOptions, ConfirmDialogVariant } from './fx-confirm-dialog';

export function registerBatch8A(): void {
  if (!customElements.get('fx-popover')) {
    customElements.define('fx-popover', FxPopover);
  }
  if (!customElements.get('fx-select')) {
    customElements.define('fx-select', FxSelect);
  }
  if (!customElements.get('fx-confirm-dialog')) {
    customElements.define('fx-confirm-dialog', FxConfirmDialog);
  }
}

registerBatch8A();
