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

/* ------------------------------------------------------------------ *
 * Selection & feedback tokens (Batch 2B)
 *
 * Lifted from the keyframe tables in `references/atoms-2b/checkbox.exode`
 * and `references/atoms-2b/radio.exode`. Folded in from the temporary
 * `motion-2b.ts` sidecar during the post-merge integration pass.
 * ------------------------------------------------------------------ */

export interface CheckboxMotion {
  /** box_on starts compressed at 0.4 and overshoots to 1. */
  readonly popFromScale: number;
  /** Full check-on envelope duration (s). */
  readonly checkDuration: number;
  /** box_on fill pop lands at 0.32 (scale 0.4 → 1). */
  readonly boxPopDuration: number;
  /** Tick stroke waits 0.1s while the box fills, then draws. */
  readonly tickDrawDelay: number;
  /** Trim-end reaches 1 at 0.38, so the draw itself is 0.28s. */
  readonly tickDrawDuration: number;
  /** Check-off collapses back to 0.4 in 0.2s. */
  readonly uncheckDuration: number;
  readonly hoverOpacityRest: number;
  readonly hoverOpacityActive: number;
  readonly hoverInDuration: number;
  readonly hoverOutDuration: number;
  /** Reference box geometry (26px rule / 8px corner / 2px stroke). */
  readonly boxSize: number;
  readonly boxOnSize: number;
  readonly cornerRadius: number;
  readonly onCornerRadius: number;
  readonly tickStrokeWidth: number;
  readonly easing: {
    readonly overshoot: string;
    readonly outQuart: string;
    readonly outCubic: string;
    readonly inOutCubic: string;
  };
}

export const CHECKBOX_MOTION: CheckboxMotion = {
  popFromScale: 0.4,
  checkDuration: 0.38,
  boxPopDuration: 0.32,
  tickDrawDelay: 0.1,
  tickDrawDuration: 0.28,
  uncheckDuration: 0.2,
  hoverOpacityRest: 0.32,
  hoverOpacityActive: 0.6,
  hoverInDuration: 0.18,
  hoverOutDuration: 0.2,
  boxSize: 26,
  boxOnSize: 28,
  cornerRadius: 8,
  onCornerRadius: 9,
  tickStrokeWidth: 2.6,
  easing: {
    overshoot: 'cubic-bezier(0.2, 0.9, 0.3, 1.35)',
    outQuart: 'power4.out',
    outCubic: 'power3.out',
    inOutCubic: 'power2.inOut',
  },
};

export interface RadioMotion {
  /** One full pick (dot travel + ring pop) runs 0.42s. */
  readonly pickDuration: number;
  /** The dot overshoots the midpoint at 0.14s, then settles to 0.42s. */
  readonly overshootTime: number;
  /** ring_on scales from 0.6 with a spring overshoot over 0.4s. */
  readonly ringScaleFrom: number;
  readonly ringScaleDuration: number;
  /** ring_on fades in over 0.12s. */
  readonly ringFadeDuration: number;
  /** Dot & ring geometry from the reference artboard. */
  readonly dotSize: number;
  readonly dotRadius: number;
  readonly ringSize: number;
  readonly ringStroke: number;
  /**
   * Vertical stretch while travelling — the dot's height grows to 28px for a
   * one-step hop and 46px for a two-step hop (10px base), i.e. 2.8x / 4.6x.
   */
  readonly stretchAdjacent: number;
  readonly stretchSpan: number;
  readonly easing: {
    readonly overshoot: string;
    readonly outQuart: string;
    readonly inOutCubic: string;
  };
}

export const RADIO_MOTION: RadioMotion = {
  pickDuration: 0.42,
  overshootTime: 0.14,
  ringScaleFrom: 0.6,
  ringScaleDuration: 0.4,
  ringFadeDuration: 0.12,
  dotSize: 10,
  dotRadius: 5,
  ringSize: 22,
  ringStroke: 2,
  stretchAdjacent: 2.8,
  stretchSpan: 4.6,
  easing: {
    overshoot: 'cubic-bezier(0.2, 0.9, 0.3, 1.35)',
    outQuart: 'power4.out',
    inOutCubic: 'power2.inOut',
  },
};

