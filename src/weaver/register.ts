import { defineElements } from '../registry';

/* Atoms */
import { FxAvatar } from '../atoms/fx-avatar';
import { FxBadge } from '../atoms/fx-badge';
import { FxButton } from '../atoms/fx-button';
import { FxCheckbox } from '../atoms/fx-checkbox';
import { FxCloseButton } from '../atoms/fx-close-button';
import { FxDivider } from '../atoms/fx-divider';
import { FxFab } from '../atoms/fx-fab';
import { FxIcon } from '../atoms/fx-icon';
import { FxIconButton } from '../atoms/fx-icon-button';
import { FxImage } from '../atoms/fx-image';
import { FxInput } from '../atoms/fx-input';
import { FxKbd } from '../atoms/fx-kbd';
import { FxNumberFlow } from '../atoms/fx-number-flow';
import { FxProgress } from '../atoms/fx-progress';
import { FxSkeleton } from '../atoms/fx-skeleton';
import { FxSlider } from '../atoms/fx-slider';
import { FxSpinner } from '../atoms/fx-spinner';
import { FxSurface } from '../atoms/fx-surface';
import { FxTextarea } from '../atoms/fx-textarea';
import { FxTime } from '../atoms/fx-time';
import { FxToggle } from '../atoms/fx-toggle';

/* Molecules */
import { FxAccordion } from '../molecules/fx-accordion';
import { FxAccordionItem } from '../molecules/fx-accordion-item';
import { FxActionSheet } from '../molecules/fx-action-sheet';
import { FxAlert } from '../molecules/fx-alert';
import { FxBadgeGroup } from '../molecules/fx-badge-group';
import { FxCalendar } from '../molecules/fx-calendar';
import { FxCard } from '../molecules/fx-card';
import { FxDatePicker } from '../molecules/fx-date-picker';
import { FxDialog } from '../molecules/fx-dialog';
import { FxDrawer } from '../molecules/fx-drawer';
import { FxDropdown } from '../molecules/fx-dropdown';
import { FxEmptyState } from '../molecules/fx-empty-state';
import { FxFeaturedIcon } from '../molecules/fx-featured-icon';
import { FxList } from '../molecules/fx-list';
import { FxListItem } from '../molecules/fx-list-item';
import { FxMenu } from '../molecules/fx-menu';
import { FxPagination } from '../molecules/fx-pagination';
import { FxRating } from '../molecules/fx-rating';
import { FxSearchInput } from '../molecules/fx-search-input';
import { FxStatCard } from '../molecules/fx-stat-card';

/* Organisms */
import { FxActivityFeed } from '../organisms/fx-activity-feed';
import { FxActivityGauge } from '../organisms/fx-activity-gauge';
import { FxAppShell } from '../organisms/fx-app-shell';
import { FxBentoGrid } from '../organisms/fx-bento-grid';
import { FxBentoTile } from '../organisms/fx-bento-tile';
import { FxBottomNav } from '../organisms/fx-bottom-nav';
import { FxCarousel } from '../organisms/fx-carousel';
import { FxChart } from '../organisms/fx-chart';
import { FxDataTable } from '../organisms/fx-data-table';
import { FxInlineCta } from '../organisms/fx-inline-cta';
import { FxNavbar } from '../organisms/fx-navbar';
import { FxStepper } from '../organisms/fx-stepper';

/* Sections */
import { FxCtaSection } from '../sections/fx-cta-section';
import { FxFaqSection } from '../sections/fx-faq-section';
import { FxFeatureGrid } from '../sections/fx-feature-grid';
import { FxGallery } from '../sections/fx-gallery';
import { FxHero } from '../sections/fx-hero';
import { FxMetricsBand } from '../sections/fx-metrics-band';
import { FxNewsletterBox } from '../sections/fx-newsletter-box';
import { FxPricingTable } from '../sections/fx-pricing-table';
import { FxTestimonialGrid } from '../sections/fx-testimonial-grid';

import type { MasonPackName } from './catalogs';

export type { MasonPackName };

type ElementEntry = readonly [string, CustomElementConstructor];

