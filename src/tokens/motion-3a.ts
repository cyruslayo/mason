/**
 * Batch 3A motion sidecar.
 *
 * Only values that are newly extracted (or extrapolated) from the
 * `references/molecules-3a/` artboards live here. Combobox, tag-input and
 * search-input reuse the Tier 0 springs/durations already in `motion.ts`:
 *
 * - `<fx-combobox>`  → `SPRINGS.drop`, `DURATIONS.dropOpen/dropClose`,
 *                      `MOTION.dropTravel/dropStagger`
 * - `<fx-tag-input>` → `SPRINGS.snappy`, `SPRINGS.shake` (via `shakeElement`)
 * - `<fx-search-input>` → `SPRINGS.snappy`
 *
 * See `references/molecules-3a/MOTION-NOTES.md` for the full traceability
 * write-up.
 */

import { EASES, prefersReducedMotion } from './motion';

export interface RatingMotion {
  /** Full star-on envelope (s): `anim_star_n_on`. */
  readonly starOnDuration: number;
  /** Opacity reaches 1 by this point (s) — `k_5` at 0.08. */
  readonly starOpacityInDuration: number;
  /** Scale starts compressed at 0.2 (`k_7`). */
  readonly scaleFrom: number;
  /** Scale settles to 1 at 0.4s (`k_8`). */
  readonly scaleTo: number;
  /** Scale keyframes use the reference overshoot bezier. */
  readonly onScaleEase: string;
  /** Opacity keyframes use easeOutQuart. */
  readonly opacityInEase: string;
  /** Rotation starts at -50° (`k_13`). */
  readonly rotationFrom: number;
  /** Rotation settles to 0° at 0.4s (`k_14`). */
  readonly rotationTo: number;
  /** Rotation keyframes use easeOutQuart. */
  readonly rotationEase: string;
  /** Full star-off envelope (s): `anim_star_n_off`. */
  readonly starOffDuration: number;
  /** Unlit stars tuck away to 0.5 scale (`k_20`). */
  readonly offScaleTo: number;
  /** Off keyframes use easeInOutCubic. */
  readonly offEase: string;
  /** Hover-preview cascade step between neighbouring stars (s). */
  readonly hoverStagger: number;
  /** Subtle scale lift on the hovered star's preview. */
  readonly hoverScale: number;
  /** Source artboard. */
  readonly source: string;
}

export const RATING_MOTION: RatingMotion = {
  starOnDuration: 0.4,
  starOpacityInDuration: 0.08,
  scaleFrom: 0.2,
  scaleTo: 1,
  onScaleEase: EASES.spring,
  opacityInEase: EASES.outQuart,
  rotationFrom: -50,
  rotationTo: 0,
  rotationEase: EASES.outQuart,
  starOffDuration: 0.16,
  offScaleTo: 0.5,
  offEase: EASES.inOut,
  hoverStagger: 0.02,
  hoverScale: 1.16,
  source: 'rating.exode',
};

type TweenVars = { duration: number; ease: string };

const flatten = (duration: number, ease: string): TweenVars =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration, ease };

/** GSAP vars for the star-on opacity beat (0 → 1 by 0.08s). */
export const ratingOnOpacityVars = (): TweenVars =>
  flatten(RATING_MOTION.starOpacityInDuration, RATING_MOTION.opacityInEase);

/** GSAP vars for the star-on scale pop (0.2 → 1 over 0.4s). */
export const ratingOnScaleVars = (): TweenVars =>
  flatten(RATING_MOTION.starOnDuration, RATING_MOTION.onScaleEase);

/** GSAP vars for the star-on rotation sweep (-50° → 0° over 0.4s). */
export const ratingOnRotationVars = (): TweenVars =>
  flatten(RATING_MOTION.starOnDuration, RATING_MOTION.rotationEase);

/** GSAP vars for the star-off tuck (1 → 0.5 over 0.16s). */
export const ratingOffVars = (): TweenVars =>
  flatten(RATING_MOTION.starOffDuration, RATING_MOTION.offEase);
