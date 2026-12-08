import { defineElements } from '../registry';

/* Transitive Tier 1 & Tier 2 dependencies composed inside Tier 4 Sections */
import { FxAvatar } from '../atoms/fx-avatar';
import { FxBadge } from '../atoms/fx-badge';
import { FxButton } from '../atoms/fx-button';
import { FxChip } from '../atoms/fx-chip';
import { FxCloseButton } from '../atoms/fx-close-button';
import { FxCopyButton } from '../atoms/fx-copy-button';
import { FxDivider } from '../atoms/fx-divider';
import { FxIcon } from '../atoms/fx-icon';
import { FxIconButton } from '../atoms/fx-icon-button';
import { FxImage } from '../atoms/fx-image';
import { FxInput } from '../atoms/fx-input';
import { FxKbd } from '../atoms/fx-kbd';
import { FxLink } from '../atoms/fx-link';
import { FxNumberFlow } from '../atoms/fx-number-flow';
import { FxProgress } from '../atoms/fx-progress';
import { FxSpinner } from '../atoms/fx-spinner';
import { FxSurface } from '../atoms/fx-surface';
import { FxTime } from '../atoms/fx-time';
import { FxToggle } from '../atoms/fx-toggle';
import { FxAccordion } from '../molecules/fx-accordion';
import { FxAccordionItem } from '../molecules/fx-accordion-item';
import { FxAvatarGroup } from '../molecules/fx-avatar-group';
import { FxBadgeGroup } from '../molecules/fx-badge-group';
import { FxCard } from '../molecules/fx-card';
import { FxDialog } from '../molecules/fx-dialog';
import { FxEmptyState } from '../molecules/fx-empty-state';
import { FxFeaturedIcon } from '../molecules/fx-featured-icon';
import { FxPagination } from '../molecules/fx-pagination';
import { FxRating } from '../molecules/fx-rating';
import { FxSearchInput } from '../molecules/fx-search-input';

/* Tier 4 Sections */
import { FxAnnouncementBar } from '../sections/fx-announcement-bar';
import { FxHero } from '../sections/fx-hero';
import { FxEditorialMenu } from '../sections/fx-editorial-menu';
import { FxFooter } from '../sections/fx-footer';
import { FxErrorPage } from '../sections/fx-error-page';
import { FxFeatureGrid } from '../sections/fx-feature-grid';
import { FxPricingTable } from '../sections/fx-pricing-table';
import { FxTestimonialGrid } from '../sections/fx-testimonial-grid';
import { FxLogoMarquee } from '../sections/fx-logo-marquee';
import { FxMetricsBand } from '../sections/fx-metrics-band';
import { FxCtaSection } from '../sections/fx-cta-section';
import { FxNewsletterBox } from '../sections/fx-newsletter-box';
import { FxFaqSection } from '../sections/fx-faq-section';
import { FxArticleLayout } from '../sections/fx-article-layout';
import { FxBlogGrid } from '../sections/fx-blog-grid';
import { FxGallery } from '../sections/fx-gallery';
import { FxKanbanBoard } from '../sections/fx-kanban-board';

export {
  FxAnnouncementBar,
  FxHero,
  FxEditorialMenu,
  FxFooter,
  FxErrorPage,
  FxFeatureGrid,
  FxPricingTable,
  FxTestimonialGrid,
  FxLogoMarquee,
  FxMetricsBand,
  FxCtaSection,
  FxNewsletterBox,
  FxFaqSection,
  FxArticleLayout,
  FxBlogGrid,
  FxGallery,
  FxKanbanBoard,
};

const SECTION_TRANSITIVE_DEPS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-accordion', FxAccordion],
  ['fx-accordion-item', FxAccordionItem],
  ['fx-avatar', FxAvatar],
  ['fx-avatar-group', FxAvatarGroup],
  ['fx-badge', FxBadge],
  ['fx-badge-group', FxBadgeGroup],
  ['fx-button', FxButton],
  ['fx-card', FxCard],
  ['fx-chip', FxChip],
  ['fx-close-button', FxCloseButton],
  ['fx-copy-button', FxCopyButton],
  ['fx-dialog', FxDialog],
  ['fx-divider', FxDivider],
  ['fx-empty-state', FxEmptyState],
  ['fx-featured-icon', FxFeaturedIcon],
  ['fx-icon', FxIcon],
  ['fx-icon-button', FxIconButton],
  ['fx-image', FxImage],
  ['fx-input', FxInput],
  ['fx-kbd', FxKbd],
  ['fx-link', FxLink],
  ['fx-number-flow', FxNumberFlow],
  ['fx-pagination', FxPagination],
  ['fx-progress', FxProgress],
  ['fx-rating', FxRating],
  ['fx-search-input', FxSearchInput],
  ['fx-spinner', FxSpinner],
  ['fx-surface', FxSurface],
  ['fx-time', FxTime],
  ['fx-toggle', FxToggle],
];

export const SECTION_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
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

/** Registers all 17 Tier 4 Section tags plus their 30 transitive dependencies. */
export const registerSections = (): void => {
  defineElements([...SECTION_TRANSITIVE_DEPS, ...SECTION_ELEMENTS]);
};

registerSections();

declare global {
  interface HTMLElementTagNameMap {
    'fx-accordion': FxAccordion;
    'fx-accordion-item': FxAccordionItem;
    'fx-avatar': FxAvatar;
    'fx-avatar-group': FxAvatarGroup;
    'fx-badge': FxBadge;
    'fx-badge-group': FxBadgeGroup;
    'fx-button': FxButton;
    'fx-card': FxCard;
    'fx-chip': FxChip;
    'fx-close-button': FxCloseButton;
    'fx-copy-button': FxCopyButton;
    'fx-dialog': FxDialog;
    'fx-divider': FxDivider;
    'fx-empty-state': FxEmptyState;
    'fx-featured-icon': FxFeaturedIcon;
    'fx-icon': FxIcon;
    'fx-icon-button': FxIconButton;
    'fx-image': FxImage;
    'fx-input': FxInput;
    'fx-kbd': FxKbd;
    'fx-link': FxLink;
    'fx-number-flow': FxNumberFlow;
    'fx-pagination': FxPagination;
    'fx-progress': FxProgress;
    'fx-rating': FxRating;
    'fx-search-input': FxSearchInput;
    'fx-spinner': FxSpinner;
    'fx-surface': FxSurface;
    'fx-time': FxTime;
    'fx-toggle': FxToggle;
    'fx-announcement-bar': FxAnnouncementBar;
    'fx-hero': FxHero;
    'fx-editorial-menu': FxEditorialMenu;
    'fx-footer': FxFooter;
    'fx-error-page': FxErrorPage;
    'fx-feature-grid': FxFeatureGrid;
    'fx-pricing-table': FxPricingTable;
    'fx-testimonial-grid': FxTestimonialGrid;
    'fx-logo-marquee': FxLogoMarquee;
    'fx-metrics-band': FxMetricsBand;
    'fx-cta-section': FxCtaSection;
    'fx-newsletter-box': FxNewsletterBox;
    'fx-faq-section': FxFaqSection;
    'fx-article-layout': FxArticleLayout;
    'fx-blog-grid': FxBlogGrid;
    'fx-gallery': FxGallery;
    'fx-kanban-board': FxKanbanBoard;
  }
}
