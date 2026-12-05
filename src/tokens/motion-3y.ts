/**
 * Tier 2 Molecule motion tokens — Phase 3 Batch 3Y (Pickers & Multi-Select).
 *
 * Batch 3Y ships **no `.exode` references**, so every preset here is an
 * additive, read-only derivation from the codified Motion DNA in `motion.ts`:
 * `SPRINGS.drop`, `SPRINGS.tactile`, `SPRINGS.elastic`, `SPATIAL_SPRING`,
 * `DURATIONS.dropClose`, `DURATIONS.fast` and `prefersReducedMotion()`.
 * Nothing in `motion.ts` is renamed or re-valued.
 */

import {
  DURATIONS,
  MOTION,
  SPATIAL_SPRING,
  SPRINGS,
  prefersReducedMotion,
} from './motion';

/* ------------------------------------------------------------------ *
 * `<fx-multi-select>` — searchable multi-select popover
 *
 * The popover shares the dropdown grammar: `SPRINGS.drop` (320/26) reveal
 * with the `dd-spring.exode` travel/scale, and the deliberately faster
 * `dropClose` dismiss. Chips summarise the committed selection above the
 * trigger, so the only new number is the chip pop stagger.
 * ------------------------------------------------------------------ */

export const MULTI_SELECT_MOTION = {
  /** 320/26 — the `SPRINGS.drop` menu spring. */
  openSpring: SPRINGS.drop,
  /** Menu starts compressed at 0.94 then overshoots to 1. */
  scaleFrom: MOTION.dropScaleFrom,
  /** y travel of the reveal (px). */
  travel: MOTION.dropTravel,
  /** Per-option entry stagger (s). */
  stagger: MOTION.dropStagger,
  /** Dismissal is faster than entry (`dd-spring.exode`). */
  closeDuration: DURATIONS.dropClose,
  closeEase: 'power2.in',
  /** `+N` badge / chip pop, borrowed from the button press spring. */
  chipSpring: SPRINGS.snappy,
  source: 'derived from SPRINGS.drop + DURATIONS.dropClose',
} as const;

/* ------------------------------------------------------------------ *
 * `<fx-radio-card-group>` / `<fx-radio-card>`
 *
 * Plan / tier selector cards. Accent border + hairline glow cross-fade on
 * `DURATIONS.fast`; the indicator dot pops on `SPRINGS.elastic` (300/14) —
 * the loosest control spring, which is what makes a tiny dot read as a
 * decisive "pick" without a long tail. Press feedback is a shallow 0.99.
 * ------------------------------------------------------------------ */

export const RADIO_CARD_MOTION = {
  /** 300/14 — the magnetic-button spring, reused for the indicator dot. */
  indicatorSpring: SPRINGS.elastic,
  /** Dot rests at 0.2 scale while unselected. */
  dotFromScale: 0.2,
  /** Border/glow colour cross-fade. */
  borderDuration: DURATIONS.fast,
  /** Shallow press dip — cards are large, so 0.99 not the 0.95 button dip. */
  pressScale: 0.99,
  /** Press-in is instant; release rebounds on the snappy spring. */
  pressDuration: DURATIONS.instant,
  releaseSpring: SPRINGS.snappy,
  source: 'derived from SPRINGS.elastic + SPRINGS.snappy',
} as const;

/* ------------------------------------------------------------------ *
 * `<fx-color-picker>` — precision colour / gradient picker
 * ------------------------------------------------------------------ */

export const COLOR_PICKER_MOTION = {
  /** 320/26 — dragging the reticle tracks like the slider thumb. */
  trackSpring: SPRINGS.tactile,
  /** Reticle / bar thumb pop when a discrete jump lands (preset, keyboard). */
  jumpSpring: SPRINGS.snappy,
  /** Live drag has no tween — the pointer owns the position. */
  dragDuration: 0,
  /** Reticle squash while dragging (heat-fill thumb grammar). */
  dragScale: MOTION.sliderDragScale,
  source: 'derived from SPRINGS.tactile + MOTION.sliderDragScale',
} as const;

