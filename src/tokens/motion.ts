/**
 * Tier 0 motion tokens.
 *
 * Physics values are lifted from the `.exode` references in
 * `references/sprint-1/` and expressed a second time as GSAP tween vars so
 * components never hard-code timing.
 */

import { gsap } from 'gsap';

import type { SpringValueOptions } from './physics';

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

/* ------------------------------------------------------------------ *
 * Tier 2 Molecule tokens — Batch 3A (Forms & Input Controls)
 *
 * Folded in from the temporary `motion-3a.ts` sidecar during the Tier 2
 * post-merge integration pass. Only `RATING_MOTION` is newly extracted
 * (`references/molecules-3a/rating.exode`); combobox, tag-input, search-input
 * and form-field reuse the Tier 0 springs above.
 * ------------------------------------------------------------------ */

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

/** GSAP vars for the star-on opacity beat (0 → 1 by 0.08s). */
export const ratingOnOpacityVars = (): { duration: number; ease: string } =>
  reduced(RATING_MOTION.starOpacityInDuration, RATING_MOTION.opacityInEase);

/** GSAP vars for the star-on scale pop (0.2 → 1 over 0.4s). */
export const ratingOnScaleVars = (): { duration: number; ease: string } =>
  reduced(RATING_MOTION.starOnDuration, RATING_MOTION.onScaleEase);

/** GSAP vars for the star-on rotation sweep (-50° → 0° over 0.4s). */
export const ratingOnRotationVars = (): { duration: number; ease: string } =>
  reduced(RATING_MOTION.starOnDuration, RATING_MOTION.rotationEase);

/** GSAP vars for the star-off tuck (1 → 0.5 over 0.16s). */
export const ratingOffVars = (): { duration: number; ease: string } =>
  reduced(RATING_MOTION.starOffDuration, RATING_MOTION.offEase);

/* ------------------------------------------------------------------ *
 * Tier 2 Molecule tokens — Batch 3B (Navigation & Overlays)
 *
 * Folded in from the temporary `motion-3b.ts` sidecar. Spatial spring is
 * read from `accordion.exode`; pagination from `pagination.exode`; menu
 * extrapolated from `SPRINGS.drop`.
 * ------------------------------------------------------------------ */

export interface SpatialSpring {
  /** Spring constant (k) — `accordion.exode` ships 170. */
  readonly stiffness: number;
  /** Damping coefficient (c) — `accordion.exode` ships 22. */
  readonly damping: number;
  /** Moving mass — reference default 1. */
  readonly mass: number;
  /** Calm layout settle used for expand / dialog / drawer entry (s). */
  readonly duration: number;
  /** GSAP-safe ease matching the reference's easeOutQuart settle. */
  readonly ease: string;
  /** Softer spring feel for spring-backs (drag release). */
  readonly springEase: string;
  /** Crisp collapse — the accordion closes faster than it opens (s). */
  readonly collapseDuration: number;
  readonly collapseEase: string;
  readonly source: string;
}

/**
 * Calm spatial spring shared by `<fx-accordion>`, `<fx-dialog>` and
 * `<fx-drawer>`. `accordion.exode` exposes stiffness 170 / damping 22 — the
 * large-surface tier, deliberately calmer than the 320–340 control springs.
 */
export const SPATIAL_SPRING: SpatialSpring = {
  stiffness: 170,
  damping: 22,
  mass: 1,
  duration: 0.46,
  ease: EASES.outQuart,
  springEase: 'elastic.out(1, 0.72)',
  collapseDuration: 0.24,
  collapseEase: 'power2.inOut',
  source: 'references/molecules-3b/accordion.exode',
};

export interface PaginationMotion {
  /** Whole move envelope (s) — `pagination.exode` runs 0.44s. */
  readonly duration: number;
  /** Mid-flight overshoot keyframe (s) — reference pins it at 0.16s. */
  readonly overshootTime: number;
  /** Resting active-pill width (px). */
  readonly baseWidth: number;
  /** Dot pitch (px) — reference dots sit at 44, 68, 92, 116. */
  readonly step: number;
  readonly pillHeight: number;
  readonly pillRadius: number;
  /** Reference overshoot bezier, kept for CSS consumers. */
  readonly travelEaseCss: string;
  /** GSAP-safe approximation of the overshoot bezier. */
  readonly travelEase: string;
  /** easeOutQuart settle used on the second half of the move. */
  readonly settleEase: string;
  readonly source: string;
}

/**
 * `<fx-pagination variant="dots">` — the active pill dash-stretch.
 *
 * Reference tracks (0→1, 0→2, 0→3) all run 0.44s: at t=0.16 the pill width is
 * `20 + 24 * distance` and its centre sits at the travel midpoint; at t=0.44
 * it snaps back to 20px centred on the destination dot.
 */
export const PAGINATION_MOTION: PaginationMotion = {
  duration: 0.44,
  overshootTime: 0.16,
  baseWidth: 20,
  step: 24,
  pillHeight: 8,
  pillRadius: 4,
  travelEaseCss: EASES.spring,
  travelEase: 'back.out(1.35)',
  settleEase: EASES.outQuart,
  source: 'references/molecules-3b/pagination.exode',
};

/** Mid-flight width for a move spanning `distance` dots: `20 + 24 * distance`. */
export const paginationMidWidth = (distance: number): number =>
  PAGINATION_MOTION.baseWidth + PAGINATION_MOTION.step * Math.max(0, distance);

/**
 * `<fx-menu>` — extrapolated from `SPRINGS.drop` (320/26), matching the
 * `dd-accordion.exode` / `dd-spring.exode` parity used by the dropdown.
 */
export const MENU_MOTION = {
  spring: SPRINGS.drop,
  travel: MOTION.dropTravel,
  scaleFrom: MOTION.dropScaleFrom,
  stagger: MOTION.dropStagger,
  closeDuration: DURATIONS.dropClose,
  closeEase: 'power2.in',
  source: 'references/molecules-3b/dd-accordion.exode',
} as const;

/**
 * `<fx-dialog>` — enters on the shared spatial spring, exits fast (0.20s)
 * following the system's toastExit 0.22s cadence.
 */
export const DIALOG_MOTION = {
  scaleFrom: 0.96,
  yFrom: 10,
  enterDuration: SPATIAL_SPRING.duration,
  enterEase: SPATIAL_SPRING.ease,
  exitDuration: 0.2,
  exitEase: 'power2.in',
  /** Backdrop blur target (px). */
  backdropBlur: 6,
  source: 'derived from SPATIAL_SPRING + DURATIONS.toastExit',
} as const;

/**
 * `<fx-drawer>` — slides in on the spatial spring, exits in 0.22s
 * (`DURATIONS.toastExit`). Bottom sheets add pointer drag-to-dismiss.
 */
