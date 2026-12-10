import { defineElements } from '../registry';

/* Transitive Tier 1 Atom dependencies composed inside Tier 2 Molecules */
import { FxAvatar } from '../atoms/fx-avatar';
import { FxBadge } from '../atoms/fx-badge';
import { FxChip } from '../atoms/fx-chip';
import { FxCloseButton } from '../atoms/fx-close-button';
import { FxColorSwatch } from '../atoms/fx-color-swatch';
import { FxCopyButton } from '../atoms/fx-copy-button';
import { FxIcon } from '../atoms/fx-icon';
import { FxIconButton } from '../atoms/fx-icon-button';
import { FxInput } from '../atoms/fx-input';
import { FxKbd } from '../atoms/fx-kbd';
import { FxLink } from '../atoms/fx-link';
import { FxNumberFlow } from '../atoms/fx-number-flow';
import { FxSlider } from '../atoms/fx-slider';
import { FxSpinner } from '../atoms/fx-spinner';
import { FxSurface } from '../atoms/fx-surface';

/* Tier 2 Molecules & Controls */
import { FxTabs } from '../molecules/fx-tabs';
import { FxDropdown } from '../molecules/fx-dropdown';
import { FxToastStack, toast } from '../molecules/fx-toast-stack';
import type {
  ToastOptions,
  ToastHandle,
  ToastVariant,
  ToastPosition,
} from '../molecules/fx-toast-stack';
import { FxCombobox } from '../molecules/fx-combobox';
import type { ComboboxOption } from '../molecules/fx-combobox';
import { FxFormField } from '../molecules/fx-form-field';
import { FxRating } from '../molecules/fx-rating';
import { FxSearchInput } from '../molecules/fx-search-input';
import { FxTagInput } from '../molecules/fx-tag-input';
import { FxAccordion } from '../molecules/fx-accordion';
import { FxAccordionItem } from '../molecules/fx-accordion-item';
import { FxBreadcrumb } from '../molecules/fx-breadcrumb';
import { FxPagination } from '../molecules/fx-pagination';
import { FxMenu } from '../molecules/fx-menu';
import { FxDialog } from '../molecules/fx-dialog';
import { FxDrawer } from '../molecules/fx-drawer';
import { FxAlert } from '../molecules/fx-alert';
import { FxEmptyState } from '../molecules/fx-empty-state';
import { FxCard } from '../molecules/fx-card';
import { FxStatCard } from '../molecules/fx-stat-card';
import { FxCodeBlock } from '../molecules/fx-code-block';
import { FxMediaPill } from '../molecules/fx-media-pill';
import { FxButtonGroup } from '../molecules/fx-button-group';
import { FxBadgeGroup } from '../molecules/fx-badge-group';
import { FxAvatarGroup } from '../molecules/fx-avatar-group';
import { FxFeaturedIcon } from '../molecules/fx-featured-icon';
import { FxSocialButton } from '../molecules/fx-social-button';
import { FxMultiSelect } from '../molecules/fx-multi-select';
import { FxRadioCard } from '../molecules/fx-radio-card';
import { FxRadioCardGroup } from '../molecules/fx-radio-card-group';
import { FxColorPicker } from '../molecules/fx-color-picker';
import { FxCalendar } from '../molecules/fx-calendar';
import { FxDatePicker } from '../molecules/fx-date-picker';
import { FxRichTextEditor } from '../molecules/fx-rich-text-editor';
import { FxVideoPlayer } from '../molecules/fx-video-player';
import { FxQrCode } from '../molecules/fx-qr-code';
import { FxPaymentCard } from '../molecules/fx-payment-card';
import { FxContextMenu } from '../molecules/fx-context-menu';
import { FxList } from '../molecules/fx-list';
import { FxListItem } from '../molecules/fx-list-item';
import { FxSwipeRow } from '../molecules/fx-swipe-row';
import type { SwipeAction, SwipeActionVariant } from '../molecules/fx-swipe-row';
import { FxActionSheet } from '../molecules/fx-action-sheet';
import type { ActionSheetItem } from '../molecules/fx-action-sheet';
import { FxPullToRefresh } from '../molecules/fx-pull-to-refresh';
import { FxPopover } from '../molecules/fx-popover';
import type { PopoverPlacement, PopoverTriggerMode } from '../molecules/fx-popover';
import { FxSelect } from '../molecules/fx-select';
import type { SelectMobileSheet, SelectOption, SelectSize } from '../molecules/fx-select';
import { FxConfirmDialog, confirmDialog } from '../molecules/fx-confirm-dialog';
import type { ConfirmDialogOptions, ConfirmDialogVariant } from '../molecules/fx-confirm-dialog';
import { FxDescriptionList } from '../molecules/fx-description-list';
import type {
  DescriptionBadgeVariant,
  DescriptionListItem,
  DescriptionListLayout,
} from '../molecules/fx-description-list';
import { FxBulkBar } from '../molecules/fx-bulk-bar';
import type {
  BulkBarAction,
  BulkBarActionVariant,
  BulkBarPosition,
} from '../molecules/fx-bulk-bar';

