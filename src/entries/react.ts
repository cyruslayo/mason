/// <reference path="./react-ambient.d.ts" />
/**
 * Zero-runtime TypeScript JSX IntrinsicElements definitions for all 123
 * Mason `<fx-*>` custom elements (React 17/18/19, Preact, Solid, Qwik).
 *
 * Importing `mason-design-system/react` adds near-zero runtime bytes and has
 * zero dependency on `react` or `@types/react`.
 */
import type {
  FxAvatar,
  FxBadge,
  FxButton,
  FxCheckbox,
  FxChip,
  FxCloseButton,
  FxCode,
  FxColorSwatch,
  FxCopyButton,
  FxDivider,
  FxFab,
  FxFileInput,
  FxIcon,
  FxIconButton,
  FxImage,
  FxInput,
  FxKbd,
  FxLabel,
  FxLink,
  FxMeter,
  FxNumberFlow,
  FxNumberInput,
  FxOtpInput,
  FxPasswordInput,
  FxProgress,
  FxProgressRing,
  FxRadio,
  FxRadioGroup,
  FxShaderSurface,
  FxSkeleton,
  FxSlider,
  FxSpinner,
  FxStatusDot,
  FxSurface,
  FxTextarea,
  FxTime,
  FxToggle,
  FxTooltip,
} from './atoms';

import type {
  FxAccordion,
  FxAccordionItem,
  FxActionSheet,
  FxAlert,
  FxAvatarGroup,
  FxBadgeGroup,
  FxBreadcrumb,
  FxBulkBar,
  FxButtonGroup,
  FxCalendar,
  FxCard,
  FxCodeBlock,
  FxColorPicker,
  FxCombobox,
  FxConfirmDialog,
  FxContextMenu,
  FxDatePicker,
  FxDescriptionList,
  FxDialog,
  FxDrawer,
  FxDropdown,
  FxEmptyState,
  FxFeaturedIcon,
  FxFormField,
  FxList,
  FxListItem,
  FxMediaPill,
  FxMenu,
  FxMultiSelect,
  FxPagination,
  FxPaymentCard,
  FxPopover,
  FxPullToRefresh,
  FxQrCode,
  FxRadioCard,
  FxRadioCardGroup,
  FxRating,
  FxRichTextEditor,
  FxSearchInput,
  FxSelect,
  FxSocialButton,
  FxStatCard,
  FxSwipeRow,
  FxTabs,
  FxTagInput,
  FxToastStack,
  FxVideoPlayer,
} from './molecules';

import type {
  FxActivityFeed,
  FxActivityGauge,
  FxAppShell,
  FxBentoGrid,
  FxBentoTile,
  FxBottomNav,
  FxCarousel,
  FxChart,
  FxChatThread,
  FxCommandPalette,
  FxDataTable,
  FxFilterBar,
  FxInlineCta,
  FxMessageBubble,
  FxNavbar,
  FxPageHeader,
  FxSectionHeader,
  FxSidebar,
  FxSplitPane,
  FxStepper,
  FxTreeView,
} from './organisms';

import type {
  FxAnnouncementBar,
  FxArticleLayout,
  FxBlogGrid,
  FxCtaSection,
  FxEditorialMenu,
  FxErrorPage,
  FxFaqSection,
  FxFeatureGrid,
  FxFooter,
  FxGallery,
  FxHero,
  FxKanbanBoard,
  FxLogoMarquee,
  FxMetricsBand,
  FxNewsletterBox,
  FxPricingTable,
  FxTestimonialGrid,
} from './sections';

export type FxEventHandler<T = CustomEvent> = (event: T) => void;

export type FxRef<E extends HTMLElement = HTMLElement> =
  | ((instance: E | null) => void)
  | { current: E | null }
  | null
  | undefined;

export interface FxElementAttributes<E extends HTMLElement = HTMLElement> {
  id?: string;
  class?: string;
  className?: string;
  style?: string | Record<string, string | number | undefined>;
  slot?: string;
  part?: string;
  role?: string;
  tabIndex?: number;
  hidden?: boolean;
  title?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  lang?: string;
  draggable?: boolean;
  contentEditable?: boolean | 'true' | 'false' | 'inherit' | 'plaintext-only';
  spellCheck?: boolean;
  'agent-state'?: 'idle' | 'thinking' | 'streaming' | 'updated' | 'needs-approval';
  ref?: FxRef<E>;
  key?: string | number | bigint | null;
  children?: unknown;
  [event: `onfx-${string}`]: FxEventHandler | undefined;
  [event: `onFx${string}`]: FxEventHandler | undefined;
  [attr: string]: unknown;
}

