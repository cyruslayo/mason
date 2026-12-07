import { gsap } from 'gsap';

import { DURATIONS, EASES, SPRINGS, prefersReducedMotion } from './motion';
import { SPRING_PHYSICS } from './physics';

/**
 * Batch 8A read-only motion derivations for `<fx-popover>`, `<fx-select>`,
 * and `<fx-confirm-dialog>`. Never mutates Tier 0 presets in `motion.ts`.
 */

export const POPOVER_MOTION = {
  offset: 6,
  scaleFrom: 0.96,
  enterSpring: SPRINGS.snappy,
  exitDuration: DURATIONS.fast,
  exitEase: EASES.outQuart,
  source: 'motion.ts · SPRINGS.snappy + DURATIONS.fast',
} as const;

export const popoverEnterVars = (): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: POPOVER_MOTION.enterSpring.duration,
        ease: POPOVER_MOTION.enterSpring.ease,
      };

export const popoverExitVars = (): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: POPOVER_MOTION.exitDuration,
        ease: POPOVER_MOTION.exitEase,
      };

export const SELECT_MOTION = {
  desktop: POPOVER_MOTION,
  sheetSpring: SPRING_PHYSICS.spatial,
  sheetEnterDuration: 0.36,
  sheetEnterEase: EASES.outQuart,
  sheetExitDuration: DURATIONS.fast,
  sheetExitEase: EASES.outQuart,
  mobileBreakpoint: 640,
  source: 'motion.ts · POPOVER_MOTION + SPRING_PHYSICS.spatial',
} as const;

export const selectDesktopEnterVars = (): { duration: number; ease: string } =>
  popoverEnterVars();

export const selectDesktopExitVars = (): { duration: number; ease: string } =>
  popoverExitVars();

export const selectSheetEnterVars = (): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: SELECT_MOTION.sheetEnterDuration,
        ease: SELECT_MOTION.sheetEnterEase,
      };

export const selectSheetExitVars = (): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: SELECT_MOTION.sheetExitDuration,
        ease: SELECT_MOTION.sheetExitEase,
      };

export const CONFIRM_DIALOG_MOTION = {
  scaleFrom: 0.95,
  enterSpring: SPRINGS.snappy,
  exitDuration: DURATIONS.fast,
  exitEase: EASES.outQuart,
  backdropBlur: 6,
  shakeDistance: 8,
  shakeSpring: SPRINGS.shake,
  source: 'motion.ts · SPRINGS.snappy + SPRINGS.shake',
} as const;

export const confirmEnterVars = (): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: CONFIRM_DIALOG_MOTION.enterSpring.duration,
        ease: CONFIRM_DIALOG_MOTION.enterSpring.ease,
      };

export const confirmExitVars = (): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: CONFIRM_DIALOG_MOTION.exitDuration,
        ease: CONFIRM_DIALOG_MOTION.exitEase,
      };

/**
 * Subtle damped horizontal shake for invalid/blocked confirm actions.
 * Collapses to an instant no-op under `prefers-reduced-motion`.
 */
export const shakeConfirmAction = (target: Element): void => {
  gsap.killTweensOf(target);
  if (prefersReducedMotion()) {
    gsap.set(target, { x: 0 });
    return;
  }
  const d = CONFIRM_DIALOG_MOTION.shakeDistance;
  gsap.fromTo(
    target,
    { x: 0 },
    {
      keyframes: [
        { x: d, duration: 0.05, ease: 'power2.out' },
        { x: -d * 0.75, duration: 0.06, ease: 'power2.inOut' },
        { x: d * 0.45, duration: 0.065, ease: 'power2.inOut' },
        { x: -d * 0.2, duration: 0.07, ease: 'power2.inOut' },
        { x: 0, duration: 0.08, ease: 'power2.out' },
      ],
      overwrite: 'auto',
      onComplete: () => gsap.set(target, { x: 0 }),
    },
  );
};