export const DRAWER_MOTION = {
  enterDuration: SPATIAL_SPRING.duration,
  enterEase: SPATIAL_SPRING.ease,
  exitDuration: DURATIONS.toastExit,
  exitEase: 'power2.in',
  /** Dismiss once dragged past 35% of the sheet height. */
  dragDismissRatio: 0.35,
  /** Or on a fast downward flick (px per ms). */
  flickVelocity: 0.6,
  source: 'derived from SPATIAL_SPRING + DURATIONS.toastExit',
} as const;

/** GSAP vars for a spatial expand / dialog / drawer entry. */
export const spatialVars = (
  overrides: { duration?: number; ease?: string } = {},
): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : {
        duration: overrides.duration ?? SPATIAL_SPRING.duration,
        ease: overrides.ease ?? SPATIAL_SPRING.ease,
      };

/** GSAP vars for a fast overlay exit. */
export const overlayExitVars = (
  duration: number = DIALOG_MOTION.exitDuration,
): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : { duration, ease: DIALOG_MOTION.exitEase };

/* ------------------------------------------------------------------ *
 * Tier 2 Molecule tokens — Batch 3C (Content, Cards & Data)
 *
 * Folded in from the temporary `motion-3c.ts` sidecar. No `.exode` ships for
 * this batch, so every value is extrapolated from the codified Motion DNA
 * above (`SPRINGS.snappy`, `SPRINGS.tactile`, `DURATIONS.toastExit`).
 * ------------------------------------------------------------------ */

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

/* ================================================================== *
 * Phase 3 — Batch 3X (Groups & Identity Controls)
 *
 * Folded in from the temporary `motion-3x.ts` sidecar during the Phase 3
 * post-merge integration pass. Batch 3X ships no new `.exode` references, so
 * every value is an additive, read-only derivation from the codified Motion
 * DNA above (`SPRINGS.snappy`, `SPRINGS.tactile`, `EASES`, `DURATIONS`).
 * ================================================================== */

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

/* ================================================================== *
 * Phase 3 — Batch 3Y (Pickers & Multi-Select)
 *
 * Folded in from the temporary `motion-3y.ts` sidecar. Batch 3Y ships no
 * `.exode` references either, so these are additive derivations from
 * `SPRINGS.drop`, `SPRINGS.tactile`, `SPRINGS.elastic`, `SPATIAL_SPRING`,
 * `DURATIONS.dropClose` and `DURATIONS.fast`. Reuses the shared `reduced()`
 * helper above.
 * ================================================================== */

/** `<fx-multi-select>` — searchable multi-select popover. */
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

/** `<fx-radio-card-group>` / `<fx-radio-card>` plan & tier selector cards. */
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

/** `<fx-color-picker>` — precision colour / gradient picker. */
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

/** `<fx-calendar>` — month grid. */
export const CALENDAR_MOTION = {
  /** 320/26 — the tactile control spring. */
  glideSpring: SPRINGS.tactile,
  /** Directional offset of the incoming month grid (px). */
  glideDistance: 18,
  /** A re-render fades the old grid just enough to hide the swap. */
  glideOpacityFrom: 0,
  source: 'derived from SPRINGS.tactile',
} as const;

/** `<fx-date-picker>` — popover date / range picker. */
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

/* ================================================================== *
 * Phase 3 — Batch 3Z (Rich Media & Utility Controls)
 *
 * Folded in from the temporary `motion-3z.ts` sidecar. No `.exode` ships for
 * this batch; every preset is extrapolated from `SPRINGS.snappy`,
 * `SPRINGS.tactile`, `SPRINGS.drop`, `SPATIAL_SPRING` and `DURATIONS.dropClose`.
 * ================================================================== */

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

/** `<fx-rich-text-editor>` — toolbar press feedback. */
export const RTE_MOTION = {
  press: SPRINGS.snappy,
  activeScale: 0.96,
  source: 'motion.ts · SPRINGS.snappy',
} as const;

export const rtePressVars = (): MotionVars => fromSpring(RTE_MOTION.press);

/** `<fx-video-player>` — dock auto-hide + transport button feedback. */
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

/** `<fx-qr-code>` — quiet morph when the encoded matrix changes. */
export const QR_MOTION = {
  morph: SPRINGS.tactile,
  scaleFrom: 0.97,
  source: 'motion.ts · SPRINGS.tactile',
} as const;

export const qrMorphVars = (): MotionVars => fromSpring(QR_MOTION.morph);

/** `<fx-payment-card>` — pointer tilt + 3D face flip. */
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

/** `<fx-context-menu>` — cursor-anchored drop reveal. */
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

/* ================================================================== *
 * Phase 4 — Batch 4A (App Chrome & Navigation)
 *
 * Folded in from the temporary `motion-4a.ts` sidecar during the Phase 4
 * post-merge integration pass. Batch 4A ships no `.exode` references, so
 * every constant here is an additive, read-only derivation from the codified
 * Motion DNA above: `SPATIAL_SPRING` (170/22) for large layout surfaces,
 * `SPRINGS.tactile` (320/26) for the gliding row / chevron travel, and
 * `DURATIONS` / `EASES` for the crisp overlay exits. No preset is renamed or
 * re-valued. Reuses the shared `flat()` helper above.
 * ================================================================== */

/** `<fx-command-palette>` — ⌘K launcher panel. */
export const COMMAND_PALETTE_MOTION = {
  /** 170/22 — the shared large-surface spring. */
  spring: SPATIAL_SPRING,
  /** Panel starts a whisper below full size (0.96 → 1). */
  scaleFrom: 0.96,
  /** Panel lifts 12 px into place. */
  yFrom: 12,
  /** Calm 0.46 s reveal (`SPATIAL_SPRING.duration`). */
  enterDuration: SPATIAL_SPRING.duration,
  enterEase: SPATIAL_SPRING.ease,
  /** Dismissal is deliberately faster than entry. */
  exitDuration: 0.18,
  exitEase: 'power2.in',
  /** 320/26 — the gliding active-row indicator. */
  rowSpring: SPRINGS.tactile,
  /** Backdrop blur target, shared with the dialog grammar (px). */
  backdropBlur: DIALOG_MOTION.backdropBlur,
  source: 'derived from SPATIAL_SPRING + SPRINGS.tactile',
} as const;

/** GSAP vars for the command-palette panel reveal. */
export const commandPaletteEnterVars = (): MotionVars =>
  flat(COMMAND_PALETTE_MOTION.enterDuration, COMMAND_PALETTE_MOTION.enterEase);

/** GSAP vars for the command-palette panel dismissal. */
export const commandPaletteExitVars = (): MotionVars =>
  flat(COMMAND_PALETTE_MOTION.exitDuration, COMMAND_PALETTE_MOTION.exitEase);

