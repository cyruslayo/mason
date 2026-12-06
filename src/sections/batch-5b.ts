/**
 * Phase 5 Batch 5B — isolated registration barrel.
 *
 * Imports `../index` so every Tier 1–3 element and icon library is registered
 * before these sections compose them, then defines the eight Batch 5B
 * conversion & social-proof sections idempotently.
 */

import '../index';

import { FxFeatureGrid } from './fx-feature-grid';
import { FxPricingTable } from './fx-pricing-table';
import { FxTestimonialGrid } from './fx-testimonial-grid';
import { FxLogoMarquee } from './fx-logo-marquee';
import { FxMetricsBand } from './fx-metrics-band';
import { FxCtaSection } from './fx-cta-section';
import { FxNewsletterBox } from './fx-newsletter-box';
import { FxFaqSection } from './fx-faq-section';

export { FxFeatureGrid } from './fx-feature-grid';
export { FxPricingTable } from './fx-pricing-table';
export { FxTestimonialGrid } from './fx-testimonial-grid';
export { FxLogoMarquee } from './fx-logo-marquee';
export { FxMetricsBand } from './fx-metrics-band';
export { FxCtaSection } from './fx-cta-section';
export { FxNewsletterBox } from './fx-newsletter-box';
export { FxFaqSection } from './fx-faq-section';

export { FEATURE_GRID_MOTION, PRICING_MOTION, TESTIMONIAL_MOTION } from '../tokens/motion-5b';
export { MARQUEE_MOTION, METRICS_MOTION, CTA_MOTION } from '../tokens/motion-5b';
export { NEWSLETTER_MOTION, FAQ_MOTION } from '../tokens/motion-5b';

type ElementEntry = readonly [string, CustomElementConstructor];

const BATCH_5B_ELEMENTS: ReadonlyArray<ElementEntry> = [
  ['fx-feature-grid', FxFeatureGrid],
  ['fx-pricing-table', FxPricingTable],
  ['fx-testimonial-grid', FxTestimonialGrid],
  ['fx-logo-marquee', FxLogoMarquee],
  ['fx-metrics-band', FxMetricsBand],
  ['fx-cta-section', FxCtaSection],
  ['fx-newsletter-box', FxNewsletterBox],
  ['fx-faq-section', FxFaqSection],
];

/**
 * Idempotent so parallel batches and Vite HMR reloads never throw
 * "the name has already been used with this registry".
 */
export const registerBatch5B = (): void => {
  for (const [name, ctor] of BATCH_5B_ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch5B();
