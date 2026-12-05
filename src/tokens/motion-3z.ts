/**
 * Tier 2 molecule motion tokens — Batch 3Z (Rich Media & Utility Controls).
 *
 * No new `.exode` references ship for this batch, so every preset is
 * extrapolated from the codified Motion DNA in `motion.ts`: `SPRINGS.snappy`
 * (toolbar presses, rate pulses), `SPRINGS.tactile` (media toggle + pointer
 * tilt), `SPRINGS.drop` (context-menu reveal), `SPATIAL_SPRING` (card flip)
 * and `DURATIONS.dropClose` (menu dismissal). Everything flattens to an
 * instant, non-overshooting step under `prefersReducedMotion()`.
 */

import {
  DURATIONS,
  SPRINGS,
  SPATIAL_SPRING,
  prefersReducedMotion,
} from './motion';

export interface MotionVars {
  duration: number;
  ease: string;
}

const flat = (seconds: number, ease: string): MotionVars =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

const fromSpring = (
  preset: { duration: number; ease: string },
  seconds?: number,
  ease?: string,
): MotionVars => flat(seconds ?? preset.duration, ease ?? preset.ease);

/* Rich text editor — toolbar press feedback. */
export const RTE_MOTION = {
  press: SPRINGS.snappy,
  activeScale: 0.96,
  source: 'motion.ts · SPRINGS.snappy',
} as const;

export const rtePressVars = (): MotionVars => fromSpring(RTE_MOTION.press);

/* Video player — dock auto-hide + transport button feedback. */
export const VIDEO_MOTION = {
  play: SPRINGS.tactile,
  ratePulse: SPRINGS.snappy,
  controlsFade: DURATIONS.fast,
  idleDelay: 2500,
  source: 'motion.ts · SPRINGS.tactile + DURATIONS.fast',
} as const;

export const videoControlsVars = (visible: boolean): MotionVars =>
  flat(visible ? DURATIONS.fast : DURATIONS.normal, 'power2.out');

export const videoPlayVars = (): MotionVars => fromSpring(VIDEO_MOTION.play);

export const videoRateVars = (): MotionVars => fromSpring(VIDEO_MOTION.ratePulse);

/* QR code — quiet morph when the encoded matrix changes. */
export const QR_MOTION = {
  morph: SPRINGS.tactile,
  scaleFrom: 0.97,
  source: 'motion.ts · SPRINGS.tactile',
} as const;

export const qrMorphVars = (): MotionVars => fromSpring(QR_MOTION.morph);

/* Payment card — pointer tilt + 3D face flip. */
export const PAYMENT_CARD_MOTION = {
  tilt: SPRINGS.tactile,
  tiltMax: 8,
  lift: -2,
  flipDuration: 0.55,
  flipEase: SPATIAL_SPRING.ease,
  sheenOpacity: 0.5,
  sheenRadius: 170,
  source: 'motion.ts · SPRINGS.tactile + SPATIAL_SPRING',
} as const;

export const paymentTiltVars = (): MotionVars => fromSpring(PAYMENT_CARD_MOTION.tilt);

export const paymentLiftVars = (): MotionVars => fromSpring(SPRINGS.snappy);

export const paymentFlipVars = (): MotionVars =>
  flat(PAYMENT_CARD_MOTION.flipDuration, PAYMENT_CARD_MOTION.flipEase);

/* Context menu — cursor-anchored drop reveal. */
export const CONTEXT_MENU_MOTION = {
  spring: SPRINGS.drop,
  travel: 6,
  scaleFrom: 0.94,
  closeDuration: DURATIONS.dropClose,
  closeEase: 'power2.in',
  source: 'motion.ts · SPRINGS.drop + DURATIONS.dropClose',
} as const;

export const contextMenuOpenVars = (): MotionVars =>
  fromSpring(CONTEXT_MENU_MOTION.spring);

export const contextMenuCloseVars = (): MotionVars =>
  flat(CONTEXT_MENU_MOTION.closeDuration, CONTEXT_MENU_MOTION.closeEase);
