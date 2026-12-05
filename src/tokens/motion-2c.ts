/**
 * Batch 2C motion tokens.
 *
 * Extracted verbatim from `references/atoms-2c/progress.exode` and
 * `references/atoms-2c/loader.exode`. Values are the reference artboard's own
 * numbers (a 248px track, 12px dots) expressed as ratios so components can
 * scale without re-deriving the feel.
 *
 * See `references/atoms-2c/MOTION-NOTES.md` for the full extraction table.
 */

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
