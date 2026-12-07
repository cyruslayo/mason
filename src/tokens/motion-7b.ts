/**
 * Batch 7B read-only motion derivations (Touch Lists, Sheets & Gestures).
 *
 * Every constant and helper here derives from the codified Tier 0 presets in
 * `./motion` and `./physics` without mutating them. All GSAP vars and
 * spring options flatten cleanly under `prefersReducedMotion()`.
 */

import { DURATIONS, EASES, prefersReducedMotion, SPRINGS } from './motion';
import { SPRING_PHYSICS, type SpringValueOptions } from './physics';

const reducedVars = (
  seconds: number,
  ease: string,
): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : { duration: seconds, ease };

/** `<fx-drawer side="bottom" detents="...">` — multi-detent spatial snap. */
export const DRAWER_DETENT_MOTION = {
  spring: SPRING_PHYSICS.spatial,
  /** Flick velocity threshold: 0.45 px/ms = 450 px/s. */
  flickVelocity: 0.45,
  dragDismissRatio: 0.35,
  exitDuration: DURATIONS.toastExit,
  exitEase: 'power2.in',
  source: 'derived from SPRING_PHYSICS.spatial (170/22) + DURATIONS.toastExit',
} as const;

/** `<fx-swipe-row>` — horizontal swipe-to-reveal & full-swipe settle. */
export const SWIPE_ROW_MOTION = {
  spring: SPRING_PHYSICS.snappy,
  revealThreshold: 72,
  fullSwipeRatio: 0.58,
  settleDuration: SPRINGS.snappy.duration,
  source: 'derived from SPRING_PHYSICS.snappy (340/22)',
} as const;

/** `<fx-action-sheet>` — bottom sheet entry/exit on spatial spring. */
export const ACTION_SHEET_MOTION = {
  spring: SPRING_PHYSICS.spatial,
  enterDuration: 0.46,
  enterEase: EASES.outQuart,
  exitDuration: DURATIONS.toastExit,
  exitEase: 'power2.in',
  dragDismissRatio: 0.32,
  flickVelocity: 0.45,
  source: 'derived from SPRING_PHYSICS.spatial (170/22) + DURATIONS.toastExit',
} as const;

/** `<fx-pull-to-refresh>` — rubber-band overscroll damping & return spring. */
export const PULL_REFRESH_MOTION = {
  dampingFactor: 0.45,
  resistancePivot: 240,
  threshold: 64,
  restingRefreshHeight: 52,
  spring: SPRING_PHYSICS.spatial,
  source: 'derived from SPRING_PHYSICS.spatial (170/22)',
} as const;

/** `<fx-carousel>` — control button press feedback on snappy spring. */
export const CAROUSEL_MOTION = {
  spring: SPRINGS.snappy,
  pressScale: 0.94,
  controlDuration: DURATIONS.fast,
  ease: EASES.out,
  source: 'derived from SPRINGS.snappy (340/22)',
} as const;

/** Rubber-band pull distance for a raw downward pointer delta (px). */
export const computeRubberBandPull = (rawDelta: number): number => {
  if (rawDelta <= 0) return 0;
  const { dampingFactor, resistancePivot } = PULL_REFRESH_MOTION;
  return (rawDelta * dampingFactor) / (1 + rawDelta / resistancePivot);
};

/** GSAP vars for `<fx-action-sheet>` entry, flattened under reduced motion. */
export const actionSheetEnterVars = (): { duration: number; ease: string } =>
  reducedVars(ACTION_SHEET_MOTION.enterDuration, ACTION_SHEET_MOTION.enterEase);

/** GSAP vars for `<fx-action-sheet>` exit, flattened under reduced motion. */
export const actionSheetExitVars = (): { duration: number; ease: string } =>
  reducedVars(ACTION_SHEET_MOTION.exitDuration, ACTION_SHEET_MOTION.exitEase);

/** GSAP vars for `<fx-carousel>` control press, flattened under reduced motion. */
export const carouselControlVars = (): { duration: number; ease: string } =>
  reducedVars(CAROUSEL_MOTION.controlDuration, CAROUSEL_MOTION.ease);

/** SpringValue options for `<fx-drawer>` detent transitions. */
export const drawerDetentSpringOptions = (
  overrides: SpringValueOptions = {},
): SpringValueOptions => ({
  stiffness: DRAWER_DETENT_MOTION.spring.stiffness,
  damping: DRAWER_DETENT_MOTION.spring.damping,
  mass: DRAWER_DETENT_MOTION.spring.mass,
  restDelta: 0.5,
  restVelocity: 0.5,
  ...overrides,
});

/** SpringValue options for `<fx-swipe-row>` horizontal settle. */
export const swipeRowSpringOptions = (
  overrides: SpringValueOptions = {},
): SpringValueOptions => ({
  stiffness: SWIPE_ROW_MOTION.spring.stiffness,
  damping: SWIPE_ROW_MOTION.spring.damping,
  mass: SWIPE_ROW_MOTION.spring.mass,
  restDelta: 0.5,
  restVelocity: 0.5,
  ...overrides,
});

/** SpringValue options for `<fx-pull-to-refresh>` return spring. */
export const pullRefreshSpringOptions = (
  overrides: SpringValueOptions = {},
): SpringValueOptions => ({
  stiffness: PULL_REFRESH_MOTION.spring.stiffness,
  damping: PULL_REFRESH_MOTION.spring.damping,
  mass: PULL_REFRESH_MOTION.spring.mass,
  restDelta: 0.5,
  restVelocity: 0.5,
  ...overrides,
});