export interface FxIntrinsicElements {
  // Tier 1: Atoms (38)
  'fx-avatar': FxElementAttributes<FxAvatar>;
  'fx-badge': FxElementAttributes<FxBadge>;
  'fx-button': FxElementAttributes<FxButton>;
  'fx-checkbox': FxElementAttributes<FxCheckbox>;
  'fx-chip': FxElementAttributes<FxChip>;
  'fx-close-button': FxElementAttributes<FxCloseButton>;
  'fx-code': FxElementAttributes<FxCode>;
  'fx-color-swatch': FxElementAttributes<FxColorSwatch>;
  'fx-copy-button': FxCopyButton extends HTMLElement ? FxElementAttributes<FxCopyButton> : never;
  'fx-divider': FxElementAttributes<FxDivider>;
  'fx-fab': FxElementAttributes<FxFab>;
  'fx-file-input': FxElementAttributes<FxFileInput>;
  'fx-icon': FxElementAttributes<FxIcon>;
  'fx-icon-button': FxElementAttributes<FxIconButton>;
  'fx-image': FxElementAttributes<FxImage>;
  'fx-input': FxElementAttributes<FxInput>;
  'fx-kbd': FxElementAttributes<FxKbd>;
  'fx-label': FxElementAttributes<FxLabel>;
  'fx-link': FxElementAttributes<FxLink>;
  'fx-meter': FxElementAttributes<FxMeter>;
  'fx-number-flow': FxElementAttributes<FxNumberFlow>;
  'fx-number-input': FxElementAttributes<FxNumberInput>;
  'fx-otp-input': FxElementAttributes<FxOtpInput>;
  'fx-password-input': FxElementAttributes<FxPasswordInput>;
  'fx-progress': FxElementAttributes<FxProgress>;
  'fx-progress-ring': FxElementAttributes<FxProgressRing>;
  'fx-radio': FxElementAttributes<FxRadio>;
  'fx-radio-group': FxElementAttributes<FxRadioGroup>;
  'fx-shader-surface': FxElementAttributes<FxShaderSurface>;
  'fx-skeleton': FxElementAttributes<FxSkeleton>;
  'fx-slider': FxElementAttributes<FxSlider>;
  'fx-spinner': FxElementAttributes<FxSpinner>;
  'fx-status-dot': FxElementAttributes<FxStatusDot>;
  'fx-surface': FxElementAttributes<FxSurface>;
  'fx-textarea': FxElementAttributes<FxTextarea>;
  'fx-time': FxElementAttributes<FxTime>;
  'fx-toggle': FxElementAttributes<FxToggle>;
  'fx-tooltip': FxElementAttributes<FxTooltip>;

  // Tier 2: Molecules & Controls (47)
  'fx-accordion': FxElementAttributes<FxAccordion>;
  'fx-accordion-item': FxElementAttributes<FxAccordionItem>;
  'fx-action-sheet': FxElementAttributes<FxActionSheet>;
  'fx-alert': FxElementAttributes<FxAlert>;
  'fx-avatar-group': FxElementAttributes<FxAvatarGroup>;
  'fx-badge-group': FxElementAttributes<FxBadgeGroup>;
  'fx-breadcrumb': FxElementAttributes<FxBreadcrumb>;
  'fx-bulk-bar': FxElementAttributes<FxBulkBar>;
  'fx-button-group': FxElementAttributes<FxButtonGroup>;
  'fx-calendar': FxElementAttributes<FxCalendar>;
  'fx-card': FxElementAttributes<FxCard>;
  'fx-code-block': FxElementAttributes<FxCodeBlock>;
  'fx-color-picker': FxElementAttributes<FxColorPicker>;
  'fx-combobox': FxElementAttributes<FxCombobox>;
  'fx-confirm-dialog': FxElementAttributes<FxConfirmDialog>;
  'fx-context-menu': FxElementAttributes<FxContextMenu>;
  'fx-date-picker': FxElementAttributes<FxDatePicker>;
  'fx-description-list': FxElementAttributes<FxDescriptionList>;
  'fx-dialog': FxElementAttributes<FxDialog>;
  'fx-drawer': FxElementAttributes<FxDrawer>;
  'fx-dropdown': FxElementAttributes<FxDropdown>;
  'fx-empty-state': FxElementAttributes<FxEmptyState>;
  'fx-featured-icon': FxElementAttributes<FxFeaturedIcon>;
  'fx-form-field': FxElementAttributes<FxFormField>;
  'fx-list': FxElementAttributes<FxList>;
  'fx-list-item': FxElementAttributes<FxListItem>;
  'fx-media-pill': FxElementAttributes<FxMediaPill>;
  'fx-menu': FxElementAttributes<FxMenu>;
  'fx-multi-select': FxElementAttributes<FxMultiSelect>;
  'fx-pagination': FxElementAttributes<FxPagination>;
  'fx-payment-card': FxElementAttributes<FxPaymentCard>;
  'fx-popover': FxElementAttributes<FxPopover>;
  'fx-pull-to-refresh': FxElementAttributes<FxPullToRefresh>;
  'fx-qr-code': FxElementAttributes<FxQrCode>;
  'fx-radio-card': FxElementAttributes<FxRadioCard>;
  'fx-radio-card-group': FxElementAttributes<FxRadioCardGroup>;
  'fx-rating': FxElementAttributes<FxRating>;
  'fx-rich-text-editor': FxElementAttributes<FxRichTextEditor>;
  'fx-search-input': FxElementAttributes<FxSearchInput>;
  'fx-select': FxElementAttributes<FxSelect>;
  'fx-social-button': FxElementAttributes<FxSocialButton>;
  'fx-stat-card': FxElementAttributes<FxStatCard>;
  'fx-swipe-row': FxElementAttributes<FxSwipeRow>;
  'fx-tabs': FxElementAttributes<FxTabs>;
  'fx-tag-input': FxElementAttributes<FxTagInput>;
  'fx-toast-stack': FxElementAttributes<FxToastStack>;
  'fx-video-player': FxElementAttributes<FxVideoPlayer>;