/** GSAP vars for the active-row indicator glide. */
export const commandPaletteRowVars = (): MotionVars =>
  flat(
    COMMAND_PALETTE_MOTION.rowSpring.duration,
    COMMAND_PALETTE_MOTION.rowSpring.ease,
  );

/** `<fx-navbar>` — scroll intensifies the darkroom backdrop blur. */
export const NAVBAR_MOTION = {
  /** Resting and scrolled backdrop blur (px). */
  blurRest: 10,
  blurScrolled: 18,
  /** Scroll offset at which the bar reads as "scrolled" (px). */
  scrollThreshold: 8,
  /** Chromatic crossfade duration — the button hover-out cadence. */
  transitionDuration: DURATIONS.fast,
  transitionEase: 'power2.out',
  /** Mobile below this width unless `mobile-breakpoint` overrides (px). */
  defaultBreakpoint: 768,
  source: 'derived from DURATIONS.fast',
} as const;

/** `<fx-sidebar>` — the collapsible navigation rail. */
export const SIDEBAR_MOTION = {
  /** 170/22 — the shared large-surface spring. */
  spring: SPATIAL_SPRING,
  duration: SPATIAL_SPRING.duration,
  ease: SPATIAL_SPRING.ease,
  /** CSS-side spring curve approximating `power4.out` for the width travel. */
  cssEase: 'cubic-bezier(0.16, 1, 0.3, 1)',
  /** 320/26 — the chevron rotation spring. */
  chevronSpring: SPRINGS.tactile,
  /** Label / badge crossfade when the rail collapses. */
  labelFade: DURATIONS.fast,
  labelFadeEase: EASES.inOut,
  /** Tooltip reveal delay in collapsed mode (ms). */
  tooltipDelay: 120,
  source: 'derived from SPATIAL_SPRING + SPRINGS.tactile',
} as const;

/** GSAP vars for a nested-group chevron rotation. */
export const sidebarChevronVars = (): MotionVars =>
  flat(
    SIDEBAR_MOTION.chevronSpring.duration,
    SIDEBAR_MOTION.chevronSpring.ease,
  );

/** `<fx-page-header>` — calm colour crossfade on density / border change. */
export const PAGE_HEADER_MOTION = {
  transitionDuration: DURATIONS.fast,
  transitionEase: 'power2.out',
  source: 'derived from DURATIONS.fast',
} as const;

/** `<fx-section-header>` — calm colour crossfade on density / border change. */
export const SECTION_HEADER_MOTION = {
  transitionDuration: DURATIONS.fast,
  transitionEase: 'power2.out',
  source: 'derived from DURATIONS.fast',
} as const;

/* ================================================================== *
 * Phase 4 — Batch 4B (Data & Dashboard Powerhouses)
 *
 * Folded in from the temporary `motion-4b.ts` sidecar. Every preset is an
 * additive, read-only derivation from `SPRINGS.snappy`, `SPRINGS.tactile`,
 * `SPATIAL_SPRING`, `EASES` and `MOTION`. Nothing in Tier 0 is renamed or
 * re-valued. Reuses the shared `flat()` / `fromSpring()` helpers above.
 * ================================================================== */

/** `<fx-chart>` — magnetic scrubbing crosshair. */
export const CHART_MOTION = {
  /** Magnetic pointer spring input: stiffness 160 / damping 14. */
  crosshair: { stiffness: 160, damping: 14, mass: 1, duration: 0.34, ease: 'power3.out' },
  /** Scrubbing glide is short and linear-ish so the crosshair snaps cleanly. */
  scrubDuration: 0.18,
  scrubEase: 'power3.out',
  /** Path / area draw-in on mount. */
  drawDuration: 0.9,
  drawEase: EASES.outQuart,
  /** Per-bar draw stagger (s). */
  barStagger: 0.018,
  /** Donut segment draw stagger (s). */
  segmentStagger: 0.05,
  /** Floating readout dot halo radius (px). */
  haloRadius: 16,
  source: 'references/sprint-1/javascript-magnetic-button.exode (160/14)',
} as const;

/** GSAP vars for the chart path / area draw-in. */
export const chartDrawVars = (): MotionVars =>
  flat(CHART_MOTION.drawDuration, CHART_MOTION.drawEase);

/** GSAP vars for the crosshair scrub glide. */
export const chartScrubVars = (): MotionVars =>
  flat(CHART_MOTION.scrubDuration, CHART_MOTION.scrubEase);

/** `<fx-activity-gauge>` — concentric ring sweep. */
export const GAUGE_MOTION = {
  sweepSpring: SPATIAL_SPRING,
  sweepDuration: SPATIAL_SPRING.duration,
  sweepEase: EASES.outQuart,
  /** Ring radius step between concentric rings (px). */
  ringGap: 6,
  /** Dimmed sibling opacity while one ring is highlighted. */
  dimOpacity: 0.24,
  /** Border transition for the highlighted legend row. */
  highlightDuration: 0.16,
  source: 'motion.ts · SPATIAL_SPRING (170/22) + EASES.outQuart',
} as const;

/** GSAP vars for the concentric ring sweep. */
export const gaugeSweepVars = (): MotionVars =>
  flat(GAUGE_MOTION.sweepDuration, GAUGE_MOTION.sweepEase);

/** `<fx-data-table>` — sort / row / selection feedback. */
export const DATA_TABLE_MOTION = {
  sortSpring: SPRINGS.tactile,
  checkboxSpring: SPRINGS.snappy,
  /** Frosted row highlight flash on select (s). */
  rowFlash: 0.24,
  source: 'motion.ts · SPRINGS.tactile + SPRINGS.snappy',
} as const;

/** GSAP vars for a column sort indicator. */
export const dataTableSortVars = (): MotionVars => fromSpring(DATA_TABLE_MOTION.sortSpring);

/** `<fx-filter-bar>` — active filter chip pop. */
export const FILTER_BAR_MOTION = {
  chipSpring: SPRINGS.snappy,
  chipPopFrom: 0.9,
  source: 'motion.ts · SPRINGS.snappy',
} as const;

/** GSAP vars for the active filter chip pop. */
export const filterChipVars = (): MotionVars => fromSpring(FILTER_BAR_MOTION.chipSpring);

/** `<fx-bento-grid>` / `<fx-bento-tile>` — proximity spotlight + hover lift. */
export const BENTO_MOTION = {
  /** Interactive tile micro-lift (px). */
  lift: -2,
  liftSpring: SPRINGS.snappy,
  /** Radius of the cursor-proximity glow (px). */
  spotlightRadius: 220,
  /** Peak opacity of the hairline rim glow. */
  spotlightOpacity: 0.55,
  /** Hover scale lift for interactive tiles. */
  hoverScale: MOTION.hoverScale,
  source: 'motion.ts · SPRINGS.snappy + MOTION.hoverScale',
} as const;