const CORE_PACK_ELEMENTS: readonly ElementEntry[] = [
  ['fx-card', FxCard],
  ['fx-surface', FxSurface],
  ['fx-divider', FxDivider],
  ['fx-badge', FxBadge],
  ['fx-alert', FxAlert],
  ['fx-progress', FxProgress],
  ['fx-icon', FxIcon],
  ['fx-empty-state', FxEmptyState],
  ['fx-close-button', FxCloseButton],
  ['fx-input', FxInput],
  ['fx-textarea', FxTextarea],
  ['fx-checkbox', FxCheckbox],
  ['fx-dropdown', FxDropdown],
  ['fx-date-picker', FxDatePicker],
  ['fx-slider', FxSlider],
  ['fx-button', FxButton],
  /* Transitive Shadow DOM dependencies */
  ['fx-calendar', FxCalendar],
  ['fx-icon-button', FxIconButton],
];

const DASHBOARD_PACK_ELEMENTS: readonly ElementEntry[] = [
  ['fx-card', FxCard],
  ['fx-button', FxButton],
  ['fx-badge', FxBadge],
  ['fx-divider', FxDivider],
  ['fx-stat-card', FxStatCard],
  ['fx-data-table', FxDataTable],
  ['fx-chart', FxChart],
  ['fx-activity-gauge', FxActivityGauge],
  ['fx-bento-grid', FxBentoGrid],
  ['fx-stepper', FxStepper],
  ['fx-activity-feed', FxActivityFeed],
  ['fx-inline-cta', FxInlineCta],
  /* Transitive Shadow DOM dependencies */
  ['fx-avatar', FxAvatar],
  ['fx-bento-tile', FxBentoTile],
  ['fx-checkbox', FxCheckbox],
  ['fx-close-button', FxCloseButton],
  ['fx-empty-state', FxEmptyState],
  ['fx-featured-icon', FxFeaturedIcon],
  ['fx-icon', FxIcon],
  ['fx-icon-button', FxIconButton],
  ['fx-kbd', FxKbd],
  ['fx-menu', FxMenu],
  ['fx-number-flow', FxNumberFlow],
  ['fx-pagination', FxPagination],
  ['fx-skeleton', FxSkeleton],
  ['fx-surface', FxSurface],
  ['fx-time', FxTime],
];

const EDITORIAL_PACK_ELEMENTS: readonly ElementEntry[] = [
  ['fx-card', FxCard],
  ['fx-button', FxButton],
  ['fx-badge', FxBadge],
  ['fx-divider', FxDivider],
  ['fx-hero', FxHero],
  ['fx-feature-grid', FxFeatureGrid],
  ['fx-pricing-table', FxPricingTable],
  ['fx-metrics-band', FxMetricsBand],
  ['fx-faq-section', FxFaqSection],
  ['fx-testimonial-grid', FxTestimonialGrid],
  ['fx-cta-section', FxCtaSection],
  ['fx-newsletter-box', FxNewsletterBox],
  ['fx-gallery', FxGallery],
  /* Transitive Shadow DOM dependencies */
  ['fx-accordion', FxAccordion],
  ['fx-accordion-item', FxAccordionItem],
  ['fx-avatar', FxAvatar],
  ['fx-badge-group', FxBadgeGroup],
  ['fx-close-button', FxCloseButton],
  ['fx-dialog', FxDialog],
  ['fx-empty-state', FxEmptyState],
  ['fx-featured-icon', FxFeaturedIcon],
  ['fx-icon', FxIcon],
  ['fx-icon-button', FxIconButton],
  ['fx-image', FxImage],
  ['fx-input', FxInput],
  ['fx-kbd', FxKbd],
  ['fx-number-flow', FxNumberFlow],
  ['fx-pagination', FxPagination],
  ['fx-rating', FxRating],
  ['fx-search-input', FxSearchInput],
  ['fx-spinner', FxSpinner],
  ['fx-surface', FxSurface],
  ['fx-toggle', FxToggle],
];

const MOBILE_PACK_ELEMENTS: readonly ElementEntry[] = [
  ['fx-card', FxCard],
  ['fx-button', FxButton],
  ['fx-badge', FxBadge],
  ['fx-divider', FxDivider],
  ['fx-app-shell', FxAppShell],
  ['fx-navbar', FxNavbar],
  ['fx-bottom-nav', FxBottomNav],
  ['fx-list', FxList],
  ['fx-list-item', FxListItem],
  ['fx-action-sheet', FxActionSheet],
  ['fx-fab', FxFab],
  ['fx-carousel', FxCarousel],
  ['fx-stat-card', FxStatCard],
  ['fx-input', FxInput],
  ['fx-textarea', FxTextarea],
  ['fx-checkbox', FxCheckbox],
  /* Transitive Shadow DOM dependencies */
  ['fx-close-button', FxCloseButton],
  ['fx-drawer', FxDrawer],
  ['fx-icon', FxIcon],
  ['fx-icon-button', FxIconButton],
  ['fx-number-flow', FxNumberFlow],
  ['fx-pagination', FxPagination],
  ['fx-surface', FxSurface],
];

