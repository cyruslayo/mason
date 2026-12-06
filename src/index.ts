export * as motion from './tokens/motion';
export * as audio from './tokens/audio';
export * from './tokens/audio';
export * from './tokens/motion';

/* Phase 6A — kinetic core */
export { SpringValue, Spring2D, createSpring, SPRING_PHYSICS } from './tokens/physics';
export type {
  SpringPhysics,
  SpringPhysicsName,
  SpringConfig,
  SpringValueOptions,
  Spring2DOptions,
  Vec2,
} from './tokens/physics';
export {
  fxTransition,
  supportsViewTransitions,
  setViewTransitionName,
  viewTransitionStyles,
} from './tokens/view-transitions';
export type { FxTransitionOptions } from './tokens/view-transitions';

/* Phase 6B — first-class agent-state grammar */
export {
  AGENT_STATES,
  normalizeAgentState,
  agentStateStyles,
  syncAgentState,
} from './tokens/agent-state';
export type { AgentState, SyncAgentStateOptions } from './tokens/agent-state';

/* Icon engine — 3-tier hybrid architecture */
export { sanitizeSvg } from './icons/sanitize';
export {
  registerIcons,
  registerIconLibrary,
  getRegisteredIconNames,
  resolveIcon,
  clearIconCache,
} from './icons/registry';
export type { IconLibrary, IconEntry } from './icons/registry';
export { CORE_ICONS, CORE_ICON_CATEGORIES, CORE_ICON_NAMES } from './icons/core';
export { BRAND_ICONS, BRAND_ICON_NAMES } from './icons/brands';
export { registerLucideLibrary, normalizeLucideSvg } from './icons/lucide';

/* Register the built-in libraries on module load */
import './icons/core';
import './icons/brands';

/* Sprint 1 + Batch 2A atoms */
export { FxButton } from './atoms/fx-button';
export { FxToggle } from './atoms/fx-toggle';
export { FxInput } from './atoms/fx-input';
export { FxCopyButton } from './atoms/fx-copy-button';
export { FxSlider } from './atoms/fx-slider';
export { FxIcon } from './atoms/fx-icon';
export { FxIconButton } from './atoms/fx-icon-button';
export { FxCloseButton } from './atoms/fx-close-button';
export { FxLink } from './atoms/fx-link';
export { FxSurface } from './atoms/fx-surface';
export { FxDivider } from './atoms/fx-divider';
export { FxKbd } from './atoms/fx-kbd';
export { FxCode } from './atoms/fx-code';

/* Phase 6A — GPU backdrop surface (Tag #108) */
export { FxShaderSurface } from './atoms/fx-shader-surface';

/* Batch 2B — selection & feedback */
export { FxBadge } from './atoms/fx-badge';
export { FxCheckbox } from './atoms/fx-checkbox';
export { FxChip } from './atoms/fx-chip';
export { FxColorSwatch } from './atoms/fx-color-swatch';
export { FxRadio } from './atoms/fx-radio';
export { FxRadioGroup } from './atoms/fx-radio-group';
export { FxStatusDot } from './atoms/fx-status-dot';
export { FxTooltip } from './atoms/fx-tooltip';

/* Batch 2C — progress, loaders & data */
export { FxProgress } from './atoms/fx-progress';
export { FxProgressRing } from './atoms/fx-progress-ring';
export { FxSpinner } from './atoms/fx-spinner';
export { FxSkeleton } from './atoms/fx-skeleton';
export { FxMeter } from './atoms/fx-meter';
export { FxNumberFlow } from './atoms/fx-number-flow';
export { FxTime } from './atoms/fx-time';
export { FxAvatar } from './atoms/fx-avatar';

/* Batch 2D — advanced form inputs & media */
export { FxFileInput } from './atoms/fx-file-input';
export { FxImage } from './atoms/fx-image';
export { FxLabel } from './atoms/fx-label';
export { FxNumberInput } from './atoms/fx-number-input';
export { FxOtpInput } from './atoms/fx-otp-input';
export { FxPasswordInput } from './atoms/fx-password-input';
export { FxTextarea } from './atoms/fx-textarea';

/* Sprint 2 molecules */
export { FxTabs } from './molecules/fx-tabs';
export { FxDropdown } from './molecules/fx-dropdown';
export { FxToastStack, toast } from './molecules/fx-toast-stack';
export type { ToastOptions, ToastHandle } from './molecules/fx-toast-stack';