/** GSAP vars for the interactive tile lift. */
export const bentoLiftVars = (): MotionVars => fromSpring(BENTO_MOTION.liftSpring);

/* ================================================================== *
 * Phase 4 — Batch 4C (Workflows, Feeds & AI Chat)
 *
 * Folded in from the temporary `motion-4c.ts` sidecar. Every preset is an
 * additive, read-only derivation from `SPRINGS.snappy`, `SPRINGS.tactile`,
 * `SPATIAL_SPRING`, `ALERT_MOTION`, `DURATIONS` and `EASES`. No Tier 0
 * preset is renamed or re-valued.
 * ================================================================== */

/** `<fx-stepper>` — multi-step workflow indicator. */
export const STEPPER_MOTION = {
  /** 320/26 — connector line travel shares the tactile thumb spring. */
  connectorSpring: SPRINGS.tactile,
  /** 340/22 — completed checkmark pop shares the button press spring. */
  checkSpring: SPRINGS.snappy,
  /** Checkmark starts compressed at 0.4 then overshoots to 1. */
  checkScaleFrom: 0.4,
  /** Marker hover lift (MOTION.hoverScale). */
  markerHoverScale: MOTION.hoverScale,
  /** Subtle harmonic error shake — half the field shake distance. */
  errorShakeDistance: MOTION.shakeDistance * 0.5,
  source: 'motion.ts · SPRINGS.tactile + SPRINGS.snappy',
} as const;

/** GSAP vars for a connector fill (scaleX / scaleY) reaching its target. */
export const stepperConnectorVars = (): MotionVars =>
  flat(STEPPER_MOTION.connectorSpring.duration, STEPPER_MOTION.connectorSpring.ease);

/** GSAP vars for the completed checkmark pop. */
export const stepperCheckVars = (): MotionVars =>
  flat(STEPPER_MOTION.checkSpring.duration, STEPPER_MOTION.checkSpring.ease);

/** `<fx-activity-feed>` — connected vertical timeline. */
export const ACTIVITY_FEED_MOTION = {
  /** Per-item entry stagger (s). */
  stagger: 0.035,
  /** Entry travel from 8px below to 0. */
  travel: 8,
  /** Whole entry beat (s) driven by easeOutQuart. */
  duration: 0.4,
  ease: EASES.outQuart,
  source: 'motion.ts · EASES.outQuart (staggered timeline entry)',
} as const;

export interface ActivityEntryVars extends MotionVars {
  readonly stagger: number;
  readonly travel: number;
}

/** GSAP vars for the staggered feed entry (instant under reduced motion). */
export const activityEntryVars = (): ActivityEntryVars =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none', stagger: 0, travel: 0 }
    : {
        duration: ACTIVITY_FEED_MOTION.duration,
        ease: ACTIVITY_FEED_MOTION.ease,
        stagger: ACTIVITY_FEED_MOTION.stagger,
        travel: ACTIVITY_FEED_MOTION.travel,
      };

/** `<fx-chat-thread>` / `<fx-message-bubble>` — messaging workspace. */
export const CHAT_MOTION = {
  /** 340/22 — the spring-popped "Jump to latest" pill. */
  jumpSpring: SPRINGS.snappy,
  /** Pill rises from 8px below. */
  jumpTravel: 8,
  /** New message entry (s) on the outQuart settle. */
  messageDuration: 0.28,
  messageTravel: 8,
  messageEase: EASES.outQuart,
  /** Streaming caret blink cycle (s). */
  caretDuration: 1,
  source: 'motion.ts · SPRINGS.snappy + EASES.outQuart',
} as const;

/** GSAP vars for the "Jump to latest" pill pop. */
export const chatJumpVars = (): MotionVars =>
  flat(CHAT_MOTION.jumpSpring.duration, CHAT_MOTION.jumpSpring.ease);

/** GSAP vars for a new message entry. */
export const chatMessageVars = (): MotionVars =>
  flat(CHAT_MOTION.messageDuration, CHAT_MOTION.messageEase);

/** `<fx-inline-cta>` — compact settings / upgrade callout. */
export const INLINE_CTA_MOTION = {
  /** Reuses the alert collapse cadence (0.22s, power2.in). */
  exitDuration: ALERT_MOTION.exitDuration,
  exitEase: ALERT_MOTION.exitEase,
  /** Calm reveal on the spatial tier. */
  enterDuration: SPATIAL_SPRING.duration,
  enterEase: SPATIAL_SPRING.ease,
  source: 'motion.ts · ALERT_MOTION + SPATIAL_SPRING',
} as const;

/** Collapse duration; 0 under reduced motion so state changes instantly. */
export const inlineCtaExitSeconds = (): number =>
  prefersReducedMotion() ? 0 : INLINE_CTA_MOTION.exitDuration;

/** `<fx-split-pane>` — draggable two-panel splitter. */
export const SPLIT_PANE_MOTION = {
  /** 340/22 — grip hover / drag scale. */
  gripSpring: SPRINGS.snappy,
  /** Pill grip hover scale (button hover grammar). */
  hoverScale: MOTION.hoverScale,
  /** Grip press squash along the travel axis only. */
  dragScale: MOTION.sliderDragScale,
  /** Accent hairline glow crossfade. */
  glowDuration: DURATIONS.fast,
  /** Keyboard nudge step (percent). */
  step: 2,
  /** Shift + arrow nudge step (percent). */
  shiftStep: 10,
  source: 'motion.ts · SPRINGS.snappy + MOTION.hoverScale',
} as const;

/** GSAP vars for the divider grip hover / drag scale. */
export const splitPaneGripVars = (): MotionVars =>
  flat(SPLIT_PANE_MOTION.gripSpring.duration, SPLIT_PANE_MOTION.gripSpring.ease);

/* ================================================================== *
 * Phase 5 — Batch 5A (Hero & Navigation Sections)
 *
 * Folded in from the temporary `motion-5a.ts` sidecar during the Phase 5
 * post-merge integration pass. Read-only derivations from the codified Tier 0
 * DNA above: `SPATIAL_SPRING` (170/22) for the large overlay surfaces,
 * `SPRINGS.tactile` (320/26) for the gliding display links,
 * `SPRINGS.snappy` (340/22) where a control pops, `ALERT_MOTION` (0.22 s,
 * `power2.in`) for the dismissible announcement collapse, and
 * `EASES.outQuart` for content that settles in. No Tier 0 preset is renamed
 * or re-valued. Reuses the shared `flat()` / `fromSpring()` helpers above.
 * ================================================================== */

export interface SectionMotionVars {
  duration: number;
  ease: string;
}

