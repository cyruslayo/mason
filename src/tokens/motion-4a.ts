/**
 * Phase 4 — Batch 4A motion presets (application chrome & navigation).
 *
 * Batch 4A ships no `.exode` references, so every constant here is an additive,
 * read-only derivation from the codified Motion DNA in `./motion`:
 * `SPATIAL_SPRING` (170/22) for large layout surfaces, `SPRINGS.tactile`
 * (320/26) for the gliding row / chevron travel, and `DURATIONS` / `EASES` for
 * the crisp overlay exits. No Tier 0 preset is renamed or re-valued.
 */

import {
  DIALOG_MOTION,
  DURATIONS,
  EASES,
  prefersReducedMotion,
  SPATIAL_SPRING,
  SPRINGS,
} from './motion';

export interface Motion4AVars {
  duration: number;
  ease: string;
}

const flattened = (seconds: number, ease: string): Motion4AVars =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

/* ------------------------------------------------------------------ *
 * <fx-command-palette>
 * The launcher panel is a large layout surface, so it enters on the calm
 * spatial spring (170/22) and exits crisply in 0.18 s. The active-row
 * highlight glides on the tactile control spring (320/26).
 * ------------------------------------------------------------------ */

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
export const commandPaletteEnterVars = (): Motion4AVars =>
  flattened(COMMAND_PALETTE_MOTION.enterDuration, COMMAND_PALETTE_MOTION.enterEase);

/** GSAP vars for the command-palette panel dismissal. */
export const commandPaletteExitVars = (): Motion4AVars =>
  flattened(COMMAND_PALETTE_MOTION.exitDuration, COMMAND_PALETTE_MOTION.exitEase);

/** GSAP vars for the active-row indicator glide. */
export const commandPaletteRowVars = (): Motion4AVars =>
  flattened(
    COMMAND_PALETTE_MOTION.rowSpring.duration,
    COMMAND_PALETTE_MOTION.rowSpring.ease,
  );

/* ------------------------------------------------------------------ *
 * <fx-navbar>
 * Scroll intensifies the darkroom backdrop blur and hairline border on a
 * short `power2.out` crossfade so the bar never pops.
 * ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ *
 * <fx-sidebar>
 * The rail itself is a large layout surface: width travels on the spatial
 * spring (170/22). Nested-group chevrons rotate on the tactile spring
 * (320/26); both collapse to a near-instant step under reduced motion.
 * ------------------------------------------------------------------ */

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
export const sidebarChevronVars = (): Motion4AVars =>
  flattened(
    SIDEBAR_MOTION.chevronSpring.duration,
    SIDEBAR_MOTION.chevronSpring.ease,
  );

/* ------------------------------------------------------------------ *
 * Header organisms
 * Page and section headers are static composition shells; they only need a
 * calm colour crossfade when density / border state changes.
 * ------------------------------------------------------------------ */

export const PAGE_HEADER_MOTION = {
  transitionDuration: DURATIONS.fast,
  transitionEase: 'power2.out',
  source: 'derived from DURATIONS.fast',
} as const;

export const SECTION_HEADER_MOTION = {
  transitionDuration: DURATIONS.fast,
  transitionEase: 'power2.out',
  source: 'derived from DURATIONS.fast',
} as const;