/* Batch 3A — forms & input controls */
export { FxCombobox } from './molecules/fx-combobox';
export { FxFormField } from './molecules/fx-form-field';
export { FxRating } from './molecules/fx-rating';
export { FxSearchInput } from './molecules/fx-search-input';
export { FxTagInput } from './molecules/fx-tag-input';

/* Batch 3B — navigation & overlays */
export { FxAccordion } from './molecules/fx-accordion';
export { FxAccordionItem } from './molecules/fx-accordion-item';
export { FxBreadcrumb } from './molecules/fx-breadcrumb';
export { FxPagination } from './molecules/fx-pagination';
export { FxMenu } from './molecules/fx-menu';
export { FxDialog } from './molecules/fx-dialog';
export { FxDrawer } from './molecules/fx-drawer';

/* Batch 3C — content, cards & data */
export { FxAlert } from './molecules/fx-alert';
export { FxEmptyState } from './molecules/fx-empty-state';
export { FxCard } from './molecules/fx-card';
export { FxStatCard } from './molecules/fx-stat-card';
export { FxCodeBlock } from './molecules/fx-code-block';
export { FxMediaPill } from './molecules/fx-media-pill';

/* Phase 3 Batch 3X — groups & identity controls */
export { FxButtonGroup } from './molecules/fx-button-group';
export { FxBadgeGroup } from './molecules/fx-badge-group';
export { FxAvatarGroup } from './molecules/fx-avatar-group';
export { FxFeaturedIcon } from './molecules/fx-featured-icon';
export { FxSocialButton } from './molecules/fx-social-button';

/* Phase 3 Batch 3Y — pickers & multi-select controls */
export { FxMultiSelect } from './molecules/fx-multi-select';
export { FxRadioCard } from './molecules/fx-radio-card';
export { FxRadioCardGroup } from './molecules/fx-radio-card-group';
export { FxColorPicker } from './molecules/fx-color-picker';
export { FxCalendar } from './molecules/fx-calendar';
export { FxDatePicker } from './molecules/fx-date-picker';

/* Phase 3 Batch 3Z — rich media & utility controls */
export { FxRichTextEditor } from './molecules/fx-rich-text-editor';
export { FxVideoPlayer } from './molecules/fx-video-player';
export { FxQrCode } from './molecules/fx-qr-code';
export { FxPaymentCard } from './molecules/fx-payment-card';
export { FxContextMenu } from './molecules/fx-context-menu';

/* Phase 4 Batch 4A — application chrome & navigation */
export { FxCommandPalette } from './organisms/fx-command-palette';
export { FxNavbar } from './organisms/fx-navbar';
export { FxSidebar } from './organisms/fx-sidebar';
export { FxPageHeader } from './organisms/fx-page-header';
export { FxSectionHeader } from './organisms/fx-section-header';

/* Phase 4 Batch 4B — data & dashboard powerhouses */
export { FxChart } from './organisms/fx-chart';
export { FxActivityGauge } from './organisms/fx-activity-gauge';
export { FxDataTable } from './organisms/fx-data-table';
export { FxFilterBar } from './organisms/fx-filter-bar';
export { FxBentoGrid } from './organisms/fx-bento-grid';
export { FxBentoTile } from './organisms/fx-bento-tile';

/* Phase 4 Batch 4C — workflows, feeds & AI chat */
export { FxStepper } from './organisms/fx-stepper';
export { FxActivityFeed } from './organisms/fx-activity-feed';
export { FxChatThread } from './organisms/fx-chat-thread';
export { FxMessageBubble } from './organisms/fx-message-bubble';
export { FxInlineCta } from './organisms/fx-inline-cta';
export { FxSplitPane } from './organisms/fx-split-pane';
export type { ChatMessage } from './organisms/fx-chat-thread';

/* Phase 5 Batch 5A — hero & navigation sections */
export { FxAnnouncementBar } from './sections/fx-announcement-bar';
export { FxHero } from './sections/fx-hero';
export { FxEditorialMenu } from './sections/fx-editorial-menu';
export { FxFooter } from './sections/fx-footer';
export { FxErrorPage } from './sections/fx-error-page';