/** `<fx-announcement-bar>` — top release banner, collapses before `fx-dismiss`. */
export const ANNOUNCEMENT_MOTION = {
  /** Matches `DURATIONS.toastExit` (0.22 s) so dismissal reads as an alert. */
  collapseDuration: ALERT_MOTION.exitDuration,
  collapseEase: ALERT_MOTION.exitEase,
  /** Peak opacity of the top hairline sheen. */
  sheenOpacity: 0.4,
  source: 'motion.ts · ALERT_MOTION (0.22 s, power2.in)',
} as const;

/** Collapse duration; `0` under reduced motion so the state changes instantly. */
export const announcementCollapseSeconds = (): number =>
  prefersReducedMotion() ? 0 : ANNOUNCEMENT_MOTION.collapseDuration;

/** GSAP vars for the announcement collapse. */
export const announcementCollapseVars = (): SectionMotionVars =>
  flat(ANNOUNCEMENT_MOTION.collapseDuration, ANNOUNCEMENT_MOTION.collapseEase);

/** `<fx-hero>` — staggered kinetic entrance + optional scroll parallax. */
export const HERO_MOTION = {
  /** Per-element stagger for eyebrow → headline → sub → actions → media. */
  stagger: 0.06,
  /** Entry travel from 16 px below to 0. */
  travel: 16,
  /** Whole entry beat (s) driven by easeOutQuart. */
  duration: 0.5,
  ease: EASES.outQuart,
  /** Maximum scroll-linked depth offset on the media frame (px). */
  parallaxMax: 24,
  source: 'motion.ts · EASES.outQuart (staggered kinetic entrance)',
} as const;

export interface HeroEntryVars extends SectionMotionVars {
  readonly stagger: number;
  readonly travel: number;
}

/** GSAP vars for the hero entrance (instant under reduced motion). */
export const heroEntryVars = (): HeroEntryVars =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none', stagger: 0, travel: 0 }
    : {
        duration: HERO_MOTION.duration,
        ease: HERO_MOTION.ease,
        stagger: HERO_MOTION.stagger,
        travel: HERO_MOTION.travel,
      };

/** `<fx-editorial-menu>` — flash-era full-screen overlay built on `<dialog>`. */
export const EDITORIAL_MENU_MOTION = {
  /** 170/22 — the shared large-surface spring. */
  curtainSpring: SPATIAL_SPRING,
  /** Curtain starts a whisper below full size. */
  curtainScaleFrom: 0.96,
  /** Calm 0.46 s reveal. */
  enterDuration: SPATIAL_SPRING.duration,
  enterEase: SPATIAL_SPRING.ease,
  /** Dismissal is deliberately faster than entry. */
  exitDuration: DURATIONS.dropClose,
  exitEase: 'power2.in',
  /** Per-display-link stagger (s). */
  linkStagger: 0.045,
  /** Link entry travel from 24 px below to 0. */
  linkTravel: 24,
  /** Active link shifts right by 10 px. */
  linkShift: 10,
  /** Siblings dim to this opacity while one link is active. */
  siblingDim: 0.38,
  /** 320/26 — the tactile gliding-link spring. */
  linkSpring: SPRINGS.tactile,
  source: 'SPATIAL_SPRING 170/22 + SPRINGS.tactile 320/26',
} as const;

/** GSAP vars for the curtain reveal. */
export const editorialCurtainVars = (): SectionMotionVars =>
  flat(EDITORIAL_MENU_MOTION.enterDuration, EDITORIAL_MENU_MOTION.enterEase);

/** GSAP vars for the curtain dismissal. */
export const editorialExitVars = (): SectionMotionVars =>
  flat(EDITORIAL_MENU_MOTION.exitDuration, EDITORIAL_MENU_MOTION.exitEase);

export interface EditorialLinkVars extends SectionMotionVars {
  readonly stagger: number;
  readonly travel: number;
}

/** GSAP vars for the staggered display-link reveal (instant under reduced). */
export const editorialLinkVars = (): EditorialLinkVars =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none', stagger: 0, travel: 0 }
    : {
        duration: EDITORIAL_MENU_MOTION.linkSpring.duration,
        ease: EDITORIAL_MENU_MOTION.linkSpring.ease,
        stagger: EDITORIAL_MENU_MOTION.linkStagger,
        travel: EDITORIAL_MENU_MOTION.linkTravel,
      };

/** GSAP vars for the active-link glide. */
export const editorialHoverVars = (): SectionMotionVars =>
  fromSpring(EDITORIAL_MENU_MOTION.linkSpring);

/** `<fx-footer>` — multi-column site footer, quiet hover crossfades only. */
export const FOOTER_MOTION = {
  /** Button hover-out cadence. */
  hoverDuration: DURATIONS.fast,
  hoverEase: 'power2.out',
  /** Social icon lift on hover (px). */
  socialLift: -2,
  /** 340/22 — the social lift spring. */
  socialSpring: SPRINGS.snappy,
  source: 'motion.ts · DURATIONS.fast + SPRINGS.snappy',
} as const;

/** GSAP vars for the social-icon hover lift. */
export const footerSocialVars = (): SectionMotionVars =>
  fromSpring(FOOTER_MOTION.socialSpring);

/** `<fx-error-page>` — full-bleed 404 / 500 / 403 / maintenance status section. */
export const ERROR_PAGE_MOTION = {
  /** 170/22 — the status code settles on the large-surface spring. */
  entranceSpring: SPATIAL_SPRING,
  entranceDuration: SPATIAL_SPRING.duration,
  entranceEase: SPATIAL_SPRING.ease,
  /** Code starts a whisper compressed. */
  codeScaleFrom: 0.94,
  /** Code entry travel (px). */
  codeTravel: 10,
  /** Hairline crosshair opacity at rest. */
  crosshairOpacity: 0.5,
  source: 'SPATIAL_SPRING 170/22',
} as const;

/** GSAP vars for the tabular status-code entrance. */
export const errorEntranceVars = (): SectionMotionVars =>
  flat(ERROR_PAGE_MOTION.entranceDuration, ERROR_PAGE_MOTION.entranceEase);

/* ================================================================== *
 * Phase 5 — Batch 5B (Conversion & Social-Proof Sections)
 *
 * Folded in from the temporary `motion-5b.ts` sidecar. Every preset is an
 * additive, read-only derivation from `SPRINGS.snappy`, `SPRINGS.tactile`,
 * `SPRINGS.shake`, `SPATIAL_SPRING`, `CARD_MOTION`, `DURATIONS` and `EASES`.
 * No Tier 0 value is renamed or re-valued. Reuses the shared `flat()` /
 * `fromSpring()` helpers above.
 * ================================================================== */

