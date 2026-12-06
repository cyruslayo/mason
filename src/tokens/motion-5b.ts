/**
 * Phase 5 Batch 5B — conversion & social-proof section motion.
 *
 * Every preset here is an additive, read-only derivation from the codified
 * Motion DNA in `motion.ts` (`SPRINGS.snappy`, `SPRINGS.tactile`,
 * `SPRINGS.shake`, `SPATIAL_SPRING`, `CARD_MOTION`, `EASES`). No Tier 0 value
 * is renamed or re-valued, and every helper collapses to a near-instant step
 * under `prefersReducedMotion()` so state still changes while travel is
 * removed.
 */

import {
  CARD_MOTION,
  DURATIONS,
  EASES,
  SPATIAL_SPRING,
  SPRINGS,
  prefersReducedMotion,
} from './motion';

export interface MotionVars {
  duration: number;
  ease: string;
}

const flat = (seconds: number, ease: string): MotionVars =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

const fromSpring = (preset: { duration: number; ease: string }): MotionVars =>
  flat(preset.duration, preset.ease);

/** `<fx-feature-grid>` — Precision Darkroom card lift + pointer sheen. */
export const FEATURE_GRID_MOTION = {
  /** Shared interactive micro-lift (CARD_MOTION.lift → -2 px). */
  lift: CARD_MOTION.lift,
  /** Radius of the pointer-tracked hairline highlight (px). */
  sheenRadius: CARD_MOTION.sheenRadius,
  /** Peak opacity of the highlight. */
  sheenOpacity: CARD_MOTION.sheenOpacity,
  /** Fade in / out of the highlight (button hover-out cadence). */
  sheenFade: CARD_MOTION.sheenFade,
  /** 340/22 — the press spring reused for the lift. */
  spring: SPRINGS.snappy,
  source: 'motion.ts · CARD_MOTION + SPRINGS.snappy',
} as const;

/** GSAP vars for the feature card lift. */
export const featureGridHoverVars = (): MotionVars => fromSpring(FEATURE_GRID_MOTION.spring);

/** `<fx-pricing-table>` — billing toggle + live price roll. */
export const PRICING_MOTION = {
  /** Live price roll — the button rebound cadence (0.34 s). */
  priceRoll: DURATIONS.normal,
  priceEase: EASES.outQuart,
  /** 320/26 — the toggle thumb spring (mirrored by `<fx-toggle>`). */
  toggleSpring: SPRINGS.tactile,
  /** Highlighted-tier hairline cross-fade. */
  badgeFade: DURATIONS.fast,
  source: 'motion.ts · SPRINGS.tactile + DURATIONS.normal',
} as const;

/** GSAP vars for a live tier price roll. */
export const pricingPriceVars = (): MotionVars =>
  flat(PRICING_MOTION.priceRoll, PRICING_MOTION.priceEase);

/** `<fx-testimonial-grid>` — calm reveal of quote cards. */
export const TESTIMONIAL_MOTION = {
  /** 170/22 spatial settle for the card reveal. */
  revealDuration: SPATIAL_SPRING.duration,
  revealEase: SPATIAL_SPRING.ease,
  /** Hairline border cross-fade. */
  borderFade: DURATIONS.fast,
  source: 'motion.ts · SPATIAL_SPRING',
} as const;

/** GSAP vars for the testimonial card reveal. */
export const testimonialRevealVars = (): MotionVars =>
  flat(TESTIMONIAL_MOTION.revealDuration, TESTIMONIAL_MOTION.revealEase);

/** `<fx-logo-marquee>` — seamless ticker. */
export const MARQUEE_MOTION = {
  /** Seconds per loop when `speed` is omitted. */
  defaultSpeed: 28,
  /** Minimum loop length so a sparse list never sprints. */
  minSpeed: 8,
  /** Hover / focus pause cross-fade (button hover-out cadence). */
  pauseFade: DURATIONS.fast,
  source: 'motion.ts · DURATIONS.fast',
} as const;

/** `<fx-metrics-band>` — scroll-triggered KPI count-up. */
export const METRICS_MOTION = {
  /** Count-up length for each value (s). */
  countDuration: 0.9,
  countEase: EASES.outQuart,
  /** Stagger between neighbouring metrics (s). */
  stagger: 0.06,
  source: 'motion.ts · EASES.outQuart',
} as const;

/** `<fx-cta-section>` — focused conversion reveal. */
export const CTA_MOTION = {
  /** 170/22 spatial settle. */
  revealDuration: SPATIAL_SPRING.duration,
  revealEase: SPATIAL_SPRING.ease,
  /** Panel lifts 8 px into place. */
  revealTravel: 8,
  source: 'motion.ts · SPATIAL_SPRING',
} as const;

/** GSAP vars for the CTA panel reveal. */
export const ctaRevealVars = (): MotionVars =>
  flat(CTA_MOTION.revealDuration, CTA_MOTION.revealEase);

/** `<fx-newsletter-box>` — tactile validation + confirmation. */
export const NEWSLETTER_MOTION = {
  /** 450/12 — the damped harmonic error shake. */
  shake: SPRINGS.shake,
  /** Success confirmation pop (340/22). */
  successSpring: SPRINGS.snappy,
  /** Error text / border cross-fade. */
  fieldFade: DURATIONS.fast,
  source: 'motion.ts · SPRINGS.shake + SPRINGS.snappy',
} as const;

/** GSAP vars for the success confirmation pop. */
export const newsletterSuccessVars = (): MotionVars =>
  fromSpring(NEWSLETTER_MOTION.successSpring);

/** `<fx-faq-section>` — live search filtering. */
export const FAQ_MOTION = {
  /** Filter item cross-fade (button hover-out cadence). */
  filterFade: DURATIONS.fast,
  filterEase: EASES.outQuart,
  source: 'motion.ts · DURATIONS.fast',
} as const;

/** GSAP vars for a filtered FAQ item fade. */
export const faqFilterVars = (): MotionVars =>
  flat(FAQ_MOTION.filterFade, FAQ_MOTION.filterEase);