/* Phase 5 Batch 5B — conversion & social-proof sections */
export { FxFeatureGrid } from './sections/fx-feature-grid';
export { FxPricingTable } from './sections/fx-pricing-table';
export { FxTestimonialGrid } from './sections/fx-testimonial-grid';
export { FxLogoMarquee } from './sections/fx-logo-marquee';
export { FxMetricsBand } from './sections/fx-metrics-band';
export { FxCtaSection } from './sections/fx-cta-section';
export { FxNewsletterBox } from './sections/fx-newsletter-box';
export { FxFaqSection } from './sections/fx-faq-section';

/* Phase 5 Batch 5C — editorial & interactive media sections */
export { FxArticleLayout } from './sections/fx-article-layout';
export { FxBlogGrid } from './sections/fx-blog-grid';
export { FxGallery } from './sections/fx-gallery';
export { FxKanbanBoard } from './sections/fx-kanban-board';

import { FxButton } from './atoms/fx-button';
import { FxToggle } from './atoms/fx-toggle';
import { FxInput } from './atoms/fx-input';
import { FxCopyButton } from './atoms/fx-copy-button';
import { FxSlider } from './atoms/fx-slider';
import { FxIcon } from './atoms/fx-icon';
import { FxIconButton } from './atoms/fx-icon-button';
import { FxCloseButton } from './atoms/fx-close-button';
import { FxLink } from './atoms/fx-link';
import { FxSurface } from './atoms/fx-surface';
import { FxDivider } from './atoms/fx-divider';
import { FxKbd } from './atoms/fx-kbd';
import { FxCode } from './atoms/fx-code';

import { FxShaderSurface } from './atoms/fx-shader-surface';

import { FxBadge } from './atoms/fx-badge';
import { FxCheckbox } from './atoms/fx-checkbox';
import { FxChip } from './atoms/fx-chip';
import { FxColorSwatch } from './atoms/fx-color-swatch';
import { FxRadio } from './atoms/fx-radio';
import { FxRadioGroup } from './atoms/fx-radio-group';
import { FxStatusDot } from './atoms/fx-status-dot';
import { FxTooltip } from './atoms/fx-tooltip';

import { FxProgress } from './atoms/fx-progress';
import { FxProgressRing } from './atoms/fx-progress-ring';
import { FxSpinner } from './atoms/fx-spinner';
import { FxSkeleton } from './atoms/fx-skeleton';
import { FxMeter } from './atoms/fx-meter';
import { FxNumberFlow } from './atoms/fx-number-flow';
import { FxTime } from './atoms/fx-time';
import { FxAvatar } from './atoms/fx-avatar';

import { FxFileInput } from './atoms/fx-file-input';
import { FxImage } from './atoms/fx-image';
import { FxLabel } from './atoms/fx-label';
import { FxNumberInput } from './atoms/fx-number-input';
import { FxOtpInput } from './atoms/fx-otp-input';
import { FxPasswordInput } from './atoms/fx-password-input';
import { FxTextarea } from './atoms/fx-textarea';

import { FxTabs } from './molecules/fx-tabs';
import { FxDropdown } from './molecules/fx-dropdown';
import { FxToastStack } from './molecules/fx-toast-stack';

import { FxCombobox } from './molecules/fx-combobox';
import { FxFormField } from './molecules/fx-form-field';
import { FxRating } from './molecules/fx-rating';
import { FxSearchInput } from './molecules/fx-search-input';
import { FxTagInput } from './molecules/fx-tag-input';

import { FxAccordion } from './molecules/fx-accordion';
import { FxAccordionItem } from './molecules/fx-accordion-item';
import { FxBreadcrumb } from './molecules/fx-breadcrumb';
import { FxPagination } from './molecules/fx-pagination';
import { FxMenu } from './molecules/fx-menu';
import { FxDialog } from './molecules/fx-dialog';
import { FxDrawer } from './molecules/fx-drawer';

import { FxAlert } from './molecules/fx-alert';
import { FxEmptyState } from './molecules/fx-empty-state';
import { FxCard } from './molecules/fx-card';
import { FxStatCard } from './molecules/fx-stat-card';
import { FxCodeBlock } from './molecules/fx-code-block';
import { FxMediaPill } from './molecules/fx-media-pill';