/* ------------------------------------------------------------------ *
 * `<fx-calendar>` — month grid
 *
 * Month navigation glides directionally: the incoming grid starts offset by
 * ±18 px on the horizontal axis and settles on `SPRINGS.tactile` (320/26).
 * Range bridges are CSS-only (no tween) so hover previews stay frame-tight.
 * ------------------------------------------------------------------ */

export const CALENDAR_MOTION = {
  /** 320/26 — the tactile control spring. */
  glideSpring: SPRINGS.tactile,
  /** Directional offset of the incoming month grid (px). */
  glideDistance: 18,
  /** A re-render fades the old grid just enough to hide the swap. */
  glideOpacityFrom: 0,
  source: 'derived from SPRINGS.tactile',
} as const;

/* ------------------------------------------------------------------ *
 * `<fx-date-picker>` — popover date / range picker
 *
 * Panel reveal uses the large-surface `SPATIAL_SPRING` (170/22, 0.46 s) so
 * the whole picker reads as one calm sheet rather than a twitchy menu, and
 * dismisses on `DURATIONS.dropClose` (0.18 s) — the same fast-exit cadence
 * as every other overlay in the library.
 * ------------------------------------------------------------------ */

export const DATE_PICKER_MOTION = {
  /** 170/22 — `SPATIAL_SPRING`. */
  revealSpring: SPATIAL_SPRING,
  /** Panel lifts from 8 px below its anchor while expanding. */
  revealTravel: MOTION.dropTravel,
  /** Scale starts at 0.98 — a whisper of growth, not a pop. */
  scaleFrom: 0.98,
  /** Exit is faster than entry. */
  exitDuration: DURATIONS.dropClose,
  exitEase: 'power2.in',
  source: 'derived from SPATIAL_SPRING + DURATIONS.dropClose',
} as const;

/* ------------------------------------------------------------------ *
 * Reduced-motion-aware tween helpers
 * ------------------------------------------------------------------ */

const reduced = (
  seconds: number,
  ease: string,
): { duration: number; ease: string } =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

/** GSAP vars for the multi-select popover reveal. */
export const multiSelectRevealVars = (): { duration: number; ease: string } =>
  reduced(MULTI_SELECT_MOTION.openSpring.duration, MULTI_SELECT_MOTION.openSpring.ease);

/** GSAP vars for the multi-select popover dismissal. */
export const multiSelectExitVars = (): { duration: number; ease: string } =>
  reduced(MULTI_SELECT_MOTION.closeDuration, MULTI_SELECT_MOTION.closeEase);

/** GSAP vars for the radio-card indicator dot pop. */
export const radioCardIndicatorVars = (): { duration: number; ease: string } =>
  reduced(
    RADIO_CARD_MOTION.indicatorSpring.duration,
    RADIO_CARD_MOTION.indicatorSpring.ease,
  );

/** GSAP vars for the radio-card press rebound. */
export const radioCardReleaseVars = (): { duration: number; ease: string } =>
  reduced(
    RADIO_CARD_MOTION.releaseSpring.duration,
    RADIO_CARD_MOTION.releaseSpring.ease,
  );

/** GSAP vars for a discrete colour reticle / bar jump. */
export const colorPickerJumpVars = (): { duration: number; ease: string } =>
  reduced(
    COLOR_PICKER_MOTION.jumpSpring.duration,
    COLOR_PICKER_MOTION.jumpSpring.ease,
  );

/** GSAP vars for a directional calendar month glide. */
export const calendarGlideVars = (): { duration: number; ease: string } =>
  reduced(
    CALENDAR_MOTION.glideSpring.duration,
    CALENDAR_MOTION.glideSpring.ease,
  );

/** GSAP vars for the date-picker panel reveal. */
export const datePickerRevealVars = (): { duration: number; ease: string } =>
  reduced(
    DATE_PICKER_MOTION.revealSpring.duration,
    DATE_PICKER_MOTION.revealSpring.ease,
  );

/** GSAP vars for the date-picker panel dismissal. */
export const datePickerExitVars = (): { duration: number; ease: string } =>
  reduced(DATE_PICKER_MOTION.exitDuration, DATE_PICKER_MOTION.exitEase);
