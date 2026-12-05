/**
 * Tier 2 motion tokens — Molecule Batch 3B (navigation & overlays).
 *
 * Extracted from the `.exode` references in `references/molecules-3b/`.
 * Motion notes live in `references/molecules-3b/MOTION-NOTES.md`.
 *
 * Nothing here mutates the Tier 0 tokens; every constant is a read-only
 * derivation so the molecules can encode their own choreography without
 * touching `motion.ts`.
 */

import {
  DURATIONS,
  EASES,
  MOTION,
  SPRINGS,
  prefersReducedMotion,
} from './motion';

export interface SpatialSpring {
  /** Spring constant (k) — `accordion.exode` ships 170. */
  readonly stiffness: number;
  /** Damping coefficient (c) — `accordion.exode` ships 22. */
  readonly damping: number;
  /** Moving mass — reference default 1. */
  readonly mass: number;
  /** Calm layout settle used for expand / dialog / drawer entry (s). */
  readonly duration: number;
  /** GSAP-safe ease matching the reference's easeOutQuart settle. */
  readonly ease: string;
  /** Softer spring feel for spring-backs (drag release). */
  readonly springEase: string;
  /** Crisp collapse — the accordion closes faster than it opens (s). */
  readonly collapseDuration: number;
  readonly collapseEase: string;
  readonly source: string;
}

/**
 * Calm spatial spring shared by `<fx-accordion>`, `<fx-dialog>` and
 * `<fx-drawer>`. `accordion.exode` exposes stiffness 170 / damping 22; the
 * reference ships no baked animation layer, so the ~0.46s settle is derived
 * from the reference's relaxed layout feel and rounded to the neighbourhood
 * the rest of the system uses.
 */
export const SPATIAL_SPRING: SpatialSpring = {
  stiffness: 170,
  damping: 22,
  mass: 1,
  duration: 0.46,
  ease: EASES.outQuart,
  springEase: 'elastic.out(1, 0.72)',
  collapseDuration: 0.24,
  collapseEase: 'power2.inOut',
  source: 'references/molecules-3b/accordion.exode',
};

export interface PaginationMotion {
  /** Whole move envelope (s) — `pagination.exode` runs 0.44s. */
  readonly duration: number;
  /** Mid-flight overshoot keyframe (s) — reference pins it at 0.16s. */
  readonly overshootTime: number;
  /** Resting active-pill width (px). */
  readonly baseWidth: number;
  /** Dot pitch (px) — reference dots sit at 44, 68, 92, 116. */
  readonly step: number;
  readonly pillHeight: number;
  readonly pillRadius: number;
  /** Reference overshoot bezier, kept for CSS consumers. */
  readonly travelEaseCss: string;
  /** GSAP-safe approximation of the overshoot bezier. */
  readonly travelEase: string;
  /** easeOutQuart settle used on the second half of the move. */
  readonly settleEase: string;
  readonly source: string;
}

/**
 * `<fx-pagination variant="dots">` — the active pill dash-stretch.
 *
 * Reference tracks (0→1, 0→2, 0→3) all run 0.44s: at t=0.16 the pill width is
 * `20 + 24 * distance` and its centre sits at the travel midpoint; at t=0.44
 * it snaps back to 20px centred on the destination dot.
 */
export const PAGINATION_MOTION: PaginationMotion = {
  duration: 0.44,
  overshootTime: 0.16,
  baseWidth: 20,
  step: 24,
  pillHeight: 8,
  pillRadius: 4,
  travelEaseCss: EASES.spring,
  travelEase: 'back.out(1.35)',
  settleEase: EASES.outQuart,
  source: 'references/molecules-3b/pagination.exode',
};

/** Mid-flight width for a move spanning `distance` dots: `20 + 24 * distance`. */
export const paginationMidWidth = (distance: number): number =>
  PAGINATION_MOTION.baseWidth + PAGINATION_MOTION.step * Math.max(0, distance);

/**
 * `<fx-menu>` — extrapolated from `SPRINGS.drop` (320/26), matching the
 * `dd-accordion.exode` / `dd-spring.exode` parity used by the dropdown.
 */
export const MENU_MOTION = {
  spring: SPRINGS.drop,
  travel: MOTION.dropTravel,
  scaleFrom: MOTION.dropScaleFrom,
  stagger: MOTION.dropStagger,
  closeDuration: DURATIONS.dropClose,
  closeEase: 'power2.in',
  source: 'references/molecules-3b/dd-accordion.exode',
} as const;

/**
 * `<fx-dialog>` — enters on the shared spatial spring, exits fast (0.20s)
 * following the system's toastExit 0.22s cadence.
 */
export const DIALOG_MOTION = {
  scaleFrom: 0.96,
  yFrom: 10,
  enterDuration: SPATIAL_SPRING.duration,
  enterEase: SPATIAL_SPRING.ease,
  exitDuration: 0.2,
  exitEase: 'power2.in',
  /** Backdrop blur target (px). */
  backdropBlur: 6,
  source: 'derived from SPATIAL_SPRING + DURATIONS.toastExit',
} as const;

/**
 * `<fx-drawer>` — slides in on the spatial spring, exits in 0.22s
 * (`DURATIONS.toastExit`). Bottom sheets add pointer drag-to-dismiss.
 */
export const DRAWER_MOTION = {
  enterDuration: SPATIAL_SPRING.duration,
  enterEase: SPATIAL_SPRING.ease,
  exitDuration: DURATIONS.toastExit,
  exitEase: 'power2.in',
  /** Dismiss once dragged past 35% of the sheet height. */
  dragDismissRatio: 0.35,
  /** Or on a fast downward flick (px per ms). */
  flickVelocity: 0.6,
  source: 'derived from SPATIAL_SPRING + DURATIONS.toastExit',
} as const;

/** GSAP vars for a spatial expand / dialog / drawer entry. */
export const spatialVars = (
  overrides: { duration?: number; ease?: string } = {},
): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: overrides.duration ?? SPATIAL_SPRING.duration,
        ease: overrides.ease ?? SPATIAL_SPRING.ease,
      };

/** GSAP vars for a fast overlay exit. */
export const overlayExitVars = (
  duration: number = DIALOG_MOTION.exitDuration,
): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : { duration, ease: DIALOG_MOTION.exitEase };