/** `<fx-feature-grid>` — Precision Darkroom card lift + pointer sheen. */
export const FEATURE_GRID_MOTION = {
  /** Shared interactive micro-lift (CARD_MOTION.lift → -2 px). */
  lift: CARD_MOTION.lift,
  /** Radius of the pointer-tracked hairline highlight (px). */
  sheenRadius: CARD_MOTION.sheenRadius,
  /** Peak opacity of the highlight. */
  sheenOpacity: CARD_MOTION.sheenOpacity,
  /** Fade in / out of the highlight (button hover-out cadence). */
  sheenFade: CARD_MOTION.sheenFade,
  /** 340/22 — the press spring reused for the lift. */
  spring: SPRINGS.snappy,
  source: 'motion.ts · CARD_MOTION + SPRINGS.snappy',
} as const;

/** GSAP vars for the feature card lift. */
export const featureGridHoverVars = (): MotionVars =>
  fromSpring(FEATURE_GRID_MOTION.spring);

/** `<fx-pricing-table>` — billing toggle + live price roll. */
export const PRICING_MOTION = {
  /** Live price roll — the button rebound cadence (0.34 s). */
  priceRoll: DURATIONS.normal,
  priceEase: EASES.outQuart,
  /** 320/26 — the toggle thumb spring (mirrored by `<fx-toggle>`). */
  toggleSpring: SPRINGS.tactile,
  /** Highlighted-tier hairline cross-fade. */
  badgeFade: DURATIONS.fast,
  source: 'motion.ts · SPRINGS.tactile + DURATIONS.normal',
} as const;

/** GSAP vars for a live tier price roll. */
export const pricingPriceVars = (): MotionVars =>
  flat(PRICING_MOTION.priceRoll, PRICING_MOTION.priceEase);

/** `<fx-testimonial-grid>` — calm reveal of quote cards. */
export const TESTIMONIAL_MOTION = {
  /** 170/22 spatial settle for the card reveal. */
  revealDuration: SPATIAL_SPRING.duration,
  revealEase: SPATIAL_SPRING.ease,
  /** Hairline border cross-fade. */
  borderFade: DURATIONS.fast,
  source: 'motion.ts · SPATIAL_SPRING',
} as const;

/** GSAP vars for the testimonial card reveal. */
export const testimonialRevealVars = (): MotionVars =>
  flat(TESTIMONIAL_MOTION.revealDuration, TESTIMONIAL_MOTION.revealEase);

/** `<fx-logo-marquee>` — seamless ticker. */
export const MARQUEE_MOTION = {
  /** Seconds per loop when `speed` is omitted. */
  defaultSpeed: 28,
  /** Minimum loop length so a sparse list never sprints. */
  minSpeed: 8,
  /** Hover / focus pause cross-fade (button hover-out cadence). */
  pauseFade: DURATIONS.fast,
  source: 'motion.ts · DURATIONS.fast',
} as const;

/** `<fx-metrics-band>` — scroll-triggered KPI count-up. */
export const METRICS_MOTION = {
  /** Count-up length for each value (s). */
  countDuration: 0.9,
  countEase: EASES.outQuart,
  /** Stagger between neighbouring metrics (s). */
  stagger: 0.06,
  source: 'motion.ts · EASES.outQuart',
} as const;

/** `<fx-cta-section>` — focused conversion reveal. */
export const CTA_MOTION = {
  /** 170/22 spatial settle. */
  revealDuration: SPATIAL_SPRING.duration,
  revealEase: SPATIAL_SPRING.ease,
  /** Panel lifts 8 px into place. */
  revealTravel: 8,
  source: 'motion.ts · SPATIAL_SPRING',
} as const;

/** GSAP vars for the CTA panel reveal. */
export const ctaRevealVars = (): MotionVars =>
  flat(CTA_MOTION.revealDuration, CTA_MOTION.revealEase);

/** `<fx-newsletter-box>` — tactile validation + confirmation. */
export const NEWSLETTER_MOTION = {
  /** 450/12 — the damped harmonic error shake. */
  shake: SPRINGS.shake,
  /** Success confirmation pop (340/22). */
  successSpring: SPRINGS.snappy,
  /** Error text / border cross-fade. */
  fieldFade: DURATIONS.fast,
  source: 'motion.ts · SPRINGS.shake + SPRINGS.snappy',
} as const;

/** GSAP vars for the success confirmation pop. */
export const newsletterSuccessVars = (): MotionVars =>
  fromSpring(NEWSLETTER_MOTION.successSpring);

/** `<fx-faq-section>` — live search filtering. */
export const FAQ_MOTION = {
  /** Filter item cross-fade (button hover-out cadence). */
  filterFade: DURATIONS.fast,
  filterEase: EASES.outQuart,
  source: 'motion.ts · DURATIONS.fast',
} as const;

/** GSAP vars for a filtered FAQ item fade. */
export const faqFilterVars = (): MotionVars =>
  flat(FAQ_MOTION.filterFade, FAQ_MOTION.filterEase);

/* ================================================================== *
 * Phase 5 — Batch 5C (Editorial & Interactive Media Sections)
 *
 * Folded in from the temporary `motion-5c.ts` sidecar. Every value is a
 * read-only, additive derivation from `SPRINGS.snappy`, `SPRINGS.tactile`,
 * `SPATIAL_SPRING`, `CARD_MOTION`, `PAGINATION_MOTION` and `EASES`. No Tier 0
 * preset is renamed or re-valued. Reuses the shared `flat()` helper above.
 * ================================================================== */

/** `<fx-blog-grid>` — editorial index with chip filtering + pagination. */
export const BLOG_GRID_MOTION = {
  /** 340/22 — the filter chip selected pop. */
  chipSpring: SPRINGS.snappy,
  /** 340/22 — card hover lift shares the press spring. */
  cardSpring: SPRINGS.snappy,
  /** Cards enter from 10px below on a calm outQuart settle. */
  cardTravel: 10,
  cardDuration: 0.36,
  cardEase: EASES.outQuart,
  /** Per-card stagger across the grid (s). */
  cardStagger: 0.04,
  /** Hover micro-lift, inherited from the Tier 2 card grammar. */
  lift: CARD_MOTION.lift,
  source: 'motion.ts · SPRINGS.snappy + CARD_MOTION + EASES.outQuart',
} as const;

export interface BlogGridCardVars extends MotionVars {
  readonly stagger: number;
  readonly travel: number;
}

/** GSAP vars for the grid card entry (instant under reduced motion). */
export const blogGridCardVars = (): BlogGridCardVars =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none', stagger: 0, travel: 0 }
    : {
        duration: BLOG_GRID_MOTION.cardDuration,
        ease: BLOG_GRID_MOTION.cardEase,
        stagger: BLOG_GRID_MOTION.cardStagger,
        travel: BLOG_GRID_MOTION.cardTravel,
      };

