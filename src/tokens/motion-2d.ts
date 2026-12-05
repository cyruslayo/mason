/**
 * Batch 2D motion tokens.
 *
 * Calibrated from `references/atoms-2d/otp-cubes.exode` and
 * `references/atoms-2d/password-wave.exode`. Both references ship a widget
 * preset plus the same spring state-machine inputs (stiffness 320, damping 26,
 * ranges 40–900 / 4–80) and no baked animation layers, so the choreography
 * below is derived from that shared spring physics rather than guessed.
 *
 * See `references/atoms-2d/MOTION-NOTES.md` for the full extraction trace.
 */

import { prefersReducedMotion } from './motion';

export interface Spring2D {
  stiffness: number;
  damping: number;
  mass: number;
  /** Settling time (ζ·ω) in seconds. */
  duration: number;
  ease: string;
  source: string;
}

/** Same settling formula used by the Sprint 1 motion tokens. */
const settle = (stiffness: number, damping: number, mass = 1): number => {
  const omega = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const seconds = 4 / (Math.max(0.0001, zeta) * omega);
  return Math.min(1.2, Math.max(0.08, Number(seconds.toFixed(3))));
};

const spring = (
  stiffness: number,
  damping: number,
  ease: string,
  source: string,
  mass = 1,
): Spring2D => ({
  stiffness,
  damping,
  mass,
  duration: settle(stiffness, damping, mass),
  ease,
  source,
});

/** `otp-cubes.exode` — stiffness 320 / damping 26. */
export const OTP_SPRING: Spring2D = spring(
  320,
  26,
  'elastic.out(1, 0.6)',
  'otp-cubes.exode',
);

/** `password-wave.exode` — stiffness 320 / damping 26. */
export const PASSWORD_SPRING: Spring2D = spring(
  320,
  26,
  'elastic.out(1, 0.62)',
  'password-wave.exode',
);

/**
 * Digit pop-in. The cube spring is reused but the ease is tightened so a typed
 * character lands before the focus caret hops — 0.62 start scale reads as a
 * "pop" without the box ever appearing to grow from nothing.
 */
export const OTP_DIGIT_POP = {
  scaleFrom: 0.62,
  opacityFrom: 0,
  duration: OTP_SPRING.duration,
  ease: 'elastic.out(1, 0.5)',
  source: 'otp-cubes.exode',
} as const;

/** Focus highlight hop between cubes, derived from the same spring. */
export const OTP_FOCUS_HOP = {
  lift: -2,
  scale: 1.04,
  duration: OTP_SPRING.duration,
  ease: OTP_SPRING.ease,
  source: 'otp-cubes.exode',
} as const;

/** Cascade applied when a pasted string is distributed across the cubes. */
export const OTP_PASTE_STAGGER = 0.018;

/**
 * Password mask wave. Revealing/hiding sweeps a 0.42s light band across the
 * field while each masked position ripples 4px and de-blurs — the "fluid wave"
 * named by the reference.
 */
export const PASSWORD_MASK_WAVE = {
  sweepDuration: 0.42,
  sweepWidth: '42%',
  stagger: 0.016,
  travel: 4,
  blur: 2,
  source: 'password-wave.exode',
} as const;

/** Eye-icon micro-transition on reveal/hide. */
export const PASSWORD_EYE = {
  pressScale: 0.88,
  rotate: 10,
  duration: PASSWORD_SPRING.duration,
  ease: 'elastic.out(1, 0.5)',
  source: 'password-wave.exode',
} as const;

/** Field-level reveal timing (input fade + type swap). */
export const PASSWORD_REVEAL_DURATION = 0.24;

const reduced = (duration: number, ease: string): { duration: number; ease: string } =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration, ease };

/** GSAP vars for the OTP digit pop, flattened under reduced motion. */
export const otpDigitVars = (): { duration: number; ease: string } =>
  reduced(OTP_DIGIT_POP.duration, OTP_DIGIT_POP.ease);

/** GSAP vars for the OTP focus-highlight hop. */
export const otpFocusVars = (): { duration: number; ease: string } =>
  reduced(OTP_FOCUS_HOP.duration, OTP_FOCUS_HOP.ease);

/** GSAP vars for the password eye micro-transition. */
export const passwordEyeVars = (): { duration: number; ease: string } =>
  reduced(PASSWORD_EYE.duration, PASSWORD_EYE.ease);

/** GSAP vars for the password reveal fade. */
export const passwordRevealVars = (): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : { duration: PASSWORD_REVEAL_DURATION, ease: 'power3.out' };