export {
  FxTabs,
  FxDropdown,
  FxToastStack,
  toast,
  FxCombobox,
  FxFormField,
  FxRating,
  FxSearchInput,
  FxTagInput,
  FxAccordion,
  FxAccordionItem,
  FxBreadcrumb,
  FxPagination,
  FxMenu,
  FxDialog,
  FxDrawer,
  FxAlert,
  FxEmptyState,
  FxCard,
  FxStatCard,
  FxCodeBlock,
  FxMediaPill,
  FxButtonGroup,
  FxBadgeGroup,
  FxAvatarGroup,
  FxFeaturedIcon,
  FxSocialButton,
  FxMultiSelect,
  FxRadioCard,
  FxRadioCardGroup,
  FxColorPicker,
  FxCalendar,
  FxDatePicker,
  FxRichTextEditor,
  FxVideoPlayer,
  FxQrCode,
  FxPaymentCard,
  FxContextMenu,
  FxList,
  FxListItem,
  FxSwipeRow,
  FxActionSheet,
  FxPullToRefresh,
  FxPopover,
  FxSelect,
  FxConfirmDialog,
  confirmDialog,
  FxDescriptionList,
  FxBulkBar,
};
export type {
  ToastOptions,
  ToastHandle,
  ToastVariant,
  ToastPosition,
  SwipeAction,
  SwipeActionVariant,
  ActionSheetItem,
  PopoverPlacement,
  PopoverTriggerMode,
  SelectMobileSheet,
  SelectOption,
  SelectSize,
  ComboboxOption,
  ConfirmDialogOptions,
  ConfirmDialogVariant,
  DescriptionBadgeVariant,
  DescriptionListItem,
  DescriptionListLayout,
  BulkBarAction,
  BulkBarActionVariant,
  BulkBarPosition,
};

const MOLECULE_TRANSITIVE_DEPS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-avatar', FxAvatar],
  ['fx-badge', FxBadge],
  ['fx-chip', FxChip],
  ['fx-close-button', FxCloseButton],
  ['fx-color-swatch', FxColorSwatch],
  ['fx-copy-button', FxCopyButton],
  ['fx-icon', FxIcon],
  ['fx-icon-button', FxIconButton],
  ['fx-input', FxInput],
  ['fx-kbd', FxKbd],
  ['fx-link', FxLink],
  ['fx-number-flow', FxNumberFlow],
  ['fx-slider', FxSlider],
  ['fx-spinner', FxSpinner],
  ['fx-surface', FxSurface],
];