/** `<fx-article-layout>` — reading progress + auto-tracked TOC. */
export const ARTICLE_LAYOUT_MOTION = {
  /** 320/26 — the active TOC indicator glides on the tactile spring. */
  tocSpring: SPRINGS.tactile,
  tocDuration: SPRINGS.tactile.duration,
  tocEase: SPRINGS.tactile.ease,
  /** Reading-progress fill inherits the calm outQuart settle. */
  progressEase: EASES.outQuart,
  /** Scroll offset so a jumped heading clears the sticky progress bar (px). */
  scrollOffset: 92,
  /** Active-heading detection threshold from the top of the viewport (px). */
  activeThreshold: 148,
  source: 'motion.ts · SPRINGS.tactile + EASES.outQuart',
} as const;

/** GSAP vars for the TOC active-indicator glide. */
export const tocIndicatorVars = (): MotionVars =>
  flat(ARTICLE_LAYOUT_MOTION.tocDuration, ARTICLE_LAYOUT_MOTION.tocEase);

/** `<fx-gallery>` — masonry / polaroid / carousel + lightbox. */
export const GALLERY_MOTION = {
  /** 340/22 — hover zoom / lift shares the button press spring. */
  hoverSpring: SPRINGS.snappy,
  hoverDuration: SPRINGS.snappy.duration,
  hoverEaseCss: EASES.spring,
  /** Masonry image zoom factor on hover. */
  zoom: 1.04,
  /** Caption reveal travel (px). */
  captionLift: 6,
  /** Polaroid straighten / lift travel (px). */
  polaroidLift: -6,
  /** Widest resting polaroid angle (deg). */
  polaroidMaxAngle: 3,
  /** 170/22 — the lightbox panel reveal. */
  lightboxSpring: SPATIAL_SPRING,
  lightboxDuration: SPATIAL_SPRING.duration,
  lightboxEase: SPATIAL_SPRING.ease,
  /** Carousel slide settle (ms, CSS scroll behaviour). */
  carouselSettle: 0.42,
  source: 'motion.ts · SPRINGS.snappy + SPATIAL_SPRING',
} as const;

/** GSAP vars for the gallery hover zoom / lift. */
export const galleryHoverVars = (): MotionVars =>
  flat(GALLERY_MOTION.hoverDuration, SPRINGS.snappy.ease);

/** Under reduced motion the polaroid rests flat with zero travel. */
export const galleryPolaroidAngle = (index: number): number => {
  if (prefersReducedMotion()) return 0;
  // Deterministic spread across -3..+3 degrees.
  const span = GALLERY_MOTION.polaroidMaxAngle * 2 + 1;
  return ((index * 47) % span) - GALLERY_MOTION.polaroidMaxAngle;
};

/** `<fx-kanban-board>` — pointer + keyboard drag and drop. */
export const KANBAN_MOTION = {
  /** 340/22 — the grabbed card lift. */
  grabSpring: SPRINGS.snappy,
  grabDuration: SPRINGS.snappy.duration,
  grabEase: SPRINGS.snappy.ease,
  /** Grabbed card lift (px) and scale. */
  grabLift: -3,
  grabScale: 1.02,
  /** Floating ghost scale while dragging. */
  ghostScale: 1.03,
  /** Column drop highlight crossfade (s). */
  dropFade: PAGINATION_MOTION.duration * 0.4,
  /** Post-drop card settle. */
  dropDuration: 0.28,
  dropEase: EASES.outQuart,
  /** Keyboard reorder nudge magnitude for the live announcement. */
  step: 1,
  source: 'motion.ts · SPRINGS.snappy + PAGINATION_MOTION + EASES.outQuart',
} as const;

/** GSAP vars for a grabbed card / post-drop settle. */
export const kanbanCardVars = (): MotionVars =>
  flat(KANBAN_MOTION.grabDuration, KANBAN_MOTION.grabEase);

/** GSAP vars for the post-drop settle. */
export const kanbanDropVars = (): MotionVars =>
  flat(KANBAN_MOTION.dropDuration, KANBAN_MOTION.dropEase);

/* ================================================================== *
 * Phase 7 — App Shells & Mobile Gestures
 *
 * Folded in from the temporary `motion-7a.ts` and `motion-7b.ts` sidecars
 * during the v1.2.0 post-merge integration pass. Local physics descriptors
 * mirror `SPRING_PHYSICS` in `./physics` (tactile 320/26, snappy 340/22,
 * spatial 170/22) to avoid a circular runtime import with `./physics`.
 * ================================================================== */

const PHASE7_PHYSICS = {
  tactile: { stiffness: SPRINGS.tactile.stiffness, damping: SPRINGS.tactile.damping, mass: SPRINGS.tactile.mass },
  snappy: { stiffness: SPRINGS.snappy.stiffness, damping: SPRINGS.snappy.damping, mass: SPRINGS.snappy.mass },
  spatial: { stiffness: SPATIAL_SPRING.stiffness, damping: SPATIAL_SPRING.damping, mass: SPATIAL_SPRING.mass },
} as const;

export const BOTTOM_NAV_MOTION = {
  /** Active indicator pill glide on SPRING_PHYSICS.tactile (320 / 26). */
  indicatorPhysics: PHASE7_PHYSICS.tactile,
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
  mobileDrawerPhysics: PHASE7_PHYSICS.spatial,
  mobileDrawerDuration: 0.46,
  mobileDrawerExitDuration: DURATIONS.fast,
  scrimOpacity: 0.48,
  source: 'motion.ts + physics.ts · SPRING_PHYSICS.spatial · Batch 7A',
} as const;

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

/** `<fx-drawer side="bottom" detents="...">` — multi-detent spatial snap. */
export const DRAWER_DETENT_MOTION = {
  spring: PHASE7_PHYSICS.spatial,
  /** Flick velocity threshold: 0.45 px/ms = 450 px/s. */
  flickVelocity: 0.45,
  dragDismissRatio: 0.35,
  exitDuration: DURATIONS.toastExit,
  exitEase: 'power2.in',
  source: 'derived from SPRING_PHYSICS.spatial (170/22) + DURATIONS.toastExit',
} as const;

/** `<fx-swipe-row>` — horizontal swipe-to-reveal & full-swipe settle. */
export const SWIPE_ROW_MOTION = {
  spring: PHASE7_PHYSICS.snappy,
  revealThreshold: 72,
  fullSwipeRatio: 0.58,
  settleDuration: SPRINGS.snappy.duration,
  source: 'derived from SPRING_PHYSICS.snappy (340/22)',
} as const;

/** `<fx-action-sheet>` — bottom sheet entry/exit on spatial spring. */
export const ACTION_SHEET_MOTION = {
  spring: PHASE7_PHYSICS.spatial,
  enterDuration: 0.46,
  enterEase: EASES.outQuart,
  exitDuration: DURATIONS.toastExit,
  exitEase: 'power2.in',
  dragDismissRatio: 0.32,
  flickVelocity: 0.45,
  source: 'derived from SPRING_PHYSICS.spatial (170/22) + DURATIONS.toastExit',
} as const;

