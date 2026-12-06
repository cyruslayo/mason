import { defineElements } from '../registry';

export * from './kinetic';
export * from './icons';

/* Transitive dependencies composed inside the curated dashboard components */
import { FxCheckbox } from '../atoms/fx-checkbox';
import { FxChip } from '../atoms/fx-chip';
import { FxCloseButton } from '../atoms/fx-close-button';
import { FxIcon } from '../atoms/fx-icon';
import { FxKbd } from '../atoms/fx-kbd';
import { FxLink } from '../atoms/fx-link';
import { FxNumberFlow } from '../atoms/fx-number-flow';
import { FxSkeleton } from '../atoms/fx-skeleton';
import { FxSpinner } from '../atoms/fx-spinner';
import { FxTooltip } from '../atoms/fx-tooltip';
import { FxBreadcrumb } from '../molecules/fx-breadcrumb';
import { FxCalendar } from '../molecules/fx-calendar';
import { FxDatePicker } from '../molecules/fx-date-picker';
import { FxEmptyState } from '../molecules/fx-empty-state';
import { FxMenu } from '../molecules/fx-menu';
import { FxMultiSelect } from '../molecules/fx-multi-select';
import { FxPagination } from '../molecules/fx-pagination';
import { FxSearchInput } from '../molecules/fx-search-input';

/* Curated SaaS / analytics vertical slice: Chrome & Layout */
import { FxNavbar } from '../organisms/fx-navbar';
import { FxSidebar } from '../organisms/fx-sidebar';
import { FxPageHeader } from '../organisms/fx-page-header';
import { FxSectionHeader } from '../organisms/fx-section-header';
import { FxCommandPalette } from '../organisms/fx-command-palette';
import { FxBentoGrid } from '../organisms/fx-bento-grid';
import { FxBentoTile } from '../organisms/fx-bento-tile';
import { FxSurface } from '../atoms/fx-surface';
import { FxCard } from '../molecules/fx-card';
import { FxDivider } from '../atoms/fx-divider';

/* Curated SaaS / analytics vertical slice: Data & Feedback */
import { FxDataTable } from '../organisms/fx-data-table';
import { FxChart } from '../organisms/fx-chart';
import { FxActivityGauge } from '../organisms/fx-activity-gauge';
import { FxFilterBar } from '../organisms/fx-filter-bar';
import { FxStatCard } from '../molecules/fx-stat-card';
import { FxBadge } from '../atoms/fx-badge';
import { FxTabs } from '../molecules/fx-tabs';
import { FxToastStack, toast } from '../molecules/fx-toast-stack';
import type { ToastOptions, ToastHandle } from '../molecules/fx-toast-stack';
import { FxDialog } from '../molecules/fx-dialog';
import { FxDrawer } from '../molecules/fx-drawer';
import { FxButton } from '../atoms/fx-button';
import { FxIconButton } from '../atoms/fx-icon-button';

export {
  FxNavbar,
  FxSidebar,
  FxPageHeader,
  FxSectionHeader,
  FxCommandPalette,
  FxBentoGrid,
  FxBentoTile,
  FxSurface,
  FxCard,
  FxDivider,
  FxDataTable,
  FxChart,
  FxActivityGauge,
  FxFilterBar,
  FxStatCard,
  FxBadge,
  FxTabs,
  FxToastStack,
  toast,
  FxDialog,
  FxDrawer,
  FxButton,
  FxIconButton,
};
export type { ToastOptions, ToastHandle };

const DASHBOARD_TRANSITIVE_DEPS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-breadcrumb', FxBreadcrumb],
  ['fx-calendar', FxCalendar],
  ['fx-checkbox', FxCheckbox],
  ['fx-chip', FxChip],
  ['fx-close-button', FxCloseButton],
  ['fx-date-picker', FxDatePicker],
  ['fx-empty-state', FxEmptyState],
  ['fx-icon', FxIcon],
  ['fx-kbd', FxKbd],
  ['fx-link', FxLink],
  ['fx-menu', FxMenu],
  ['fx-multi-select', FxMultiSelect],
  ['fx-number-flow', FxNumberFlow],
  ['fx-pagination', FxPagination],
  ['fx-search-input', FxSearchInput],
  ['fx-skeleton', FxSkeleton],
  ['fx-spinner', FxSpinner],
  ['fx-tooltip', FxTooltip],
];

export const DASHBOARD_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-navbar', FxNavbar],
  ['fx-sidebar', FxSidebar],
  ['fx-page-header', FxPageHeader],
  ['fx-section-header', FxSectionHeader],
  ['fx-command-palette', FxCommandPalette],
  ['fx-bento-grid', FxBentoGrid],
  ['fx-bento-tile', FxBentoTile],
  ['fx-surface', FxSurface],
  ['fx-card', FxCard],
  ['fx-divider', FxDivider],
  ['fx-data-table', FxDataTable],
  ['fx-chart', FxChart],
  ['fx-activity-gauge', FxActivityGauge],
  ['fx-filter-bar', FxFilterBar],
  ['fx-stat-card', FxStatCard],
  ['fx-badge', FxBadge],
  ['fx-tabs', FxTabs],
  ['fx-toast-stack', FxToastStack],
  ['fx-dialog', FxDialog],
  ['fx-drawer', FxDrawer],
  ['fx-button', FxButton],
  ['fx-icon-button', FxIconButton],
];

/** Registers the 22 curated dashboard components plus their 18 transitive Shadow DOM dependencies. */
export const registerDashboard = (): void => {
  defineElements([...DASHBOARD_TRANSITIVE_DEPS, ...DASHBOARD_ELEMENTS]);
};

registerDashboard();

declare global {
  interface HTMLElementTagNameMap {
    'fx-navbar': FxNavbar;
    'fx-sidebar': FxSidebar;
    'fx-page-header': FxPageHeader;
    'fx-section-header': FxSectionHeader;
    'fx-command-palette': FxCommandPalette;
    'fx-bento-grid': FxBentoGrid;
    'fx-bento-tile': FxBentoTile;
    'fx-surface': FxSurface;
    'fx-card': FxCard;
    'fx-divider': FxDivider;
    'fx-data-table': FxDataTable;
    'fx-chart': FxChart;
    'fx-activity-gauge': FxActivityGauge;
    'fx-filter-bar': FxFilterBar;
    'fx-stat-card': FxStatCard;
    'fx-badge': FxBadge;
    'fx-tabs': FxTabs;
    'fx-toast-stack': FxToastStack;
    'fx-dialog': FxDialog;
    'fx-drawer': FxDrawer;
    'fx-button': FxButton;
    'fx-icon-button': FxIconButton;
  }
}
