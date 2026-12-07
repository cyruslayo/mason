/**
 * Isolated motion sidecar for Batch 7A (App Shell & Thumb Navigation).
 *
 * Read-only derivations from Tier 0 presets (`./motion` and `./physics`).
 * Never mutates shared Tier 0 objects.
 */

import { DURATIONS, EASES, SPRINGS, prefersReducedMotion } from './motion';
import { SPRING_PHYSICS } from './physics';

export const BOTTOM_NAV_MOTION = {
  /** Active indicator pill glide on SPRING_PHYSICS.tactile (320 / 26). */
  indicatorPhysics: SPRING_PHYSICS.tactile,
  /** Icon press pop on SPRINGS.snappy. */
  iconPressSpring: SPRINGS.snappy,
  iconPressScale: 0.92,
  iconPopScale: 1.06,
  /** Auto-hide slide on DURATIONS.normal / EASES.outQuart. */
  autoHideDuration: DURATIONS.normal,
  autoHideEase: EASES.outQuart,
  autoHideCssEase: 'cubic-bezier(0.22, 1, 0.36, 1)',
  scrollThreshold: 12,
  source: 'motion.ts + physics.ts · Batch 7A',
} as const;

export const FAB_MOTION = {
  /** Press/lift on SPRINGS.snappy. */
  pressSpring: SPRINGS.snappy,
  hoverLift: -2,
  pressScale: 0.94,
  /** Speed-dial item stagger (35ms), 10px upward reveal, 0.94 -> 1 scale. */
  speedDialStagger: 0.035,
  speedDialTravel: 10,
  speedDialScaleFrom: 0.94,
  speedDialScaleTo: 1,
  speedDialOpenDuration: SPRINGS.snappy.duration,
  speedDialCloseDuration: DURATIONS.fast,
  /** Icon rotation on expand. */
  iconRotateDeg: 45,
  source: 'motion.ts · SPRINGS.snappy · Batch 7A',
} as const;

export const APP_SHELL_MOTION = {
  /** Desktop sidebar collapse width transition. */
  sidebarDuration: DURATIONS.normal,
  sidebarEase: EASES.outQuart,
  sidebarCssEase: 'cubic-bezier(0.22, 1, 0.36, 1)',
  /** Mobile slide-over drawer reveal on SPRING_PHYSICS.spatial (170 / 22). */
  mobileDrawerPhysics: SPRING_PHYSICS.spatial,
  mobileDrawerDuration: 0.46,
  mobileDrawerExitDuration: DURATIONS.fast,
  scrimOpacity: 0.48,
  source: 'motion.ts + physics.ts · SPRING_PHYSICS.spatial · Batch 7A',
} as const;

const reducedVars = (seconds: number, ease: string): { duration: number; ease: string } =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

/** GSAP vars for `<fx-bottom-nav>` auto-hide slide, flattened under reduced motion. */
export const bottomNavAutoHideVars = (): { duration: number; ease: string } =>
  reducedVars(BOTTOM_NAV_MOTION.autoHideDuration, BOTTOM_NAV_MOTION.autoHideEase);

/** GSAP vars for `<fx-bottom-nav>` icon press pop, flattened under reduced motion. */
export const bottomNavIconPopVars = (): { duration: number; ease: string } =>
  reducedVars(BOTTOM_NAV_MOTION.iconPressSpring.duration, BOTTOM_NAV_MOTION.iconPressSpring.ease);

/** GSAP vars for `<fx-fab>` press/lift, flattened under reduced motion. */
export const fabPressVars = (): { duration: number; ease: string } =>
  reducedVars(FAB_MOTION.pressSpring.duration, FAB_MOTION.pressSpring.ease);

/** GSAP vars for `<fx-fab>` speed-dial item stagger reveal, flattened under reduced motion. */
export const fabSpeedDialItemVars = (
  index: number,
): { duration: number; delay: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, delay: 0, ease: 'none' }
    : {
        duration: FAB_MOTION.speedDialOpenDuration,
        delay: Math.max(0, index) * FAB_MOTION.speedDialStagger,
        ease: EASES.outQuart,
      };

/** GSAP vars for `<fx-app-shell>` desktop sidebar collapse, flattened under reduced motion. */
export const appShellSidebarVars = (): { duration: number; ease: string } =>
  reducedVars(APP_SHELL_MOTION.sidebarDuration, APP_SHELL_MOTION.sidebarEase);

/** GSAP vars for `<fx-app-shell>` mobile drawer reveal/exit, flattened under reduced motion. */
export const appShellDrawerVars = (open: boolean): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: open
          ? APP_SHELL_MOTION.mobileDrawerDuration
          : APP_SHELL_MOTION.mobileDrawerExitDuration,
        ease: open ? EASES.outQuart : 'power2.in',
      };