import { FxButtonGroup } from './molecules/fx-button-group';
import { FxBadgeGroup } from './molecules/fx-badge-group';
import { FxAvatarGroup } from './molecules/fx-avatar-group';
import { FxFeaturedIcon } from './molecules/fx-featured-icon';
import { FxSocialButton } from './molecules/fx-social-button';

import { FxMultiSelect } from './molecules/fx-multi-select';
import { FxRadioCard } from './molecules/fx-radio-card';
import { FxRadioCardGroup } from './molecules/fx-radio-card-group';
import { FxColorPicker } from './molecules/fx-color-picker';
import { FxCalendar } from './molecules/fx-calendar';
import { FxDatePicker } from './molecules/fx-date-picker';

import { FxRichTextEditor } from './molecules/fx-rich-text-editor';
import { FxVideoPlayer } from './molecules/fx-video-player';
import { FxQrCode } from './molecules/fx-qr-code';
import { FxPaymentCard } from './molecules/fx-payment-card';
import { FxContextMenu } from './molecules/fx-context-menu';

import { FxCommandPalette } from './organisms/fx-command-palette';
import { FxNavbar } from './organisms/fx-navbar';
import { FxSidebar } from './organisms/fx-sidebar';
import { FxPageHeader } from './organisms/fx-page-header';
import { FxSectionHeader } from './organisms/fx-section-header';

import { FxChart } from './organisms/fx-chart';
import { FxActivityGauge } from './organisms/fx-activity-gauge';
import { FxDataTable } from './organisms/fx-data-table';
import { FxFilterBar } from './organisms/fx-filter-bar';
import { FxBentoGrid } from './organisms/fx-bento-grid';
import { FxBentoTile } from './organisms/fx-bento-tile';

import { FxStepper } from './organisms/fx-stepper';
import { FxActivityFeed } from './organisms/fx-activity-feed';
import { FxChatThread } from './organisms/fx-chat-thread';
import { FxMessageBubble } from './organisms/fx-message-bubble';
import { FxInlineCta } from './organisms/fx-inline-cta';
import { FxSplitPane } from './organisms/fx-split-pane';

import { FxAnnouncementBar } from './sections/fx-announcement-bar';
import { FxHero } from './sections/fx-hero';
import { FxEditorialMenu } from './sections/fx-editorial-menu';
import { FxFooter } from './sections/fx-footer';
import { FxErrorPage } from './sections/fx-error-page';

import { FxFeatureGrid } from './sections/fx-feature-grid';
import { FxPricingTable } from './sections/fx-pricing-table';
import { FxTestimonialGrid } from './sections/fx-testimonial-grid';
import { FxLogoMarquee } from './sections/fx-logo-marquee';
import { FxMetricsBand } from './sections/fx-metrics-band';
import { FxCtaSection } from './sections/fx-cta-section';
import { FxNewsletterBox } from './sections/fx-newsletter-box';
import { FxFaqSection } from './sections/fx-faq-section';

import { FxArticleLayout } from './sections/fx-article-layout';
import { FxBlogGrid } from './sections/fx-blog-grid';
import { FxGallery } from './sections/fx-gallery';
import { FxKanbanBoard } from './sections/fx-kanban-board';

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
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
  ['fx-announcement-bar', FxAnnouncementBar],
  ['fx-hero', FxHero],
  ['fx-editorial-menu', FxEditorialMenu],
  ['fx-footer', FxFooter],
  ['fx-error-page', FxErrorPage],
  ['fx-feature-grid', FxFeatureGrid],
  ['fx-pricing-table', FxPricingTable],
  ['fx-testimonial-grid', FxTestimonialGrid],
  ['fx-logo-marquee', FxLogoMarquee],
  ['fx-metrics-band', FxMetricsBand],
  ['fx-cta-section', FxCtaSection],
  ['fx-newsletter-box', FxNewsletterBox],
  ['fx-faq-section', FxFaqSection],
  ['fx-article-layout', FxArticleLayout],
  ['fx-blog-grid', FxBlogGrid],
  ['fx-gallery', FxGallery],
  ['fx-kanban-board', FxKanbanBoard],
];

/**
 * Idempotent registration so Vite HMR reloads never throw
 * "the name has already been used with this registry".
 */
export const registerCustomElements = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

/** Canonical alias for {@link registerCustomElements}. */
export const registerAll = registerCustomElements;

registerCustomElements();
