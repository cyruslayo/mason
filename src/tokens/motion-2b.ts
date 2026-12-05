/**
 * Tier 0 motion tokens for the Selection & Feedback atoms (Batch 2B).
 *
 * Everything here is lifted from the keyframe tables in
 * `references/atoms-2b/checkbox.exode` and `references/atoms-2b/radio.exode`
 * (single-line JSON, parsed programmatically — see MOTION-NOTES.md). These are
 * intentionally kept in a sidecar file so integration can fold them into
 * `motion.ts` without touching the shared module in parallel worktrees.
 */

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
