# Changelog

All notable changes to `mason-design-system` are documented in this file.

## [1.2.0] - 2026-12-07

### Added
- **9 Mobile & App Shell Components (117 total tags):**
  - Atom: `<fx-fab>` (floating action button with extended pill mode & speed dial).
  - Molecules: `<fx-list>`, `<fx-list-item>`, `<fx-swipe-row>`, `<fx-action-sheet>`, `<fx-pull-to-refresh>`.
  - Organisms: `<fx-app-shell>`, `<fx-bottom-nav>`, `<fx-carousel>`.
- **Upgraded Mobile APIs:** `<fx-navbar>` (`back-button`, `page-title`, `fx-back` event) and `<fx-drawer>` (`detents`, `detent`, `fx-detent-change` event for multi-detent bottom sheets).
- **Tree-Shakeable `mason-design-system/mobile` Subpath:** Curated 20-component mobile & adaptive app-shell slice (`src/entries/mobile.ts`) with exact transitive Shadow DOM dependencies and zero heavy desktop/editorial leakage.
- **`masonMobileCatalog` A2UI v0.9.1 Pack:** `MASON_MOBILE_CATALOG_ID = "https://mason.dev/a2ui/v0.9/mobile"` with 17 mobile-first primitives (`AppShell`, `BottomNav`, `MobileList`, `ActionSheet`, `Fab`, `Carousel`, `StatCard`, `TextField`, `CheckBox`, plus shared layout primitives), `MASON_MOBILE_EXAMPLE`, `createMasonMobileRenderers()`, and `registerMasonMobilePack()`.
- **Storybook & Explorer:** `Organisms/Mobile App Showcase` (`src/organisms/MobileShowcase.stories.ts`) and live Explorer previews for all 9 new components (117/117 verified links).

### Changed
- Consolidated Batch 7A & 7B motion sidecars into `src/tokens/motion.ts` under **Phase 7 — App Shells & Mobile Gestures** and added `box-sizing: border-box` to `stage()` in `src/atoms/story-utils.ts`.

## [1.1.2] - 2026-12-07

### Added
- DOM-free `mason-design-system/weaver/catalogs` subpath export (`src/weaver/catalogs-entry.ts`) exposing all 3 A2UI v0.9.1 catalogs, `MASON_THEME_SCHEMA`, golden examples, and `getMasonPrompt()` for pure-Node and edge runtimes.
- Permanent `node:test` suite under `tests/` covering pure-Node Weaver contracts, subpath bundle closure & leakage checks, static HTML-sink security hygiene, Agent Studio LLM streaming & 1-shot self-repair, and external TypeScript consumer `skipLibCheck: false` verification.
- `scripts/verify-pages-links.mjs` to verify `dist-pages/` integrity and all 108 Explorer-to-Storybook links.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) and test gates in `.github/workflows/pages.yml`.
- Package root `README.md`, `CHANGELOG.md`, and `LICENSE` (MIT).

### Changed
- Rewired `examples/agent-studio/server/*` to consume `mason-design-system/weaver/catalogs` directly and removed the duplicate `examples/agent-studio/server/catalogs.mjs`.
- Renamed `src/atoms/batch-2c-base.ts` -> `src/atoms/progress-base.ts` and `src/sections/batch-5b-utils.ts` -> `src/sections/section-utils.ts`.
- Untracked `.commandcode/` and removed unused starter files (`index.html`, `public/icons.svg`).

## [1.1.1] - 2026-12-07

### Fixed
- Accessibility, contrast, and design-principles remediation across components and Explorer/Studio mobile layouts.

## [1.1.0] - 2026-12-06

### Added
- Granular tree-shakeable subpath exports (`./kinetic`, `./icons`, `./atoms`, `./molecules`, `./organisms`, `./dashboard`, `./sections`, `./weaver`) and global `HTMLElementTagNameMap` augmentation.
- Mason Component Explorer (`site/`), Agent Studio (`examples/agent-studio/`), and unified GitHub Pages deployment.

## [1.0.0] - 2026-12-06

### Added
- Weaver A2UI v0.9.1 bridge (`mason-design-system/weaver`) with Core, Dashboard, and Editorial catalog packs, theme adapter, icon resolver, and verified examples.

## [0.7.0] - 2026-12-06

### Added
- Production library packaging with Vite ESM output, TypeScript declarations, `tokens.css`, and `icon-manifest.json`.

## [0.6.1] - 2026-12-06

### Added
- First-class `agentState` lifecycle, interruptible spring retrofits, and native scroll-driven animations (108 tags, 619 stories).

## [0.6.0] - 2026-12-06

### Added
- Kinetic core: interruptible springs, View Transitions (`fxTransition`), OKLCH materiality, and `<fx-shader-surface>`.

## [0.5.0] - 2026-12-06

### Added
- Tier 4 Page Sections integrated (107 registered tags).

## [0.4.0] - 2026-12-06

### Added
- Tier 3 Workspace Organisms integrated (90 registered tags).

## [0.3.0] - 2026-12-06

### Added
- Tier 2 Controls & Pickers integrated (73 registered tags).

## [0.2.1] - 2026-12-05

### Added
- 3-tier hybrid icon architecture (77 core, 7 brand, 2,506 self-hosted Lucide SVGs).

## [0.2.0] - 2026-12-05

### Added
- Unified Tier 2 Molecule library.

## [0.1.0] - 2026-12-05

### Added
- Tier 1 Atoms (36 atoms, 3 molecules, 217 live stories).
