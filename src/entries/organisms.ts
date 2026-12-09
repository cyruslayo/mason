import { defineElements } from '../registry';

/* Transitive Tier 1 & Tier 2 dependencies composed inside Tier 3 Organisms */
import { FxAvatar } from '../atoms/fx-avatar';
import { FxBadge } from '../atoms/fx-badge';
import { FxCheckbox } from '../atoms/fx-checkbox';
import { FxChip } from '../atoms/fx-chip';
import { FxCloseButton } from '../atoms/fx-close-button';
import { FxIcon } from '../atoms/fx-icon';
import { FxIconButton } from '../atoms/fx-icon-button';
import { FxKbd } from '../atoms/fx-kbd';
import { FxLink } from '../atoms/fx-link';
import { FxNumberFlow } from '../atoms/fx-number-flow';
import { FxSkeleton } from '../atoms/fx-skeleton';
import { FxSpinner } from '../atoms/fx-spinner';
import { FxSurface } from '../atoms/fx-surface';
import { FxTime } from '../atoms/fx-time';
import { FxTooltip } from '../atoms/fx-tooltip';
import { FxBreadcrumb } from '../molecules/fx-breadcrumb';
import { FxCalendar } from '../molecules/fx-calendar';
import { FxDatePicker } from '../molecules/fx-date-picker';
import { FxDrawer } from '../molecules/fx-drawer';
import { FxEmptyState } from '../molecules/fx-empty-state';
import { FxFeaturedIcon } from '../molecules/fx-featured-icon';
import { FxMenu } from '../molecules/fx-menu';
import { FxMultiSelect } from '../molecules/fx-multi-select';
import { FxPagination } from '../molecules/fx-pagination';
import { FxSearchInput } from '../molecules/fx-search-input';

/* Tier 3 Organisms */
import { FxCommandPalette } from '../organisms/fx-command-palette';
import { FxNavbar } from '../organisms/fx-navbar';
import { FxSidebar } from '../organisms/fx-sidebar';
import { FxPageHeader } from '../organisms/fx-page-header';
import { FxSectionHeader } from '../organisms/fx-section-header';
import { FxChart } from '../organisms/fx-chart';
import { FxActivityGauge } from '../organisms/fx-activity-gauge';
import { FxDataTable } from '../organisms/fx-data-table';
import { FxFilterBar } from '../organisms/fx-filter-bar';
import { FxBentoGrid } from '../organisms/fx-bento-grid';
import { FxBentoTile } from '../organisms/fx-bento-tile';
import { FxStepper } from '../organisms/fx-stepper';
import { FxActivityFeed } from '../organisms/fx-activity-feed';
import { FxChatThread } from '../organisms/fx-chat-thread';
import type { ChatMessage } from '../organisms/fx-chat-thread';
import { FxMessageBubble } from '../organisms/fx-message-bubble';
import { FxInlineCta } from '../organisms/fx-inline-cta';
import { FxSplitPane } from '../organisms/fx-split-pane';
import { FxAppShell } from '../organisms/fx-app-shell';
import type { AppShellMode, ShowBottomNav } from '../organisms/fx-app-shell';
import { FxBottomNav } from '../organisms/fx-bottom-nav';
import type { BottomNavItem, BottomNavItemKind } from '../organisms/fx-bottom-nav';
import { FxCarousel } from '../organisms/fx-carousel';
import { FxTreeView } from '../organisms/fx-tree-view';
import type { TreeNode, TreeSelectionMode } from '../organisms/fx-tree-view';

export {
  FxCommandPalette,
  FxNavbar,
  FxSidebar,
  FxPageHeader,
  FxSectionHeader,
  FxChart,
  FxActivityGauge,
  FxDataTable,
  FxFilterBar,
  FxBentoGrid,
  FxBentoTile,
  FxStepper,
  FxActivityFeed,
  FxChatThread,
  FxMessageBubble,
  FxInlineCta,
  FxSplitPane,
  FxAppShell,
  FxBottomNav,
  FxCarousel,
  FxTreeView,
};
export type { ChatMessage, AppShellMode, ShowBottomNav, BottomNavItem, BottomNavItemKind, TreeNode, TreeSelectionMode };

