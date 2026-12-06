/**
 * Phase 5 — Batch 5A motion presets (Hero & Navigation sections).
 *
 * Read-only derivations from the codified Tier 0 DNA in `motion.ts`:
 * `SPATIAL_SPRING` (170/22) for the large overlay surfaces, `SPRINGS.tactile`
 * (320/26) for the gliding display links, `SPRINGS.snappy` (340/22) where a
 * control pops, `ALERT_MOTION` (0.22 s, `power2.in`) for the dismissible
 * announcement collapse, and `EASES.outQuart` for content that settles in.
 *
 * No Tier 0 preset is renamed or re-valued; every helper flattens to
 * `0.001 s / none` (or `0`) under `prefersReducedMotion()` so state still
 * changes while the travel is removed.
 */

import {
  ALERT_MOTION,
  DURATIONS,
  EASES,
  SPRINGS,
  SPATIAL_SPRING,
  prefersReducedMotion,
} from './motion';

export interface SectionMotionVars {
  duration: number;
  ease: string;
}

const flat = (seconds: number, ease: string): SectionMotionVars =>
  prefersReducedMotion() ? { duration: 0.001, ease: 'none' } : { duration: seconds, ease };

const fromSpring = (
  preset: { duration: number; ease: string },
  seconds?: number,
  ease?: string,
): SectionMotionVars => flat(seconds ?? preset.duration, ease ?? preset.ease);

/* ------------------------------------------------------------------ *
 * <fx-announcement-bar>
 * ------------------------------------------------------------------ */

/** Top release banner — height/opacity collapse before `fx-dismiss`. */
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

/* ------------------------------------------------------------------ *
 * <fx-hero>
 * ------------------------------------------------------------------ */

/** Above-the-fold hero — staggered kinetic entrance + optional scroll parallax. */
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

/* ------------------------------------------------------------------ *
 * <fx-editorial-menu>
 * ------------------------------------------------------------------ */

/** Flash-era full-screen overlay built on native `<dialog>`. */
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

/* ------------------------------------------------------------------ *
 * <fx-footer>
 * ------------------------------------------------------------------ */

/** Multi-column site footer — quiet hover crossfades only. */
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

/* ------------------------------------------------------------------ *
 * <fx-error-page>
 * ------------------------------------------------------------------ */

/** Full-bleed 404 / 500 / 403 / maintenance status section. */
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