export const MOLECULE_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-tabs', FxTabs],
  ['fx-dropdown', FxDropdown],
  ['fx-toast-stack', FxToastStack],
  ['fx-form-field', FxFormField],
  ['fx-search-input', FxSearchInput],
  ['fx-combobox', FxCombobox],
  ['fx-tag-input', FxTagInput],
  ['fx-rating', FxRating],
  ['fx-accordion-item', FxAccordionItem],
  ['fx-accordion', FxAccordion],
  ['fx-breadcrumb', FxBreadcrumb],
  ['fx-pagination', FxPagination],
  ['fx-menu', FxMenu],
  ['fx-dialog', FxDialog],
  ['fx-drawer', FxDrawer],
  ['fx-alert', FxAlert],
  ['fx-empty-state', FxEmptyState],
  ['fx-card', FxCard],
  ['fx-stat-card', FxStatCard],
  ['fx-code-block', FxCodeBlock],
  ['fx-media-pill', FxMediaPill],
  ['fx-button-group', FxButtonGroup],
  ['fx-badge-group', FxBadgeGroup],
  ['fx-avatar-group', FxAvatarGroup],
  ['fx-featured-icon', FxFeaturedIcon],
  ['fx-social-button', FxSocialButton],
  ['fx-multi-select', FxMultiSelect],
  ['fx-radio-card', FxRadioCard],
  ['fx-radio-card-group', FxRadioCardGroup],
  ['fx-color-picker', FxColorPicker],
  ['fx-calendar', FxCalendar],
  ['fx-date-picker', FxDatePicker],
  ['fx-rich-text-editor', FxRichTextEditor],
  ['fx-video-player', FxVideoPlayer],
  ['fx-qr-code', FxQrCode],
  ['fx-payment-card', FxPaymentCard],
  ['fx-context-menu', FxContextMenu],
  ['fx-list', FxList],
  ['fx-list-item', FxListItem],
  ['fx-swipe-row', FxSwipeRow],
  ['fx-action-sheet', FxActionSheet],
  ['fx-pull-to-refresh', FxPullToRefresh],
  ['fx-popover', FxPopover],
  ['fx-select', FxSelect],
  ['fx-confirm-dialog', FxConfirmDialog],
  ['fx-description-list', FxDescriptionList],
  ['fx-bulk-bar', FxBulkBar],
];

/** Registers all 47 Tier 2 Molecule/Control tags plus their 15 transitive Atom dependencies. */
export const registerMolecules = (): void => {
  defineElements([...MOLECULE_TRANSITIVE_DEPS, ...MOLECULE_ELEMENTS]);
};

registerMolecules();

declare global {
  interface HTMLElementTagNameMap {
    'fx-avatar': FxAvatar;
    'fx-badge': FxBadge;
    'fx-chip': FxChip;
    'fx-close-button': FxCloseButton;
    'fx-color-swatch': FxColorSwatch;
    'fx-copy-button': FxCopyButton;
    'fx-icon': FxIcon;
    'fx-icon-button': FxIconButton;
    'fx-input': FxInput;
    'fx-kbd': FxKbd;
    'fx-link': FxLink;
    'fx-number-flow': FxNumberFlow;
    'fx-slider': FxSlider;
    'fx-spinner': FxSpinner;
    'fx-surface': FxSurface;
    'fx-tabs': FxTabs;
    'fx-dropdown': FxDropdown;
    'fx-toast-stack': FxToastStack;
    'fx-form-field': FxFormField;
    'fx-search-input': FxSearchInput;
    'fx-combobox': FxCombobox;
    'fx-tag-input': FxTagInput;
    'fx-rating': FxRating;
    'fx-accordion-item': FxAccordionItem;
    'fx-accordion': FxAccordion;
    'fx-breadcrumb': FxBreadcrumb;
    'fx-pagination': FxPagination;
    'fx-menu': FxMenu;
    'fx-dialog': FxDialog;
    'fx-drawer': FxDrawer;
    'fx-alert': FxAlert;
    'fx-empty-state': FxEmptyState;
    'fx-card': FxCard;
    'fx-stat-card': FxStatCard;
    'fx-code-block': FxCodeBlock;
    'fx-media-pill': FxMediaPill;
    'fx-button-group': FxButtonGroup;
    'fx-badge-group': FxBadgeGroup;
    'fx-avatar-group': FxAvatarGroup;
    'fx-featured-icon': FxFeaturedIcon;
    'fx-social-button': FxSocialButton;
    'fx-multi-select': FxMultiSelect;
    'fx-radio-card': FxRadioCard;
    'fx-radio-card-group': FxRadioCardGroup;
    'fx-color-picker': FxColorPicker;
    'fx-calendar': FxCalendar;
    'fx-date-picker': FxDatePicker;
    'fx-rich-text-editor': FxRichTextEditor;
    'fx-video-player': FxVideoPlayer;
    'fx-qr-code': FxQrCode;
    'fx-payment-card': FxPaymentCard;
    'fx-context-menu': FxContextMenu;
    'fx-list': FxList;
    'fx-list-item': FxListItem;
    'fx-swipe-row': FxSwipeRow;
    'fx-action-sheet': FxActionSheet;
    'fx-pull-to-refresh': FxPullToRefresh;
    'fx-popover': FxPopover;
    'fx-select': FxSelect;
    'fx-confirm-dialog': FxConfirmDialog;
    'fx-description-list': FxDescriptionList;
    'fx-bulk-bar': FxBulkBar;
  }
}
