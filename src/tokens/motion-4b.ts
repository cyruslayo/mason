/**
 * Phase 4 — Batch 4B (Data & Dashboard Powerhouses) motion presets.
 *
 * Batch 4B ships no new `.exode` references, so every preset here is an
 * additive, read-only derivation from the codified Motion DNA in
 * `src/tokens/motion.ts` (`SPRINGS.snappy`, `SPRINGS.tactile`,
 * `SPATIAL_SPRING`, `EASES`, `MOTION`). Nothing in Tier 0 is renamed or
 * re-valued.
 *
 * Every helper returns `{ duration, ease }` and collapses to `0.001s / none`
 * under `prefersReducedMotion()`, so state still changes while travel is
 * removed.
 */

import {
  EASES,
  MOTION,
  SPATIAL_SPRING,
  SPRINGS,
  prefersReducedMotion,
} from './motion';

export interface MotionVars {
  duration: number;
  ease: string;
}

const flat = (seconds: number, ease: string): MotionVars =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

const fromSpring = (preset: { duration: number; ease: string }): MotionVars =>
  flat(preset.duration, preset.ease);

/* ------------------------------------------------------------------ *
 * <fx-chart> — magnetic scrubbing crosshair.
 *
 * The soft magnetic glide re-uses the `160/14` spring input from
 * `javascript-magnetic-button.exode` (the same pair the pointer-magnetism
 * note in DESIGN.md calls out). Draw-in settles on `EASES.outQuart`.
 * ------------------------------------------------------------------ */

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

export const chartDrawVars = (): MotionVars =>
  flat(CHART_MOTION.drawDuration, CHART_MOTION.drawEase);

export const chartScrubVars = (): MotionVars =>
  flat(CHART_MOTION.scrubDuration, CHART_MOTION.scrubEase);

/* ------------------------------------------------------------------ *
 * <fx-activity-gauge> — concentric ring sweep.
 *
 * Calm large-surface spring (`SPATIAL_SPRING` 170/22) paired with an
 * `outQuart` settle, matching the accordion / dialog entry tier.
 * ------------------------------------------------------------------ */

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

export const gaugeSweepVars = (): MotionVars =>
  flat(GAUGE_MOTION.sweepDuration, GAUGE_MOTION.sweepEase);

/* ------------------------------------------------------------------ *
 * <fx-data-table> — sort / row / selection feedback.
 * ------------------------------------------------------------------ */

export const DATA_TABLE_MOTION = {
  sortSpring: SPRINGS.tactile,
  checkboxSpring: SPRINGS.snappy,
  /** Frosted row highlight flash on select (s). */
  rowFlash: 0.24,
  source: 'motion.ts · SPRINGS.tactile + SPRINGS.snappy',
} as const;

export const dataTableSortVars = (): MotionVars => fromSpring(DATA_TABLE_MOTION.sortSpring);

/* ------------------------------------------------------------------ *
 * <fx-filter-bar> — active filter chip pop.
 * ------------------------------------------------------------------ */

export const FILTER_BAR_MOTION = {
  chipSpring: SPRINGS.snappy,
  chipPopFrom: 0.9,
  source: 'motion.ts · SPRINGS.snappy',
} as const;

export const filterChipVars = (): MotionVars => fromSpring(FILTER_BAR_MOTION.chipSpring);

/* ------------------------------------------------------------------ *
 * <fx-bento-grid> / <fx-bento-tile> — proximity spotlight + hover lift.
 * ------------------------------------------------------------------ */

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

export const bentoLiftVars = (): MotionVars => fromSpring(BENTO_MOTION.liftSpring);