  // Tier 3: Organisms (21)
  'fx-activity-feed': FxElementAttributes<FxActivityFeed>;
  'fx-activity-gauge': FxElementAttributes<FxActivityGauge>;
  'fx-app-shell': FxElementAttributes<FxAppShell>;
  'fx-bento-grid': FxElementAttributes<FxBentoGrid>;
  'fx-bento-tile': FxElementAttributes<FxBentoTile>;
  'fx-bottom-nav': FxElementAttributes<FxBottomNav>;
  'fx-carousel': FxElementAttributes<FxCarousel>;
  'fx-chart': FxElementAttributes<FxChart>;
  'fx-chat-thread': FxElementAttributes<FxChatThread>;
  'fx-command-palette': FxElementAttributes<FxCommandPalette>;
  'fx-data-table': FxElementAttributes<FxDataTable>;
  'fx-filter-bar': FxElementAttributes<FxFilterBar>;
  'fx-inline-cta': FxElementAttributes<FxInlineCta>;
  'fx-message-bubble': FxElementAttributes<FxMessageBubble>;
  'fx-navbar': FxElementAttributes<FxNavbar>;
  'fx-page-header': FxElementAttributes<FxPageHeader>;
  'fx-section-header': FxElementAttributes<FxSectionHeader>;
  'fx-sidebar': FxElementAttributes<FxSidebar>;
  'fx-split-pane': FxElementAttributes<FxSplitPane>;
  'fx-stepper': FxElementAttributes<FxStepper>;
  'fx-tree-view': FxElementAttributes<FxTreeView>;

  // Tier 4: Sections (17)
  'fx-announcement-bar': FxElementAttributes<FxAnnouncementBar>;
  'fx-article-layout': FxElementAttributes<FxArticleLayout>;
  'fx-blog-grid': FxElementAttributes<FxBlogGrid>;
  'fx-cta-section': FxElementAttributes<FxCtaSection>;
  'fx-editorial-menu': FxElementAttributes<FxEditorialMenu>;
  'fx-error-page': FxElementAttributes<FxErrorPage>;
  'fx-faq-section': FxElementAttributes<FxFaqSection>;
  'fx-feature-grid': FxElementAttributes<FxFeatureGrid>;
  'fx-footer': FxElementAttributes<FxFooter>;
  'fx-gallery': FxElementAttributes<FxGallery>;
  'fx-hero': FxElementAttributes<FxHero>;
  'fx-kanban-board': FxElementAttributes<FxKanbanBoard>;
  'fx-logo-marquee': FxElementAttributes<FxLogoMarquee>;
  'fx-metrics-band': FxElementAttributes<FxMetricsBand>;
  'fx-newsletter-box': FxElementAttributes<FxNewsletterBox>;
  'fx-pricing-table': FxElementAttributes<FxPricingTable>;
  'fx-testimonial-grid': FxElementAttributes<FxTestimonialGrid>;
}

declare global {
  interface MasonFxIntrinsicElements extends FxIntrinsicElements {}
  namespace JSX {
    interface IntrinsicElements extends FxIntrinsicElements {}
  }
}

/**
 * Convenience helper for binding custom `<fx-*>` events in React 18 `useEffect`.
 * Returns an unsubscribe cleanup function.
 */
export function onFxEvent<E extends Event = CustomEvent>(
  el: EventTarget | null,
  eventName: string,
  handler: (event: E) => void,
): () => void {
  if (!el) return () => {};
  const listener = handler as EventListener;
  el.addEventListener(eventName, listener);
  return () => el.removeEventListener(eventName, listener);
}
