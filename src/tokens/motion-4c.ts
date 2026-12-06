/**
 * Phase 4 — Batch 4C motion sidecar (Workflows, Feeds & AI Chat Organisms).
 *
 * None of the five organism references ship an `.exode` file, so every preset
 * below is an additive, read-only derivation from the codified Motion DNA in
 * `motion.ts` — `SPRINGS.snappy`, `SPRINGS.tactile`, `SPATIAL_SPRING`,
 * `ALERT_MOTION` and `EASES`. No Tier 0/1/2/3 preset is renamed or re-valued.
 *
 * Every helper flattens to `{ duration, ease }` and collapses to `0.001s /
 * none` under `prefersReducedMotion()`, so state still changes while the
 * travel is removed.
 */

import {
  ALERT_MOTION,
  DURATIONS,
  EASES,
  MOTION,
  SPATIAL_SPRING,
  SPRINGS,
  prefersReducedMotion,
  type MotionVars,
} from './motion';

const flatten = (seconds: number, ease: string): MotionVars =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

/* ------------------------------------------------------------------ *
 * <fx-stepper> — multi-step workflow indicator
 * ------------------------------------------------------------------ */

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
  flatten(STEPPER_MOTION.connectorSpring.duration, STEPPER_MOTION.connectorSpring.ease);

/** GSAP vars for the completed checkmark pop. */
export const stepperCheckVars = (): MotionVars =>
  flatten(STEPPER_MOTION.checkSpring.duration, STEPPER_MOTION.checkSpring.ease);

/* ------------------------------------------------------------------ *
 * <fx-activity-feed> — connected vertical timeline
 * ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ *
 * <fx-chat-thread> / <fx-message-bubble> — messaging workspace
 * ------------------------------------------------------------------ */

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
  flatten(CHAT_MOTION.jumpSpring.duration, CHAT_MOTION.jumpSpring.ease);

/** GSAP vars for a new message entry. */
export const chatMessageVars = (): MotionVars =>
  flatten(CHAT_MOTION.messageDuration, CHAT_MOTION.messageEase);

/* ------------------------------------------------------------------ *
 * <fx-inline-cta> — compact settings / upgrade callout
 * ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ *
 * <fx-split-pane> — draggable two-panel splitter
 * ------------------------------------------------------------------ */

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
  flatten(SPLIT_PANE_MOTION.gripSpring.duration, SPLIT_PANE_MOTION.gripSpring.ease);
