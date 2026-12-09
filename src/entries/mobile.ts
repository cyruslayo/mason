import { defineElements } from '../registry';

export * from './kinetic';
export * from './icons';

/* Transitive Shadow DOM dependencies composed inside the curated mobile components */
import { FxCloseButton } from '../atoms/fx-close-button';
import { FxIcon } from '../atoms/fx-icon';
import { FxSpinner } from '../atoms/fx-spinner';
import { FxTooltip } from '../atoms/fx-tooltip';
import { FxPagination } from '../molecules/fx-pagination';

/* Curated mobile & adaptive app-shell vertical slice */
import { FxAppShell } from '../organisms/fx-app-shell';
import type { AppShellMode, ShowBottomNav } from '../organisms/fx-app-shell';
import { FxNavbar } from '../organisms/fx-navbar';
import { FxSidebar } from '../organisms/fx-sidebar';
import { FxBottomNav } from '../organisms/fx-bottom-nav';
import type { BottomNavItem, BottomNavItemKind } from '../organisms/fx-bottom-nav';
import { FxFab } from '../atoms/fx-fab';
import type { FabAction } from '../atoms/fx-fab';
import { FxList } from '../molecules/fx-list';
import { FxListItem } from '../molecules/fx-list-item';
import { FxSwipeRow } from '../molecules/fx-swipe-row';
import type { SwipeAction, SwipeActionVariant } from '../molecules/fx-swipe-row';
import { FxActionSheet } from '../molecules/fx-action-sheet';
import type { ActionSheetItem } from '../molecules/fx-action-sheet';
import { FxPullToRefresh } from '../molecules/fx-pull-to-refresh';
import { FxCarousel } from '../organisms/fx-carousel';
import { FxDrawer } from '../molecules/fx-drawer';
import { FxCard } from '../molecules/fx-card';
import { FxSurface } from '../atoms/fx-surface';
import { FxButton } from '../atoms/fx-button';
import { FxIconButton } from '../atoms/fx-icon-button';
import { FxBadge } from '../atoms/fx-badge';
import { FxToggle } from '../atoms/fx-toggle';
import { FxAvatar } from '../atoms/fx-avatar';
import { FxToastStack, toast } from '../molecules/fx-toast-stack';
import type {
  ToastOptions,
  ToastHandle,
  ToastVariant,
  ToastPosition,
} from '../molecules/fx-toast-stack';

export {
  FxAppShell,
  FxNavbar,
  FxSidebar,
  FxBottomNav,
  FxFab,
  FxList,
  FxListItem,
  FxSwipeRow,
  FxActionSheet,
  FxPullToRefresh,
  FxCarousel,
  FxDrawer,
  FxCard,
  FxSurface,
  FxButton,
  FxIconButton,
  FxBadge,
  FxToggle,
  FxAvatar,
  FxToastStack,
  toast,
};

export type {
  AppShellMode,
  ShowBottomNav,
  BottomNavItem,
  BottomNavItemKind,
  FabAction,
  SwipeAction,
  SwipeActionVariant,
  ActionSheetItem,
  ToastOptions,
  ToastHandle,
  ToastVariant,
  ToastPosition,
};

const MOBILE_TRANSITIVE_DEPS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-close-button', FxCloseButton],
  ['fx-icon', FxIcon],
  ['fx-pagination', FxPagination],
  ['fx-spinner', FxSpinner],
  ['fx-tooltip', FxTooltip],
];

export const MOBILE_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-app-shell', FxAppShell],
  ['fx-navbar', FxNavbar],
  ['fx-sidebar', FxSidebar],
  ['fx-bottom-nav', FxBottomNav],
  ['fx-fab', FxFab],
  ['fx-list', FxList],
  ['fx-list-item', FxListItem],
  ['fx-swipe-row', FxSwipeRow],
  ['fx-action-sheet', FxActionSheet],
  ['fx-pull-to-refresh', FxPullToRefresh],
  ['fx-carousel', FxCarousel],
  ['fx-drawer', FxDrawer],
  ['fx-card', FxCard],
  ['fx-surface', FxSurface],
  ['fx-button', FxButton],
  ['fx-icon-button', FxIconButton],
  ['fx-badge', FxBadge],
  ['fx-toggle', FxToggle],
  ['fx-avatar', FxAvatar],
  ['fx-toast-stack', FxToastStack],
];

/** Registers the 20 curated mobile & app-shell components plus their 5 transitive Shadow DOM dependencies. */
export const registerMobile = (): void => {
  defineElements([...MOBILE_TRANSITIVE_DEPS, ...MOBILE_ELEMENTS]);
};

registerMobile();

declare global {
  interface HTMLElementTagNameMap {
    'fx-close-button': FxCloseButton;
    'fx-icon': FxIcon;
    'fx-pagination': FxPagination;
    'fx-spinner': FxSpinner;
    'fx-tooltip': FxTooltip;
    'fx-app-shell': FxAppShell;
    'fx-navbar': FxNavbar;
    'fx-sidebar': FxSidebar;
    'fx-bottom-nav': FxBottomNav;
    'fx-fab': FxFab;
    'fx-list': FxList;
    'fx-list-item': FxListItem;
    'fx-swipe-row': FxSwipeRow;
    'fx-action-sheet': FxActionSheet;
    'fx-pull-to-refresh': FxPullToRefresh;
    'fx-carousel': FxCarousel;
    'fx-drawer': FxDrawer;
    'fx-card': FxCard;
    'fx-surface': FxSurface;
    'fx-button': FxButton;
    'fx-icon-button': FxIconButton;
    'fx-badge': FxBadge;
    'fx-toggle': FxToggle;
    'fx-avatar': FxAvatar;
    'fx-toast-stack': FxToastStack;
  }
}