const ORGANISM_TRANSITIVE_DEPS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-avatar', FxAvatar],
  ['fx-badge', FxBadge],
  ['fx-breadcrumb', FxBreadcrumb],
  ['fx-calendar', FxCalendar],
  ['fx-checkbox', FxCheckbox],
  ['fx-chip', FxChip],
  ['fx-close-button', FxCloseButton],
  ['fx-date-picker', FxDatePicker],
  ['fx-drawer', FxDrawer],
  ['fx-empty-state', FxEmptyState],
  ['fx-featured-icon', FxFeaturedIcon],
  ['fx-icon', FxIcon],
  ['fx-icon-button', FxIconButton],
  ['fx-kbd', FxKbd],
  ['fx-link', FxLink],
  ['fx-menu', FxMenu],
  ['fx-multi-select', FxMultiSelect],
  ['fx-number-flow', FxNumberFlow],
  ['fx-pagination', FxPagination],
  ['fx-search-input', FxSearchInput],
  ['fx-skeleton', FxSkeleton],
  ['fx-spinner', FxSpinner],
  ['fx-surface', FxSurface],
  ['fx-time', FxTime],
  ['fx-tooltip', FxTooltip],
];

export const ORGANISM_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-command-palette', FxCommandPalette],
  ['fx-navbar', FxNavbar],
  ['fx-sidebar', FxSidebar],
  ['fx-page-header', FxPageHeader],
  ['fx-section-header', FxSectionHeader],
  ['fx-chart', FxChart],
  ['fx-activity-gauge', FxActivityGauge],
  ['fx-data-table', FxDataTable],
  ['fx-filter-bar', FxFilterBar],
  ['fx-bento-grid', FxBentoGrid],
  ['fx-bento-tile', FxBentoTile],
  ['fx-stepper', FxStepper],
  ['fx-activity-feed', FxActivityFeed],
  ['fx-chat-thread', FxChatThread],
  ['fx-message-bubble', FxMessageBubble],
  ['fx-inline-cta', FxInlineCta],
  ['fx-split-pane', FxSplitPane],
  ['fx-app-shell', FxAppShell],
  ['fx-bottom-nav', FxBottomNav],
  ['fx-carousel', FxCarousel],
  ['fx-tree-view', FxTreeView],
];

/** Registers all 21 Tier 3 Organism tags plus their 25 transitive dependencies. */
export const registerOrganisms = (): void => {
  defineElements([...ORGANISM_TRANSITIVE_DEPS, ...ORGANISM_ELEMENTS]);
};

registerOrganisms();

declare global {
  interface HTMLElementTagNameMap {
    'fx-avatar': FxAvatar;
    'fx-badge': FxBadge;
    'fx-breadcrumb': FxBreadcrumb;
    'fx-calendar': FxCalendar;
    'fx-checkbox': FxCheckbox;
    'fx-chip': FxChip;
    'fx-close-button': FxCloseButton;
    'fx-date-picker': FxDatePicker;
    'fx-drawer': FxDrawer;
    'fx-empty-state': FxEmptyState;
    'fx-featured-icon': FxFeaturedIcon;
    'fx-icon': FxIcon;
    'fx-icon-button': FxIconButton;
    'fx-kbd': FxKbd;
    'fx-link': FxLink;
    'fx-menu': FxMenu;
    'fx-multi-select': FxMultiSelect;
    'fx-number-flow': FxNumberFlow;
    'fx-pagination': FxPagination;
    'fx-search-input': FxSearchInput;
    'fx-skeleton': FxSkeleton;
    'fx-spinner': FxSpinner;
    'fx-surface': FxSurface;
    'fx-time': FxTime;
    'fx-tooltip': FxTooltip;
    'fx-command-palette': FxCommandPalette;
    'fx-navbar': FxNavbar;
    'fx-sidebar': FxSidebar;
    'fx-page-header': FxPageHeader;
    'fx-section-header': FxSectionHeader;
    'fx-chart': FxChart;
    'fx-activity-gauge': FxActivityGauge;
    'fx-data-table': FxDataTable;
    'fx-filter-bar': FxFilterBar;
    'fx-bento-grid': FxBentoGrid;
    'fx-bento-tile': FxBentoTile;
    'fx-stepper': FxStepper;
    'fx-activity-feed': FxActivityFeed;
    'fx-chat-thread': FxChatThread;
    'fx-message-bubble': FxMessageBubble;
    'fx-inline-cta': FxInlineCta;
    'fx-split-pane': FxSplitPane;
    'fx-app-shell': FxAppShell;
    'fx-bottom-nav': FxBottomNav;
    'fx-carousel': FxCarousel;
    'fx-tree-view': FxTreeView;
  }
}
