/**
 * Tier 0 motion sidecar — Phase 5 Batch 5C (Editorial & Interactive Media).
 *
 * Every value here is a read-only, additive derivation from the codified
 * Motion DNA in `motion.ts` (`SPRINGS.snappy`, `SPRINGS.tactile`,
 * `SPATIAL_SPRING`, `CARD_MOTION`, `PAGINATION_MOTION`, `EASES`) and
 * `prefersReducedMotion()`. No Tier 0 preset is renamed or re-valued.
 */

import {
  CARD_MOTION,
  EASES,
  PAGINATION_MOTION,
  SPATIAL_SPRING,
  SPRINGS,
  prefersReducedMotion,
  type MotionVars,
} from './motion';

const flat = (seconds: number, ease: string): MotionVars =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

/* ------------------------------------------------------------------ *
 * <fx-blog-grid> — editorial index with chip filtering + pagination.
 * ------------------------------------------------------------------ */

export const BLOG_GRID_MOTION = {
  /** 340/22 — the filter chip selected pop. */
  chipSpring: SPRINGS.snappy,
  /** 340/22 — card hover lift shares the press spring. */
  cardSpring: SPRINGS.snappy,
  /** Cards enter from 10px below on a calm outQuart settle. */
  cardTravel: 10,
  cardDuration: 0.36,
  cardEase: EASES.outQuart,
  /** Per-card stagger across the grid (s). */
  cardStagger: 0.04,
  /** Hover micro-lift, inherited from the Tier 2 card grammar. */
  lift: CARD_MOTION.lift,
  source: 'motion.ts · SPRINGS.snappy + CARD_MOTION + EASES.outQuart',
} as const;

export interface BlogGridCardVars extends MotionVars {
  readonly stagger: number;
  readonly travel: number;
}

/** GSAP vars for the grid card entry (instant under reduced motion). */
export const blogGridCardVars = (): BlogGridCardVars =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none', stagger: 0, travel: 0 }
    : {
        duration: BLOG_GRID_MOTION.cardDuration,
        ease: BLOG_GRID_MOTION.cardEase,
        stagger: BLOG_GRID_MOTION.cardStagger,
        travel: BLOG_GRID_MOTION.cardTravel,
      };

/* ------------------------------------------------------------------ *
 * <fx-article-layout> — reading progress + auto-tracked TOC.
 * ------------------------------------------------------------------ */

export const ARTICLE_LAYOUT_MOTION = {
  /** 320/26 — the active TOC indicator glides on the tactile spring. */
  tocSpring: SPRINGS.tactile,
  tocDuration: SPRINGS.tactile.duration,
  tocEase: SPRINGS.tactile.ease,
  /** Reading-progress fill inherits the calm outQuart settle. */
  progressEase: EASES.outQuart,
  /** Scroll offset so a jumped heading clears the sticky progress bar (px). */
  scrollOffset: 92,
  /** Active-heading detection threshold from the top of the viewport (px). */
  activeThreshold: 148,
  source: 'motion.ts · SPRINGS.tactile + EASES.outQuart',
} as const;

/** GSAP vars for the TOC active-indicator glide. */
export const tocIndicatorVars = (): MotionVars =>
  flat(ARTICLE_LAYOUT_MOTION.tocDuration, ARTICLE_LAYOUT_MOTION.tocEase);

/* ------------------------------------------------------------------ *
 * <fx-gallery> — masonry / polaroid / carousel + lightbox.
 * ------------------------------------------------------------------ */

export const GALLERY_MOTION = {
  /** 340/22 — hover zoom / lift shares the button press spring. */
  hoverSpring: SPRINGS.snappy,
  hoverDuration: SPRINGS.snappy.duration,
  hoverEaseCss: EASES.spring,
  /** Masonry image zoom factor on hover. */
  zoom: 1.04,
  /** Caption reveal travel (px). */
  captionLift: 6,
  /** Polaroid straighten / lift travel (px). */
  polaroidLift: -6,
  /** Widest resting polaroid angle (deg). */
  polaroidMaxAngle: 3,
  /** 170/22 — the lightbox panel reveal. */
  lightboxSpring: SPATIAL_SPRING,
  lightboxDuration: SPATIAL_SPRING.duration,
  lightboxEase: SPATIAL_SPRING.ease,
  /** Carousel slide settle (ms, CSS scroll behaviour). */
  carouselSettle: 0.42,
  source: 'motion.ts · SPRINGS.snappy + SPATIAL_SPRING',
} as const;

/** GSAP vars for the gallery hover zoom / lift. */
export const galleryHoverVars = (): MotionVars =>
  flat(GALLERY_MOTION.hoverDuration, SPRINGS.snappy.ease);

/* ------------------------------------------------------------------ *
 * <fx-kanban-board> — pointer + keyboard drag and drop.
 * ------------------------------------------------------------------ */

export const KANBAN_MOTION = {
  /** 340/22 — the grabbed card lift. */
  grabSpring: SPRINGS.snappy,
  grabDuration: SPRINGS.snappy.duration,
  grabEase: SPRINGS.snappy.ease,
  /** Grabbed card lift (px) and scale. */
  grabLift: -3,
  grabScale: 1.02,
  /** Floating ghost scale while dragging. */
  ghostScale: 1.03,
  /** Column drop highlight crossfade (s). */
  dropFade: PAGINATION_MOTION.duration * 0.4,
  /** Post-drop card settle. */
  dropDuration: 0.28,
  dropEase: EASES.outQuart,
  /** Keyboard reorder nudge magnitude for the live announcement. */
  step: 1,
  source: 'motion.ts · SPRINGS.snappy + PAGINATION_MOTION + EASES.outQuart',
} as const;

/** GSAP vars for a grabbed card / post-drop settle. */
export const kanbanCardVars = (): MotionVars =>
  flat(KANBAN_MOTION.grabDuration, KANBAN_MOTION.grabEase);

/** GSAP vars for the post-drop settle. */
export const kanbanDropVars = (): MotionVars =>
  flat(KANBAN_MOTION.dropDuration, KANBAN_MOTION.dropEase);

/** Under reduced motion the polaroid rests flat with zero travel. */
export const galleryPolaroidAngle = (index: number): number => {
  if (prefersReducedMotion()) return 0;
  // Deterministic spread across -3..+3 degrees.
  const span = GALLERY_MOTION.polaroidMaxAngle * 2 + 1;
  return ((index * 47) % span) - GALLERY_MOTION.polaroidMaxAngle;
};