/** Registers all `<fx-*>` elements needed by the Mason Core A2UI pack. */
export const registerMasonCorePack = (): void => {
  defineElements(CORE_PACK_ELEMENTS);
};

/** Registers all `<fx-*>` elements needed by the Mason Dashboard A2UI pack. */
export const registerMasonDashboardPack = (): void => {
  defineElements(DASHBOARD_PACK_ELEMENTS);
};

/** Registers all `<fx-*>` elements needed by the Mason Editorial A2UI pack. */
export const registerMasonEditorialPack = (): void => {
  defineElements(EDITORIAL_PACK_ELEMENTS);
};

/** Registers all `<fx-*>` elements needed by the Mason Mobile A2UI pack. */
export const registerMasonMobilePack = (): void => {
  defineElements(MOBILE_PACK_ELEMENTS);
};

const PACK_REGISTRARS: Readonly<Record<MasonPackName, () => void>> = {
  core: registerMasonCorePack,
  dashboard: registerMasonDashboardPack,
  editorial: registerMasonEditorialPack,
  mobile: registerMasonMobilePack,
};

/**
 * Registers `<fx-*>` custom elements required by the specified Weaver packs
 * (defaults to all four: `'core'`, `'dashboard'`, `'editorial'`, `'mobile'`).
 */
export const registerMasonWeaverElements = (
  packs: ReadonlyArray<MasonPackName> = ['core', 'dashboard', 'editorial', 'mobile'],
): void => {
  for (const pack of packs) {
    PACK_REGISTRARS[pack]();
  }
};

declare global {
  interface HTMLElementTagNameMap {
    'fx-accordion': FxAccordion;
    'fx-accordion-item': FxAccordionItem;
    'fx-action-sheet': FxActionSheet;
    'fx-activity-feed': FxActivityFeed;
    'fx-activity-gauge': FxActivityGauge;
    'fx-alert': FxAlert;
    'fx-app-shell': FxAppShell;
    'fx-avatar': FxAvatar;
    'fx-badge': FxBadge;
    'fx-badge-group': FxBadgeGroup;
    'fx-bento-grid': FxBentoGrid;
    'fx-bento-tile': FxBentoTile;
    'fx-bottom-nav': FxBottomNav;
    'fx-button': FxButton;
    'fx-calendar': FxCalendar;
    'fx-card': FxCard;
    'fx-carousel': FxCarousel;
    'fx-chart': FxChart;
    'fx-checkbox': FxCheckbox;
    'fx-close-button': FxCloseButton;
    'fx-cta-section': FxCtaSection;
    'fx-data-table': FxDataTable;
    'fx-date-picker': FxDatePicker;
    'fx-dialog': FxDialog;
    'fx-divider': FxDivider;
    'fx-drawer': FxDrawer;
    'fx-dropdown': FxDropdown;
    'fx-empty-state': FxEmptyState;
    'fx-fab': FxFab;
    'fx-faq-section': FxFaqSection;
    'fx-feature-grid': FxFeatureGrid;
    'fx-featured-icon': FxFeaturedIcon;
    'fx-gallery': FxGallery;
    'fx-hero': FxHero;
    'fx-icon': FxIcon;
    'fx-icon-button': FxIconButton;
    'fx-image': FxImage;
    'fx-inline-cta': FxInlineCta;
    'fx-input': FxInput;
    'fx-kbd': FxKbd;
    'fx-list': FxList;
    'fx-list-item': FxListItem;
    'fx-menu': FxMenu;
    'fx-metrics-band': FxMetricsBand;
    'fx-navbar': FxNavbar;
    'fx-newsletter-box': FxNewsletterBox;
    'fx-number-flow': FxNumberFlow;
    'fx-pagination': FxPagination;
    'fx-pricing-table': FxPricingTable;
    'fx-progress': FxProgress;
    'fx-rating': FxRating;
    'fx-search-input': FxSearchInput;
    'fx-skeleton': FxSkeleton;
    'fx-slider': FxSlider;
    'fx-spinner': FxSpinner;
    'fx-stat-card': FxStatCard;
    'fx-stepper': FxStepper;
    'fx-surface': FxSurface;
    'fx-testimonial-grid': FxTestimonialGrid;
    'fx-textarea': FxTextarea;
    'fx-time': FxTime;
    'fx-toggle': FxToggle;
  }
}
