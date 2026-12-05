/**
 * Tier 2 Molecule motion tokens — Batch 3X (Groups & Identity Controls).
 *
 * Batch 3X ships no new `.exode` references, so every value here is an
 * additive, read-only derivation from the codified Motion DNA in `motion.ts`:
 * `SPRINGS.snappy` (340/22 button press), `SPRINGS.tactile` (320/26 thumb
 * travel), `EASES`, `DURATIONS` and `prefersReducedMotion()`.
 *
 * Each exported helper flattens to `{ duration, ease }` and collapses to a
 * near-instant, non-travelling step under reduced motion so state still
 * changes while the travel is removed.
 */

import {
  DURATIONS,
  EASES,
  MOTION,
  SPRINGS,
  prefersReducedMotion,
} from './motion';

const reducedVars = (seconds: number, ease: string): { duration: number; ease: string } =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

/** `<fx-button-group>` — attached action / segmented cluster. */
export const BUTTON_GROUP_MOTION = {
  /** Press dip, lifted from `button.exode` (MOTION.pressScale 0.95). */
  pressScale: MOTION.pressScale,
  /** Dip lands at 0.08 s (`DURATIONS.instant`). */
  pressDip: DURATIONS.instant,
  /** Rebound settles on the shared button press spring (340/22). */
  spring: SPRINGS.snappy,
  /** Active-fill highlight crossfade (button hover-out duration). */
  fillDuration: DURATIONS.fast,
  /** Peak accent fill that reads as "selected" without a solid block. */
  activeFill: 0.16,
  source: 'motion.ts · SPRINGS.snappy + button.exode dip',
} as const;

/** Hovered/focused item, raised above neighbours so the ring never clips. */
export const BUTTON_GROUP_RAISE_Z = 2;

/** `<fx-button-group>` rebound vars (self-rebounding press). */
export const buttonGroupPressVars = (): { duration: number; ease: string } => {
  const spring = SPRINGS.snappy;
  return reducedVars(spring.duration, spring.ease);
};

/** `<fx-badge-group>` — pill-inside-pill announcement. */
export const BADGE_GROUP_MOTION = {
  /** Trailing arrow horizontal nudge (+3 px). */
  arrowTravel: 3,
  /** Border brighten crossfade (button hover-out duration). */
  borderDuration: DURATIONS.fast,
  /** Shared press spring, used for the arrow nudge. */
  spring: SPRINGS.snappy,
  source: 'motion.ts · SPRINGS.snappy',
} as const;

/** `<fx-badge-group>` trailing-arrow nudge vars. */
export const badgeGroupNudgeVars = (): { duration: number; ease: string } => {
  const spring = SPRINGS.snappy;
  return reducedVars(spring.duration, spring.ease);
};

/** `<fx-avatar-group>` — overlapping stack with kinetic hover fan-out. */
export const AVATAR_GROUP_MOTION = {
  /** Vertical lift of the hovered avatar, in px. */
  lift: -3,
  /** Outward fan distance for neighbours, in px. */
  fan: 4,
  /** Elevated z-index for the hovered avatar. */
  raiseZ: 6,
  /** Shared press spring for both the lift and the fan. */
  spring: SPRINGS.snappy,
  source: 'motion.ts · SPRINGS.snappy',
} as const;

/** `<fx-avatar-group>` lift / fan vars (snap back at the same spring). */
export const avatarGroupMoveVars = (): { duration: number; ease: string } => {
  const spring = SPRINGS.snappy;
  return reducedVars(spring.duration, spring.ease);
};

/** `<fx-featured-icon>` — signature darkroom header icon container. */
export const FEATURED_ICON_MOTION = {
  /** Resting hover lift (MOTION.hoverScale 1.03). */
  hoverScale: MOTION.hoverScale,
  /** Thumb-travel spring feels right for a soft container lift (320/26). */
  spring: SPRINGS.tactile,
  /** Intensity of the accent glow at rest / hover. */
  glowRest: 0.28,
  glowHover: 0.42,
  glowDuration: DURATIONS.fast,
  source: 'motion.ts · SPRINGS.tactile + MOTION.hoverScale',
} as const;

/** `<fx-featured-icon>` container lift vars. */
export const featuredIconHoverVars = (): { duration: number; ease: string } => {
  const spring = SPRINGS.tactile;
  return reducedVars(spring.duration, spring.ease);
};

/** `<fx-social-button>` — OAuth / social login & link button. */
export const SOCIAL_BUTTON_MOTION = {
  /** Sprint 1 self-rebounding press dip (button.exode 0.95). */
  pressScale: MOTION.pressScale,
  /** Dip lands at 0.08 s (`DURATIONS.instant`). */
  pressDip: DURATIONS.instant,
  /** Rebound settles at 0.34 s — the button.exode press cadence. */
  pressDuration: DURATIONS.normal,
  /** Overshoot bezier repeated across every exode reference. */
  pressEase: EASES.spring,
  /** Shared press spring for the GSAP rebound. */
  spring: SPRINGS.snappy,
  source: 'motion.ts · SPRINGS.snappy + DURATIONS.normal (0.34 s)',
} as const;

/** `<fx-social-button>` self-rebounding press vars (0.34 s, dip 0.95). */
export const socialButtonPressVars = (): { duration: number; ease: string } =>
  reducedVars(SOCIAL_BUTTON_MOTION.pressDuration, SOCIAL_BUTTON_MOTION.spring.ease);