/* ------------------------------------------------------------------ *
 * Progress & loader tokens (Batch 2C)
 *
 * Extracted from `references/atoms-2c/progress.exode` and
 * `references/atoms-2c/loader.exode`. Folded in from `motion-2c.ts`.
 * ------------------------------------------------------------------ */

/** `<fx-progress>` — leading-edge pulse + fill transition from progress.exode. */
export const PROGRESS_MOTION = {
  /** Reference track width in px. */
  trackWidth: 248,
  /** Fill geometry: `Math.max(10, value / 100 * 248)` → 10px floor. */
  minFillPx: 10,
  /** 10 / 248 — the smallest fill the reference ever draws. */
  minFillRatio: 10 / 248,

  /**
   * The reference ships no explicit width tween (the fill follows the bound
   * number), so the travelling fill inherits the pulse's easeOutQuart curve.
   * Duration is a designed default: long enough to read the motion, short
   * enough to feel responsive to rapid updates.
   */
  fillEase: 'power4.out',
  fillDuration: 0.45,

  /** Leading-edge pulse loop ("Pulse"): 1.4s, scale 1 → 2.6, opacity 0.5 → 0. */
  pulseDuration: 1.4,
  pulseExpand: 2.6,
  pulseOpacityFrom: 0.5,
  /** The pulse reaches full expansion at 1.1s and holds to 1.4s. */
  pulseExpandUntil: 1.1,
} as const;

/**
 * `<fx-spinner variant="dots">` — the three-dot "Hop" from loader.exode.
 *
 * The reference loops for 1.1s. Each dot runs an identical 0.704s hop and then
 * rests; dots are phase-shifted by 0.154s. Summed with the stagger, the last
 * dot lands just before the cycle restarts, producing the classic wave.
 */
export const LOADING_DOTS_MOTION = {
  /** Full loop length (s). */
  duration: 1.1,

  /** Delay between each dot's hop start (s) — dot1 0, dot2 0.154, dot3 0.308. */
  stagger: 0.154,

  /** Reference dot diameter (px). */
  dotSize: 12,

  /** Peak rise: transform.y 34 → 20 (px). */
  rise: 14,

  /** Apex: the dot stretches vertically and narrows horizontally. */
  apexStretchY: 14 / 12, // 1.1667
  apexSquashX: 11 / 12, // 0.9167

  /** Landing overshoot: y 34 → 35.4624 dips below the baseline. */
  landingDip: 35.46239186827273 - 34, // 1.4624px
  /** Landing squash: the dot flattens tall → wide. */
  landingStretchX: 13.949855824363647 / 12, // 1.1625
  landingSquashY: 10.050144175636353 / 12, // 0.8375

  /** Normalized phase boundaries within one dot's hop (s, from dot start). */
  riseUntil: 0.275,
  fallUntil: 0.55,
  dipUntil: 0.616,
  settleUntil: 0.704,
} as const;

/* ------------------------------------------------------------------ *
 * Advanced input tokens (Batch 2D)
 *
 * Calibrated from `references/atoms-2d/otp-cubes.exode` and
 * `references/atoms-2d/password-wave.exode`. Both references ship a widget
 * preset plus the same spring state-machine inputs (stiffness 320, damping 26,
 * ranges 40–900 / 4–80) and no baked animation layers, so the choreography
 * below is derived from that shared spring physics. Folded in from
 * `motion-2d.ts`.
 * ------------------------------------------------------------------ */

/** `otp-cubes.exode` — stiffness 320 / damping 26. */
export const OTP_SPRING: SpringPreset = preset(
  320,
  26,
  'elastic.out(1, 0.6)',
  'otp-cubes.exode',
);

/** `password-wave.exode` — stiffness 320 / damping 26. */
export const PASSWORD_SPRING: SpringPreset = preset(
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

const reduced = (seconds: number, ease: string): { duration: number; ease: string } =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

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
