/**
 * Tier 2 — Molecule Batch 3C motion tokens.
 *
 * No `.exode` files ship for this batch, so every value here is extrapolated
 * from the codified Motion DNA in `src/tokens/motion.ts`: the same spring
 * presets (`SPRINGS.snappy`, `SPRINGS.tactile`) and the same exit duration
 * (`DURATIONS.toastExit`) that already drive Sprint 1 / 2 / Batch 2 atoms.
 *
 * See `references/molecules-3c/MOTION-NOTES.md` for the derivation table.
 */

import { DURATIONS, SPRINGS, prefersReducedMotion, springVars } from './motion';

/** `<fx-card>` — hover micro-lift + pointer-tracked top hairline sheen. */
export const CARD_MOTION = {
  /** Micro-lift on hover, in px. Small enough to read as physical mass. */
  lift: -2,
  /** SPRINGS.snappy (stiffness 340 / damping 22) — the press spring. */
  spring: SPRINGS.snappy,
  /** Radius of the radial highlight that tracks the pointer, in px. */
  sheenRadius: 180,
  /** Peak opacity of the highlight. Deliberately subtle. */
  sheenOpacity: 0.55,
  /** Fade in / out of the highlight (button hover-out duration). */
  sheenFade: DURATIONS.fast,
  source: 'motion.ts · SPRINGS.snappy',
} as const;

/** `<fx-alert>` — dismiss collapses height + opacity before `fx-dismiss`. */
export const ALERT_MOTION = {
  /** Matches DURATIONS.toastExit so dismissal reads with the toast grammar. */
  exitDuration: DURATIONS.toastExit,
  exitEase: 'power2.in',
  source: 'motion.ts · DURATIONS.toastExit',
} as const;

export interface EqualizerBarMotion {
  /** Per-bar pulse length (s), inside the calm 0.6–0.9 band. */
  readonly duration: number;
  /** Stagger before the bar starts (s). */
  readonly delay: number;
  /** Normalised peak height for this bar (0–1). */
  readonly peak: number;
}

/** `<fx-media-pill>` — tactile compact ↔ expanded morph + 4-bar equalizer. */
export const MEDIA_PILL_MOTION = {
  /** SPRINGS.tactile (stiffness 320 / damping 26) — the thumb-travel spring. */
  spring: SPRINGS.tactile,
  barCount: 4,
  /** Calm 0.6s–0.9s staggered pulse while `playing`. */
  bars: [
    { duration: 0.9, delay: 0, peak: 1 },
    { duration: 0.72, delay: 0.08, peak: 0.78 },
    { duration: 0.84, delay: 0.16, peak: 0.92 },
    { duration: 0.6, delay: 0.24, peak: 0.7 },
  ] as readonly EqualizerBarMotion[],
  /** Static bar height as a fraction of the equalizer box, paused / reduced. */
  restHeight: 0.22,
  source: 'motion.ts · SPRINGS.tactile + calm equalizer',
} as const;

/** GSAP vars for the card lift, flattened under reduced motion. */
export const cardLiftVars = (): { duration: number; ease: string } =>
  springVars('snappy');

/** GSAP vars for the media-pill compact ↔ expanded morph. */
export const mediaPillMorphVars = (): { duration: number; ease: string } =>
  springVars('tactile');

/** Dismiss collapse duration; `0` under reduced motion so state changes instantly. */
export const alertExitSeconds = (): number =>
  prefersReducedMotion() ? 0 : ALERT_MOTION.exitDuration;