/** `<fx-pull-to-refresh>` — rubber-band overscroll damping & return spring. */
export const PULL_REFRESH_MOTION = {
  dampingFactor: 0.45,
  resistancePivot: 240,
  threshold: 64,
  restingRefreshHeight: 52,
  spring: PHASE7_PHYSICS.spatial,
  source: 'derived from SPRING_PHYSICS.spatial (170/22)',
} as const;

/** `<fx-carousel>` — control button press feedback on snappy spring. */
export const CAROUSEL_MOTION = {
  spring: SPRINGS.snappy,
  pressScale: 0.94,
  controlDuration: DURATIONS.fast,
  ease: EASES.out,
  source: 'derived from SPRINGS.snappy (340/22)',
} as const;

/** Rubber-band pull distance for a raw downward pointer delta (px). */
export const computeRubberBandPull = (rawDelta: number): number => {
  if (rawDelta <= 0) return 0;
  const { dampingFactor, resistancePivot } = PULL_REFRESH_MOTION;
  return (rawDelta * dampingFactor) / (1 + rawDelta / resistancePivot);
};

/** GSAP vars for `<fx-action-sheet>` entry, flattened under reduced motion. */
export const actionSheetEnterVars = (): { duration: number; ease: string } =>
  reducedVars(ACTION_SHEET_MOTION.enterDuration, ACTION_SHEET_MOTION.enterEase);

/** GSAP vars for `<fx-action-sheet>` exit, flattened under reduced motion. */
export const actionSheetExitVars = (): { duration: number; ease: string } =>
  reducedVars(ACTION_SHEET_MOTION.exitDuration, ACTION_SHEET_MOTION.exitEase);

/** GSAP vars for `<fx-carousel>` control press, flattened under reduced motion. */
export const carouselControlVars = (): { duration: number; ease: string } =>
  reducedVars(CAROUSEL_MOTION.controlDuration, CAROUSEL_MOTION.ease);

/** SpringValue options for `<fx-drawer>` detent transitions. */
export const drawerDetentSpringOptions = (
  overrides: SpringValueOptions = {},
): SpringValueOptions => ({
  stiffness: DRAWER_DETENT_MOTION.spring.stiffness,
  damping: DRAWER_DETENT_MOTION.spring.damping,
  mass: DRAWER_DETENT_MOTION.spring.mass,
  restDelta: 0.5,
  restVelocity: 0.5,
  ...overrides,
});

/** SpringValue options for `<fx-swipe-row>` horizontal settle. */
export const swipeRowSpringOptions = (
  overrides: SpringValueOptions = {},
): SpringValueOptions => ({
  stiffness: SWIPE_ROW_MOTION.spring.stiffness,
  damping: SWIPE_ROW_MOTION.spring.damping,
  mass: SWIPE_ROW_MOTION.spring.mass,
  restDelta: 0.5,
  restVelocity: 0.5,
  ...overrides,
});

/** SpringValue options for `<fx-pull-to-refresh>` return spring. */
export const pullRefreshSpringOptions = (
  overrides: SpringValueOptions = {},
): SpringValueOptions => ({
  stiffness: PULL_REFRESH_MOTION.spring.stiffness,
  damping: PULL_REFRESH_MOTION.spring.damping,
  mass: PULL_REFRESH_MOTION.spring.mass,
  restDelta: 0.5,
  restVelocity: 0.5,
  ...overrides,
});

/* ================================================================== *
 * Phase 8 — Desktop Overlays, Trees & Bulk Actions
 *
 * Folded in from the temporary `motion-8a.ts` and `motion-8b.ts` sidecars
 * during the v1.3.0 post-merge integration pass.
 * ================================================================== */

export const POPOVER_MOTION = {
  offset: 6,
  scaleFrom: 0.96,
  enterSpring: SPRINGS.snappy,
  exitDuration: DURATIONS.fast,
  exitEase: EASES.outQuart,
  source: 'motion.ts · SPRINGS.snappy + DURATIONS.fast',
} as const;

export const popoverEnterVars = (): { duration: number; ease: string } =>
  reducedVars(POPOVER_MOTION.enterSpring.duration, POPOVER_MOTION.enterSpring.ease);

export const popoverExitVars = (): { duration: number; ease: string } =>
  reducedVars(POPOVER_MOTION.exitDuration, POPOVER_MOTION.exitEase);

export const SELECT_MOTION = {
  desktop: POPOVER_MOTION,
  sheetSpring: PHASE7_PHYSICS.spatial,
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
  reducedVars(SELECT_MOTION.sheetEnterDuration, SELECT_MOTION.sheetEnterEase);

export const selectSheetExitVars = (): { duration: number; ease: string } =>
  reducedVars(SELECT_MOTION.sheetExitDuration, SELECT_MOTION.sheetExitEase);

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
  reducedVars(CONFIRM_DIALOG_MOTION.enterSpring.duration, CONFIRM_DIALOG_MOTION.enterSpring.ease);

export const confirmExitVars = (): { duration: number; ease: string } =>
  reducedVars(CONFIRM_DIALOG_MOTION.exitDuration, CONFIRM_DIALOG_MOTION.exitEase);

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

export const BULK_BAR_MOTION = {
  spring: PHASE7_PHYSICS.tactile,
  springPreset: SPRINGS.tactile,
  enterY: 20,
  exitDuration: DURATIONS.fast,
  exitEase: EASES.outQuart,
  source: 'motion.ts + physics.ts · SPRING_PHYSICS.tactile (320/26)',
} as const;

export const TREE_VIEW_MOTION = {
  chevronRotateDeg: 90,
  chevronDuration: DURATIONS.fast,
  chevronEase: EASES.outQuart,
  branchDuration: DURATIONS.normal,
  branchEase: EASES.outQuart,
  source: 'motion.ts · DURATIONS.fast / DURATIONS.normal + EASES.outQuart',
} as const;

/** GSAP vars for the bulk bar exit envelope. */
export const bulkBarExitVars = (): { duration: number; ease: string } =>
  reducedVars(BULK_BAR_MOTION.exitDuration, BULK_BAR_MOTION.exitEase);

/** GSAP vars for the tree chevron 90deg rotation. */
export const treeChevronVars = (): { duration: number; ease: string } =>
  reducedVars(TREE_VIEW_MOTION.chevronDuration, TREE_VIEW_MOTION.chevronEase);

/** GSAP vars for nested tree branch expand/collapse. */
export const treeBranchVars = (): { duration: number; ease: string } =>
  reducedVars(TREE_VIEW_MOTION.branchDuration, TREE_VIEW_MOTION.branchEase);
