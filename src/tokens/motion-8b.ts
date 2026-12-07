/**
 * Read-only motion derivations for Batch 8B (Structured Data, Trees & Bulk Actions).
 *
 * Derives exclusively from Tier 0 presets in `./motion` and `./physics`
 * without mutating any shared preset objects.
 */

import { DURATIONS, EASES, SPRINGS, prefersReducedMotion } from './motion';
import { SPRING_PHYSICS } from './physics';

export const BULK_BAR_MOTION = {
  spring: SPRING_PHYSICS.tactile,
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

const flatVars = (
  duration: number,
  ease: string,
): { duration: number; ease: string } =>
  prefersReducedMotion()
    ? { duration: 0.001, ease: 'none' }
    : { duration, ease };

/** GSAP vars for the bulk bar exit envelope. */
export const bulkBarExitVars = (): { duration: number; ease: string } =>
  flatVars(BULK_BAR_MOTION.exitDuration, BULK_BAR_MOTION.exitEase);

/** GSAP vars for the tree chevron 90deg rotation. */
export const treeChevronVars = (): { duration: number; ease: string } =>
  flatVars(TREE_VIEW_MOTION.chevronDuration, TREE_VIEW_MOTION.chevronEase);

/** GSAP vars for nested tree branch expand/collapse. */
export const treeBranchVars = (): { duration: number; ease: string } =>
  flatVars(TREE_VIEW_MOTION.branchDuration, TREE_VIEW_MOTION.branchEase);
