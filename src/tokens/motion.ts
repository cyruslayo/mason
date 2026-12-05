/**
 * Tier 0 motion tokens.
 *
 * Physics values are lifted from the `.exode` references in
 * `references/sprint-1/` and expressed a second time as GSAP tween vars so
 * components never hard-code timing.
 */

export interface SpringPreset {
  /** Spring constant (k). */
  stiffness: number;
  /** Damping coefficient (c). */
  damping: number;
  /** Moving mass (m). */
  mass: number;
  /** GSAP duration derived from the settling time of k/c/m. */
  duration: number;
  /** GSAP ease that mimics the spring's overshoot. */
  ease: string;
  /** Where the numbers came from, for traceability. */
  source: string;
}

const settle = (
  stiffness: number,
  damping: number,
  mass: number,
): number => {
  const omega = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const seconds = 4 / (Math.max(0.0001, zeta) * omega);
  return Math.min(1.2, Math.max(0.08, Number(seconds.toFixed(3))));
};

const preset = (
  stiffness: number,
  damping: number,
  ease: string,
  source: string,
  mass = 1,
): SpringPreset => ({
  stiffness,
  damping,
  mass,
  duration: settle(stiffness, damping, mass),
  ease,
  source,
});

export const SPRINGS = {
  /** spring-button.exode — press and release compression. */
  snappy: preset(340, 22, 'elastic.out(1, 0.55)', 'spring-button.exode', 1),
  /** toggle.exode / day-night.exode / icon-sun-moon.exode — thumb travel. */
  tactile: preset(320, 26, 'elastic.out(1, 0.6)', 'toggle.exode', 1),
  /** javascript-magnetic-button.exode — scale spring, longer overshoot. */
  elastic: preset(300, 14, 'elastic.out(1, 0.42)', 'javascript-magnetic-button.exode', 1),
  /** spring-shake.exode — damped harmonic error shake. */
  shake: preset(450, 12, 'elastic.out(1, 0.28)', 'spring-shake.exode', 1),
  /** dd-spring.exode — menu reveal, shipped at stiffness 320 / damping 26. */
  drop: preset(320, 26, 'elastic.out(1, 0.62)', 'dd-spring.exode', 1),
  /** heat-fill.exode — slider thumb tracking, stiffness 320 / damping 26. */
  slide: preset(320, 26, 'elastic.out(1, 0.62)', 'heat-fill.exode', 1),
  /** Toast.exode — keyframe-derived spring for the 0.46s enter travel. */
  toast: preset(320, 26, 'elastic.out(1, 0.58)', 'Toast.exode', 1),
} as const;

export type SpringName = keyof typeof SPRINGS;

export const DURATIONS = {
  /** button.exode — press dip lands at 0.08s. */
  instant: 0.08,
  /** button.exode — hover-out settle. */
  fast: 0.2,
  /** button.exode — hover-in and press rebound. */
  normal: 0.34,
  /** tab-bar.exode — pointer-down scale (EaseOutCubic). */
  tabPress: 0.14,
  /** tab-bar.exode — pointer-up release (EaseOutBack). */
  tabRelease: 0.38,
  /** dd-spring.exode — menu reveal travel. */
  dropOpen: 0.46,
  /** dd-spring.exode — dismissal is deliberately faster than entry. */
  dropClose: 0.18,
  /** Toast.exode — enter lands at 0.56s (travel settles at 0.46s). */
  toastEnter: 0.56,
  /** Toast.exode — exit envelope finishes in 0.22s. */
  toastExit: 0.22,
} as const;

export type DurationName = keyof typeof DURATIONS;

export const EASES = {
  /** The overshoot bezier repeated across every exode reference. */
  spring: 'cubic-bezier(0.2, 0.9, 0.3, 1.35)',
  out: 'power3.out',
  outQuart: 'power4.out',
  inOut: 'power2.inOut',
} as const;

export type EaseName = keyof typeof EASES;

/** Repeatable constants shared by the atoms. */
export const MOTION = {
  /** button.exode — hover scale. */
  hoverScale: 1.03,
  /** button.exode — press scale at the bottom of the dip. */
  pressScale: 0.95,
  /** toggle.exode — knob stretches to 1.45x mid-travel. */
  toggleSquash: 1.45,
  /** javascript-magnetic-button.exode — pointer pull within the hit area. */
  magneticStrength: 0.35,
  /** spring-shake.exode — horizontal kick distance in px. */
  shakeDistance: 14,
  /** tab-bar.exode — pressed tab scale (pointer-down, EaseOutCubic). */
  tabPressScale: 1.06,
  /** tab-bar.exode — the widest tab compounds to 1.08 on press. */
  tabPressScaleWide: 1.08,
  /**
   * tab-bar.exode — indicator stretch in flight. Reference has no pill of its
   * own, so this is derived from travel velocity: the widest gap between tab
   * centres (100px reference) maps to a 1.16x horizontal stretch that decays as
   * the pill decelerates.
   */
  tabLensStretch: 1.16,
  /** dd-spring.exode — menu starts compressed then overshoots to 1. */
  dropScaleFrom: 0.94,
  /** dd-spring.exode — y travel of the reveal, in px. */
  dropTravel: 8,
  /** dd-spring.exode — staggered option entry. */
  dropStagger: 0.028,
  /** Toast.exode — y travel from 66 → 48 in the reference artboard (px). */
  toastTravel: 18,
  /** Toast.exode — enter starts at 0.92 scale and settles to 1. */
  toastScaleFrom: 0.92,
  /** Toast.exode — exit compresses to 0.95, faster than entry. */
  toastScaleExit: 0.95,
  /** heat-fill.exode — thumb squash while dragging. */
  sliderDragScale: 1.12,
  /** heat-fill.exode — resting thumb hover lift. */
  sliderHoverScale: 1.06,
} as const;

const reducedMotionQuery = (): MediaQueryList | null =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

/**
 * True when the user asked the OS to reduce motion. Motion helpers flatten or
 * skip animation rather than refusing to run state changes.
 */
export const prefersReducedMotion = (): boolean =>
  reducedMotionQuery()?.matches ?? false;

/**
 * Flatten a spring into GSAP vars. Under reduced motion the tween collapses to
 * a near-instant, non-overshooting step.
 */
export const springVars = (
  name: SpringName,
  overrides: { duration?: number; ease?: string } = {},
): { duration: number; ease: string } => {
  if (prefersReducedMotion()) {
    return { duration: DURATIONS.instant, ease: 'none' };
  }
  const spring = SPRINGS[name];
  return {
    duration: overrides.duration ?? spring.duration,
    ease: overrides.ease ?? spring.ease,
  };
};

/** Flat duration lookup that respects reduced motion. */
export const duration = (name: DurationName): number =>
  prefersReducedMotion() ? DURATIONS.instant : DURATIONS[name];
