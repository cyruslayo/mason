# Mason Design System

Architecture specification for the bespoke, framework-free Atomic Design
System.

> **Sprint 1 status** — Tier 0 tokens and the first four Tier 1 atoms are
> implemented, documented in Storybook, and verified with `tsc --noEmit` and
> `npm run build-storybook`.
>
> **Sprint 2 status** — Tier 2 molecules (`<fx-tabs>`, `<fx-dropdown>`,
> `<fx-toast-stack>`) and the tactile `<fx-slider>` atom are implemented,
> documented in Storybook, and verified in headless Chrome (81 assertions
> covering motion, keyboard, top-layer stacking, timers and reduced motion).
>
> **Icon system (`v0.2.1-icons`)** — `<fx-icon>` upgraded to a 3-tier hybrid
> architecture: 77 built-in core glyphs, 7 brand marks, and 2,506 self-hosted
> lucide icons resolved lazily with fetch deduplication. See **Icon System**.
>
> **Phase 3 (`v0.3.0-controls`)** — 16 specialized controls from three parallel
> worktrees (3X groups & identity, 3Y pickers & multi-select, 3Z rich media &
> utilities) integrated into one library. **73 registered custom elements**
> (36 Tier 1 atoms + 37 Tier 2 molecules & specialized controls); all motion
> sidecars folded into `src/tokens/motion.ts`. See **Phase 3** sections below.
>
> **Phase 6B (`v0.6.1-kinetic-agentic`)** — first-class `agent-state` grammar
> (`src/tokens/agent-state.ts`) wired into the five core A2UI containers,
> interruptible `SpringValue` / `Spring2D` retrofits of `<fx-tabs>`,
> `<fx-pagination>`, `<fx-drawer>` and `<fx-chart>`, and progressive native
> `animation-timeline: scroll()/view()` on `<fx-article-layout>` and `<fx-hero>`.
> **108 tags** unchanged, **619 stories** (+1). See **Phase 6B** below.
>
> **Phase 6C-1 (`v0.7.0-package`)** — the library now publishes a real ESM
> package: Vite library mode (`dist/index.js`, `gsap` externalized),
> `tsc --emitDeclarationOnly` declarations (`dist/index.d.ts`, 124 files),
> copied `dist/tokens.css` and `dist/icon-manifest.json`, and a full `exports`
> map. Verified against a standalone external consumer (type-check + headless
> Chrome). See **Installation & Packaging** below.
>
> **v1.1.0 (`v1.1.0`)** — Granular tree-shakeable subpath exports
> (`./kinetic`, `./icons`, `./atoms`, `./dashboard`, `./molecules`, `./organisms`,
> `./sections`, `./weaver`) with idempotent `defineElements()` registration,
> decoupled Weaver pack registration (`53/108` tags), and global
> `HTMLElementTagNameMap` augmentations for all 108 `<fx-*>` tags.
>
> **v1.1.1 (`v1.1.1`)** — Accessibility, contrast & design-principles
> remediation: updated `--fx-accent` (`#4f46e5`), `--fx-ink-muted`, and
> OKLCH-derived text-safe semantic tokens (`--fx-accent-text`,
> `--fx-success-text`, `--fx-warning-text`, `--fx-danger-text`); added
> `<fx-shader-surface scrim="auto|strong|none">` adaptive contrast scrim &
> instant accent sync; added `<fx-hero heading-level="1|2">` and centered copy
> alignment; added `<fx-command-palette>` focus restoration, `<fx-search-input>`
> `:focus-within` ring, and `<fx-icon-button aria-pressed>` forwarding.
>
> **Agent Studio Browser Mock Mode (`/mason/studio/`)** — `examples/agent-studio/`
> now shares browser-safe A2UI v0.9.1 scenarios (`shared/mock-scenarios.mjs`)
> with an in-browser `ReadableStream` SSE adapter (`src/browser-mock-fetch.ts`),
> booting directly in static GitHub Pages builds (`VITE_STUDIO_STATIC=true`,
> `?mode=browser`, `?delay=ms`) with zero `/api/health` 404s and clean subpath
> Lucide icon resolution.
>
> **Phase 7 (`v1.2.0`) — App Shells & Mobile Core Pack (117 tags):**
> - **9 new components:** `<fx-fab>` (Atom); `<fx-list>`, `<fx-list-item>`, `<fx-swipe-row>`, `<fx-action-sheet>`, `<fx-pull-to-refresh>` (Molecules); `<fx-app-shell>`, `<fx-bottom-nav>`, `<fx-carousel>` (Organisms).
> - **Upgraded mobile APIs:** `<fx-navbar>` adds `back-button`, `page-title`, and `fx-back` event; `<fx-drawer side="bottom">` adds `detents`, `detent`, and `fx-detent-change` for multi-detent snap sheets.
> - **Tree-shakeable `mason-design-system/mobile`:** 20-component curated mobile vertical slice (+ 5 transitive Shadow DOM deps) excluding heavy desktop/editorial components.
> - **`masonMobileCatalog` (`https://mason.dev/a2ui/v0.9/mobile`):** 4th A2UI v0.9.1 pack with `AppShell`, `BottomNav`, `MobileList`, `ActionSheet`, `Fab`, `Carousel`, `StatCard`, `TextField`, `CheckBox`, `MASON_MOBILE_EXAMPLE`, `createMasonMobileRenderers()`, and `registerMasonMobilePack()`.
> - **Motion consolidation:** Phase 7 motion tokens (`BOTTOM_NAV_MOTION`, `FAB_MOTION`, `APP_SHELL_MOTION`, `DRAWER_DETENT_MOTION`, `SWIPE_ROW_MOTION`, `ACTION_SHEET_MOTION`, `PULL_REFRESH_MOTION`, `CAROUSEL_MOTION`) live in `src/tokens/motion.ts`.
>
> **Phase 8 (`v1.3.0`) — Desktop Power Primitives & 5 Full Page Templates (123 tags):**
> - **6 new components:** `<fx-popover>`, `<fx-select>`, `<fx-confirm-dialog>` (plus Promise-based `confirmDialog(options)` helper), `<fx-description-list>`, `<fx-bulk-bar>` (Molecules); `<fx-tree-view>` (Organism).
> - **Upgraded Date Picker:** `<fx-date-picker mode="range" presets>` adds range selection with presets (`fx-range-change` event).
> - **Updated `mason-design-system/dashboard`:** 28 curated dashboard components (+ 21 transitive Shadow DOM dependencies) including all 6 Phase 8 primitives while excluding unrelated heavy tags (`fx-video-player`, `fx-qr-code`, `fx-rich-text-editor`, `fx-kanban-board`, `fx-gallery`, `fx-hero`, `fx-shader-surface`).
> - **5 Copy-Ready Full Page Templates (`#/templates` & Storybook `Templates/Page Templates`):** `SaaS App Shell`, `Mobile PWA`, `Workspace Settings`, `Auth & Onboarding`, and `AI Agent Workspace`.
> - **Motion consolidation:** Phase 8 motion tokens (`POPOVER_MOTION`, `SELECT_MOTION`, `CONFIRM_DIALOG_MOTION`, `BULK_BAR_MOTION`, `TREE_VIEW_MOTION`, `shakeConfirmAction`) live in `src/tokens/motion.ts`.
>
> **v1.4.0 (`v1.4.0`) — Agent-First Developer Experience:**
> - **Build-Time Manifests:** `dist/custom-elements.json` (`1.0.0`, 123 tags), `dist/tokens.json`, `dist/migration-map.json` (6-ecosystem crosswalk), and `dist/llms.txt` generated automatically during `npm run build`.
> - **Zero-Dependency `mason` CLI:** `mason init`, `mason info`, `mason map`, `mason audit [--strict]`, and `mason skills install`.
> - **4 Portable Agent Skills (`skills/`):** `mason-migrate`, `mason-build`, `mason-mobile`, and `mason-weaver`.
> - **Zero-Runtime React JSX Types (`mason-design-system/react`):** `FxIntrinsicElements` for all 123 `<fx-*>` tags + `onFxEvent()`.
>
> **v1.4.1 (`v1.4.1`) — Built-In Zero-Dependency Stdio MCP Server & `.mcp.json` Integration:**
> - **Stdio MCP Server (`npx mason-design-system mcp`):** Zero-dependency newline-delimited JSON-RPC 2.0 server (`cli/mcp/`) exposing **6 tools** (`search_components`, `get_component`, `get_tokens`, `get_template`, `map_from_library`, `audit_workspace`), **4 resources** (`mason://llms.txt`, `mason://custom-elements`, `mason://tokens`, `mason://migration-map`), and **4 prompts** (`mason-migrate`, `mason-build`, `mason-mobile`, `mason-weaver`).
> - **Enriched Template Manifests:** `dist/custom-elements.json` embeds `htmlSnippet`, `esmSnippet`, and `subpaths` for all 5 Full Page Templates.
> - **Non-Destructive `.mcp.json` Wiring:** `mason init` merges `mcpServers.mason` into `.mcp.json` (with `--no-mcp` opt-out), and `mason mcp --print-config` prints client configs.
>
> **v1.4.2 (`v1.4.2`) — Pre-Publish Hardening, Dual `bin` Alias & Provenance Workflow:**
> - **Dual `bin` Alias & npm Metadata:** `package.json` exposes both `mason` and `mason-design-system`, removes `"private": true`, adds repository/homepage/bugs/engines/publishConfig/keywords, and excludes `dist/**/*.map` from published tarballs.
> - **Cold Tarball Install Test (`tests/tarball.test.mjs`):** Verifies `.tgz` hygiene, isolated `npm install`, dual `.bin` shims, stdio MCP `get_template`/`audit_workspace`, and subpath export resolution.
> - **Provenance Release Pipeline (`.github/workflows/publish.yml`):** Tag-triggered (`v*`) & `workflow_dispatch` (`dry_run`) workflow with version-tag gate, full CI verification, and `npm publish --provenance --access public`.

---

## Stack

- Plain HTML, no framework, no runtime UI library
- Modern CSS themed entirely through `--fx-*` custom properties
- TypeScript native Web Components / Custom Elements with Shadow DOM
- GSAP for Flash-style kinematic motion
- Web Audio API (procedural, zero-asset) for optional UI micro-sound

### Install note

This repository's environment sets `NODE_ENV=production` globally. npm skips
`devDependencies` whenever `NODE_ENV` is `production`, so any install that may
touch dev-only packages (Storybook, TypeScript, Vite) must opt back in
explicitly:

```bash
npm install --include=dev
```

`gsap` is a runtime dependency and installs with a plain `npm install`.
Howler is no longer used — audio is synthesised at runtime, so there are no
audio assets to load or bundle.

### Installation & Packaging

The library ships as a single ESM bundle plus its type declarations, a standalone
token sheet, and the icon manifest. Importing the package registers every
`<fx-*>` element as a side effect, so one import is the whole setup:

```ts
import 'mason-design-system/tokens.css';
import {
  registerAll,      // also runs automatically on import; safe to call again
  FxButton,
  FxChart,
  createSpring,
  fxTransition,
  syncAgentState,
  registerLucideLibrary,
} from 'mason-design-system';

// Idempotent: every custom element is already defined on module load.
registerAll();

// Self-host lucide marks, then use `lucide:*` names offline.
registerLucideLibrary('/icons/lucide');
```

Optional deep import — the icon manifest, for tooling that needs to validate
names without loading any SVG:

```ts
import iconManifest from 'mason-design-system/icons/manifest' with { type: 'json' };
// iconManifest → { core: string[], brand: string[], lucide: string[] }
```

The token sheet is a stylesheet, so import it for its side effect
(`import 'mason-design-system/tokens.css'`) rather than as a module value.

Packaging contract:

| Entry | Path | Notes |
| --- | --- | --- |
| ESM bundle | `dist/index.js` | `gsap` is externalized; the consumer's GSAP is reused |
| Types | `dist/index.d.ts` | emitted by `tsc -p tsconfig.build.json` (no bundler plugin) |
| Tokens | `dist/tokens.css` | authored source, copied verbatim via `scripts/copy-dist-assets.mjs` |
| Icon manifest | `dist/icon-manifest.json` | `core` / `brand` / `lucide` name arrays |

`sideEffects` preserves `*.css` and the auto-registering entry bundles
(`dist/index.js`, `dist/icons/index.js`, `dist/atoms/index.js`,
`dist/molecules/index.js`, `dist/organisms/index.js`,
`dist/dashboard/index.js`, `dist/sections/index.js`) because custom-element
registration is side-effectful and must never be tree-shaken away. Build with
`npm run build` (`build:js` → `build:types` → `build:assets`); `dist/` is
gitignored.

#### Granular Subpath Exports & Bundle Budgets

Single-purpose apps can import focused entry points instead of the full
108-component bundle. Every component subpath transitively registers the exact
`<fx-*>` tags composed in its Shadow DOM via `defineElements()` (`src/registry.ts`):

| Subpath | Entry File | Registered Tags | Reachable Chunks | Total Raw (kB) | Total Gzipped (kB) |
| --- | --- | ---: | ---: | ---: | ---: |
| `mason-design-system` | `dist/index.js` | 108 | 37 | 966.88 | 256.37 |
| `mason-design-system/kinetic` | `dist/kinetic/index.js` | 0 | 3 | 37.98 | 13.29 |
| `mason-design-system/icons` | `dist/icons/index.js` | 1 | 4 | 44.80 | 16.07 |
| `mason-design-system/atoms` | `dist/atoms/index.js` | 37 | 20 | 250.05 | 77.64 |
| `mason-design-system/dashboard` | `dist/dashboard/index.js` | 40 | 20 | 391.87 | 109.90 |
| `mason-design-system/molecules` | `dist/molecules/index.js` | 51 | 20 | 453.31 | 125.72 |
| `mason-design-system/organisms` | `dist/organisms/index.js` | 42 | 17 | 389.07 | 104.06 |
| `mason-design-system/sections` | `dist/sections/index.js` | 47 | 17 | 367.89 | 96.69 |
| `mason-design-system/weaver` | `dist/weaver/index.js` | 53 | 23 | 490.17 | 135.23 |
| `mason-design-system/weaver/catalogs` | `dist/weaver/catalogs.js` | 0 | 2 | 19.58 | 6.30 |

#### TypeScript `HTMLElementTagNameMap`

Importing any component entry (or the root `mason-design-system` package)
augments global `HTMLElementTagNameMap`, giving `document.createElement('fx-*')`
and `document.querySelector('fx-*')` full class typing with zero casts:

```ts
import 'mason-design-system/dashboard';
import type { FxChart, FxDataTable } from 'mason-design-system/dashboard';

const chart: FxChart = document.createElement('fx-chart');
const table: FxDataTable | null = document.querySelector('fx-data-table');
```

---

## Aesthetic Rules

### Precision Darkroom (the static layer)

The default canvas is obsidian, not black. Surfaces sit on a near-black base
with a slight lift per elevation step, and separation comes from **1px
translucent hairlines** rather than heavy shadows or bright fills.

Rules:

1. **Four planes only.** `--fx-surface` → `--fx-surface-elevated` →
   `--fx-surface-hover`, plus the page itself. Never invent a fifth grey.
2. **Hairlines, not borders.** Every divider is `1px` of `--fx-border`
   (`rgba(255,255,255,0.08)` in dark). `--fx-border-strong` is reserved for
   interactive edges that must be legible at rest.
3. **One accent.** `--fx-accent` (`#5e6ad2`) is the only chromatic voice.
   `--fx-accent-glow` exists for kinetic feedback, never for static decoration.
4. **Ink restraint.** Body ink is `--fx-ink`; anything secondary is
   `--fx-ink-muted`. Never introduce a third text colour for hierarchy — use
   weight and size instead.
5. **Top-edge sheen.** Elevated interactive surfaces carry a 1px inset
   highlight (the `--fx-sheen` gradient) so they read as physical, lit objects.
6. **Tabular numerals everywhere.** All numeric UI uses
   `font-variant-numeric: tabular-nums` so values never jitter as they change.
7. **Cool light, not cream.** The light theme is a crisp cool-gray/white
   (`#fcfcfd` / `#ffffff` / `#f2f3f5`) with deep charcoal ink — the same design
   with the lights on, not a different brand.

### Kinetic Flash (the motion layer)

Motion is *tactile*, never decorative. Every movement should imply mass: things
compress when pressed, overshoot slightly when released, and settle rather than
snap.

Rules:

1. **Spring, don't linear.** Reaching for a spring preset beats a hand-written
   tween. Springs come from `SPRINGS` in `src/tokens/motion.ts`.
2. **Squash and stretch is directional.** The toggle thumb widens along its
   travel axis (`scaleX` only). Never scale both axes to fake weight.
3. **Amplitude is small.** Hover is `1.03`. Press is `0.95`. Anything beyond
   `1.05` reads as a toy.
4. **Sound is a garnish.** Micro-clicks peak below ~0.05 gain. If a user
   notices the sound without looking for it, it is too loud.
5. **Reduced motion is a first-class state.** `prefersReducedMotion()` flattens
   springs to a near-instant step and mutes procedural audio. State still
   changes; only the travel is removed.

---

## Atomic Design Conventions

| Layer     | Directory         | Purpose                          | May import from        |
| --------- | ----------------- | -------------------------------- | ---------------------- |
| Tokens    | `src/tokens/`     | Design tokens (CSS + TS)         | nothing                |
| Atoms     | `src/atoms/`      | Indivisible UI elements          | Tokens                 |
| Molecules | `src/molecules/`  | Small composed groups            | Tokens, Atoms          |
| Organisms | `src/organisms/`  | Complex composed sections        | Tokens, Atoms, Molecules |
| Templates | `src/templates/`  | Page-level layout compositions   | everything below       |

Conventions enforced in Sprint 1:

- **One element, one file.** `src/atoms/fx-button.ts` defines exactly one
  Custom Element and registers it.
- **No cross-atom imports.** Atoms never know about each other; composition is
  the job of molecules.
- **Attributes are the public API.** State is read from and written to
  attributes (`checked`, `error`, `disabled`, …) so markup stays declarative and
  SSR-friendly.
- **Events bubble and compose.** Public events (`fx-change`, `fx-input`,
  `fx-copy`) are `bubbles: true, composed: true` so they escape the shadow root.
- **Registration is idempotent.** Every module guards with
  `if (!customElements.get(tag))` so HMR reloads never throw. The single
  registry lives in `src/index.ts` (`ELEMENTS` + `registerCustomElements()`),
  which every atom module and story imports.
- **Stories mirror structure.** Storybook titles follow `Atoms/<Name>`,
  `Tokens/Overview`, and later `Molecules/<Name>`.

### The `src/atoms/base.ts` house rule

`FxElement.attributeChangedCallback(name, oldValue, newValue)` **short-circuits
when `oldValue === newValue`** before calling `sync()`. This is what keeps
reflective, attribute-mirroring components loop-free: a component's `sync()`
writes normalised state back onto its own observed attributes, and without the
guard that write would synchronously re-enter `sync()` and recurse.

Two complementary guards enforce the rule:

1. **`oldValue === newValue` early-return** in `attributeChangedCallback` (see
   `src/atoms/base.ts`). Even a no-op `setAttribute(name, sameValue)` re-fires
   the callback in the platform, so the identity check is the safety net.
2. **`setAttr(element, name, value)`** in `src/atoms/form-utils.ts` — a guarded
   writer that only calls `setAttribute` when the value actually differs:

   ```ts
   export const setAttr = (element: Element, name: string, value: string): void => {
     if (element.getAttribute(name) !== value) element.setAttribute(name, value);
   };
   ```

Components should prefer `setAttr(this, …)` over a raw `setAttribute` whenever
they mirror state back onto an observed attribute. `FxBatch2CElement`
(`src/atoms/progress-base.ts`) re-states the same `oldValue === newValue` check
and forwards the arguments to `super`, so the Batch 2C atoms inherit the guard
explicitly.

### Engineering house rules (proven across Phase 3)

These five rules were each discovered by a real defect in the Phase 3 controls
and are now non-negotiable conventions for every component:

1. **Scope Popover `display` to `:popover-open`.** Never put a bare `display`
   rule on a `popover` element. The UA stylesheet applies `display: none` while
   the popover is closed, and any author `display: block` would override it and
   leave the closed popover visible. Always write the rule as
   `:host(:popover-open) .panel { display: block; }` (or the equivalent
   `[popover]:popover-open`), so author CSS only wins while the popover is open.

2. **Declare `[hidden] { display: none !important; }` when mixing author
   `display` rules with `[hidden]`.** The HTML `hidden` attribute is defined as
   `display: none` at UA level, which any author `display: flex/grid/…` rule
   silently beats. Any component that sets `el.hidden = true` on a node it also
   styles with `display` must ship an explicit
   `[hidden] { display: none !important; }` reset so the attribute keeps working.

3. **Repaint interactive grids/calendars/tables in place.** Never rebuild the
   DOM on selection. Replacing nodes detaches focus, so the next keystroke is
   lost and screen-reader position resets. Update classes/`aria-*`/text on the
   existing nodes instead, keeping the focused element mounted (the calendar and
   the multi-select list do this).

4. **Guard `composedPath()` entries with `node instanceof Node` before calling
   `contains()`.** In a shadow-root event, `composedPath()` can include the
   `Window` and `Document` pseudo-nodes, and calling `el.contains(window)` throws
   `TypeError`. Filter the path first:
   `event.composedPath().filter((n): n is Node => n instanceof Node)`.

5. **Never shadow native `Element` / `HTMLElement` properties or methods on a
   custom element class.** `HTMLElement` already defines `remove()`, `hidden`,
   `title`, `slot`, `scroll()`, `prefix`, `toggle`, etc. Declaring a same-named
   accessor or method on a subclass either collides at runtime (the platform's
   method silently wins or is clobbered) or fails `CustomElementConstructor`
   typing outright — a class whose instance shape contradicts `HTMLElement` is no
   longer assignable to `customElements.define()`. Always choose a distinct
   property name (`show()` not `open()`, `collapse()` not `remove()`,
   `collapsed` not `hidden`, `itemPrefix` not `prefix`), and route the native
   behaviour through the real API (`super.remove()`, the `hidden` attribute) when
   it is genuinely needed.

---

## Shadow DOM + CSS Custom Property Theming Contract

Atoms are `HTMLElement` subclasses that call
`attachShadow({ mode: 'open' })`. This creates a hard boundary, so the contract
must be explicit.

### 1. Theming flows one way: in through custom properties

Components **never** read a hard-coded colour. Every visual decision resolves
through a `--fx-*` token with a literal fallback:

```css
background: var(--fx-surface-elevated, #121316);
color: var(--fx-ink, #f7f8f8);
border: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
```

Custom properties inherit through shadow boundaries, so a host page sets
`data-theme` (or overrides a token directly) and every atom follows with no
JavaScript involved.

### 2. Private custom properties use the `--_` prefix

Internal computed values (`--_height`, `--_padding`, `--_font-size`,
`--_ring-x`) are namespaced with a leading underscore. They are implementation
detail: never document them, never rely on them downstream, and never let them
collide with the public `--fx-*` surface.

### 3. Public styling hooks are `::part()`

Structural nodes carry `part` attributes (`part="button"`, `part="track"`,
`part="thumb"`, `part="input"`, `part="label"`). Consumers that need to reach
past the token layer use `::part()` rather than piercing the shadow root:

```css
fx-button::part(button) {
  letter-spacing: 0.02em;
}
```

### 4. Animation targets shadow nodes, never document nodes

GSAP is imported directly inside the atom module and targets nodes obtained
from `this.root.querySelector(...)`. There is no global selector, no
`document.querySelector`, and no animation registered at the document level —
so multiple instances never fight over the same tween.

### 5. Attribute → render is unidirectional

`attributeChangedCallback` calls the single `sync()` method. `sync()` reads
attributes, then writes DOM properties and internal attributes. Handlers call
`sync()` only via `setAttribute` / `toggleAttribute`, so there is exactly one
path from state to pixels.

### 6. Accessibility survives the boundary

- Native `<button>` and `<input>` live inside the shadow root, so focus,
  `:focus-visible`, and form semantics behave normally.
- Labels and helper text are wired with `for`/`id` and re-pointed through
  `aria-labelledby`, because ids do not cross shadow boundaries.
- `role="switch"` + `aria-checked` on the toggle; `aria-invalid` +
  `aria-errormessage` on the input; `aria-busy` on a loading button.
- The focus ring is `--fx-ring`, a two-stop shadow (surface gap + accent glow)
  that reads on both themes.

---

## Extracted Motion DNA

All values below were read from the `.exode` JSON in `references/sprint-1/`.
Where a reference shipped an explicit spring (`stiffness` / `damping`), those
numbers are quoted verbatim. Where it shipped only keyframes, the equivalent
spring is noted as *keyframe-derived* and the keyframe timings are preserved.

### Spring parameters

| Reference file | Spring input | `stiffness` | `damping` | `mass` | Used for |
| --- | --- | --- | --- | --- | --- |
| `spring-button.exode` | `stiffness` / `damping` | **340** | **22** | 1 | Press + release scale (`SPRINGS.snappy`) |
| `spring-shake.exode` | `Spring stiffness/damping` | **320** | **26** | 1 | Field focus settle |
| `spring-shake.exode` | `Shake stiffness/damping` | **450** | **12** | 1 | Error shake (`SPRINGS.shake`) |
| `toggle.exode` | keyframe-derived | **320** | **26** | 1 | Thumb travel (`SPRINGS.tactile`) |
| `day-night.exode` | `Spring stiffness/damping` | **320** | **26** | 1 | Day/night knob |
| `icon-sun-moon.exode` | `Spring stiffness/damping` | **320** | **26** | 1 | Sun/moon knob |
| `javascript-magnetic-button.exode` | `spring(S,'x',…,160,14)` | **160** | **14** | 1 | Pointer magnetism offset |
| `javascript-magnetic-button.exode` | `spring(S,'sc',…,300,18)` | **300** | **18** | 1 | Magnetic button scale (`SPRINGS.elastic`) |

> `spring-button.exode` clamps live input to `k ∈ [60,720]`, `c ∈ [4,60]`;
> `spring-shake.exode` to `k ∈ [40,900]`, `c ∈ [4,80]` (shake `k ∈ [50,1500]`,
> `c ∈ [1,80]`); the toggle widgets to `k ∈ [20,1200]`, `c ∈ [2,90]`. Defaults
> above are the shipped values, not the clamp centres.

### Timing durations

| Reference file | Animation | Duration |
| --- | --- | --- |
| `button.exode` | Button press | **0.34 s** (dip at `0.08 s`) |
| `button.exode` | Button hover in | **0.30 s** |
| `button.exode` | Button hover out | **0.20 s** |
| `button.exode` | Loading on / Loading off | **0.34 s** / **0.42 s** |
| `button.exode` | Spinner (looping) | **0.80 s** per revolution |
| `copy-button.exode` | Confirm (full cycle) | **1.70 s** |
| `copy-button.exode` | Copy hover in / hover out | **0.26 s** / **0.20 s** |
| `copy-button.exode` | Copy press | **0.34 s** |
| `toggle.exode` | Switch on | **0.70 s** |
| `toggle.exode` | Switch off | **0.46 s** |
| `toggle.exode` | Toggle hover in / hover out | **0.24 s** / **0.20 s** |

Mapped into `DURATIONS`: `instant 0.08`, `fast 0.20`, `normal 0.34`.

### Scale / squash-and-stretch ratios

| Reference file | Target | Motion |
| --- | --- | --- |
| `button.exode` | whole button | hover `1 → 1.03`; press `1.03 → 0.95` @ `0.08 s` → `1.03` @ `0.34 s` |
| `copy-button.exode` | whole button | hover `1 → 1.03`; press `1.03 → 0.95` @ `0.08 s` |
| `copy-button.exode` | copy icon | `1 → 0.6` (shrink out), `0.6 → 1` (spring pop back) |
| `toggle.exode` | thumb (`scaleX` only) | width `38 → 55.1 → 38` = **1.45×** squash at `t = 0.16 s` |
| `toggle.exode` | thumb hover | `1 → 1.06` over `0.24 s` |
| `toggle.exode` | focus ring | `scale 1 → 1.9`, opacity `0 → 0.7 → 0` |
| `spring-button.exode` | press deformation | `scaleX ×(1 + press·0.055)`, `scaleY ×(1 − press·0.04)` |

### Pointer-magnetism offsets

| Reference file | Parameter | Value |
| --- | --- | --- |
| `javascript-magnetic-button.exode` | `strength` | **0.35** of pointer offset |
| `javascript-magnetic-button.exode` | attraction radius | `170 · unit` |
| `javascript-magnetic-button.exode` | label multiplier | `1.6×` the body offset, clamped to ±12 % width / ±15 % height |
| `spring-button.exode` | tilt | offset ÷ (half + 40) × `3.2 u` (x), `2.4 u` (y), eased at `dt·9` |
| `javascript-magnetic-button.exode` | press scale | `0.94` inside, `1.04` hovered |

Atoms implement magnetism at `0.35 × 0.8 = 0.28` of the pointer offset so the
button leans without detaching from its layout box.

### State transitions

| Reference file | States |
| --- | --- |
| `button.exode` | `rest → in` (hover) → `out` (leave) → `in`; any → `press A ⇄ press B`; `loading off → on → back off` |
| `copy-button.exode` | `idle → play A ⇄ play B` (confirm replays); `rest → in → out → in`; any → `press A ⇄ press B` |
| `toggle.exode` | `off → on → back off → on`; `rest → in → out → in` |
| `spring-shake.exode` | `idle → error` (kick `14 px`) → settle; `focused`/`valid`/`submitted` driven |
| `day-night.exode` / `icon-sun-moon.exode` | single `checked` boolean drives the whole transition |

### Error-shake envelope (`spring-shake.exode`)

Distance **14 px**, stiffness **450**, damping **12**. Implemented as a damped
harmonic decay with preserved keyframe proportions:

```
+14px  →  −10.9px  →  +7.7px  →  −4.8px  →  +2.2px  →  0
```

---

## Extracted Motion DNA — Sprint 2

Read from `references/sprint-2/*.exode`. `Toast.exode` ships as a ZIP container
holding `document.json`; its animation tracks were parsed out of that file.

### Spring parameters

| Reference file | Spring input | `stiffness` | `damping` | `mass` | Preset |
| --- | --- | --- | --- | --- | --- |
| `dd-spring.exode` | `Spring Drop · Spring stiffness/damping` | **320** | **26** | 1 | `SPRINGS.drop` |
| `heat-fill.exode` | `Heat Shift Fill · Spring stiffness/damping` | **320** | **26** | 1 | `SPRINGS.slide` |
| `Toast.exode` | keyframe-derived (`0.46 s` travel settle) | **320** | **26** | 1 | `SPRINGS.toast` |
| `tab-bar.exode` | keyframe-derived (reuses the tactile thumb spring) | **320** | **26** | 1 | `SPRINGS.tactile` |

> Both widgets clamp live input to `k ∈ [20,1200]`, `c ∈ [2,90]`; the shipped
> default is 320/26. The tab bar itself ships no spring — only the pointer
> `applyState` clips below — so its pill settles on the existing
> `SPRINGS.tactile`, keeping Sprint 1 presets untouched.

### Timing durations

| Reference file | Animation | Duration |
| --- | --- | --- |
| `tab-bar.exode` | Tab pointer-down scale (`EaseOutCubic`) | **0.14 s** (`DURATIONS.tabPress`) |
| `tab-bar.exode` | Tab pointer-up / leave release (`EaseOutBack`) | **0.38 s** (`DURATIONS.tabRelease`) |
| `dd-spring.exode` | Menu reveal | **0.46 s** (`DURATIONS.dropOpen`) |
| `dd-spring.exode` | Menu dismissal (deliberately faster) | **0.18 s** (`DURATIONS.dropClose`) |
| `Toast.exode` | Enter — opacity lands `0.16 s`, transform settles `0.46 s`, clip ends `0.56 s` | **0.56 s** (`DURATIONS.toastEnter`) |
| `Toast.exode` | Exit — opacity `0 → 0.2 s`, full envelope | **0.22 s** (`DURATIONS.toastExit`) |
| `Toast.exode` | Tick stroke draw (`stroke.trimEnd` `0.24 → 0.56 s`) | **0.32 s** of draw |
| `heat-fill.exode` | Thumb tracking (spring settle) | spring, not clocked |

### Scale / stretch ratios

| Reference file | Target | Motion |
| --- | --- | --- |
| `tab-bar.exode` | Tab press | `1 → 1.06` (narrow tabs) / `1 → 1.08` (padded tabs), release on `EaseOutBack` |
| `tab-bar.exode` | Active pill (derived) | horizontal lens to **1.16×** at full travel, velocity-scaled by `travel / pillWidth` |
| `dd-spring.exode` | Menu | `scaleY 0.94 → 1` with `translateY 8 → 0`, origin on the anchored edge |
| `dd-spring.exode` | Option stagger | **28 ms** per option, entry from `translateY 4 px` |
| `Toast.exode` | Toast enter | `scale 0.92 → 1`, `y` travel **18 px** (reference `66 → 48`) over `0.46 s` |
| `Toast.exode` | Toast exit | `scale 1 → 0.95`, reversed travel, `0.22 s` |
| `Toast.exode` | Badge | `scale 0.4` held to `0.12 s`, then `0.4 → 1` by `0.5 s` |
| `heat-fill.exode` | Thumb drag | `scaleX 1.12 / scaleY 0.94` (directional squash only) |
| `heat-fill.exode` | Thumb hover | `1 → 1.06` |

### Tab-bar geometry notes

`tab-bar.exode` is a liquid-glass artboard, not a motion clip: a 999 px-radius
bar with 4 px padding and four tabs whose label widths (Home 32, New 26,
Radio 31, Library 43 at 10 px Inter/600) are all different. That unequal-width
reality is why the indicator is measured from `getBoundingClientRect()` per tab
rather than derived from a fixed track division.

### Audio shape (Sprint 2, derived)

No reference ships audio, so cues follow the motion grammar: a `playTick()`
contact on tab travel, menu open and slider step; `playSuccess()` on a success
toast; `playError()` on a danger toast. All peaks stay under `0.05` gain.

---

## Extracted Motion DNA — Batches 2B / 2C / 2D

Folded in from the per-batch extraction notes under `references/atoms-2b`,
`references/atoms-2c`, and `references/atoms-2d` during the post-merge
integration pass. All constants now live in `src/tokens/motion.ts` (the
temporary `motion-2b/2c/2d` sidecars were deleted).

### Selection & feedback (2B) — `checkbox.exode`, `radio.exode`

`CHECKBOX_MOTION` and `RADIO_MOTION`. Springs reuse the shared presets:
`SPRINGS.snappy` for the checkbox box pop, `SPRINGS.elastic` for the radio dot.

| Property | Value | Source |
| --- | --- | --- |
| Check-on duration | 0.38 s | `anim_check_on.duration` |
| Box fill pop | scale `0.4 → 1` over 0.32 s, opacity `0 → 1` by 0.12 s | `box_on` |
| Tick stroke draw | `trimEnd 0.002 → 1` over 0.28 s, starting at 0.10 s | `tick.style.stroke.trimEnd` |
| Check-off duration | 0.20 s; box `1 → 0.4` | `anim_check_off` |
| Hover in / out | box opacity `0.32 → 0.6` / `0.6 → 0.32` over 0.18 s / 0.20 s | `anim_checkbox_hover_*` |
| Box geometry | 26 px, radius 8 px (on: 28 px / 9 px), tick stroke 2.6 px | `objects[]` |
| Radio pick | 0.42 s; dot overshoots at 0.14 s | every `anim_pick_*` |
| Radio dot stretch | `10 → 28 → 10` px (adjacent) / `10 → 46 → 10` px (two-step) | `dot.geometry.height` |
| Ring pop / fade | scale `0.6 → 1` over 0.4 s; opacity `0 → 1` by 0.12 s | `ring_on` |
| Dot / ring geometry | dot 10 px (r 5), ring 22 px stroke 2 | `objects[]` |

The tick is an SVG path driven by `stroke-dashoffset`; the fill springs
`scale 0.4 → 1` with `SPRINGS.snappy`. The adjacent/span stretch ratios
(2.8× / 4.6×) are exported for a future shared-dot "liquid glide" variant.

### Progress & loaders (2C) — `progress.exode`, `loader.exode`

`PROGRESS_MOTION` and `LOADING_DOTS_MOTION`.

- **Progress fill** follows the bound value (`Math.max(10, value/100 × 248)` px
  on a 248×10 track), with a designed **0.45 s** `power4.out` travel (the
  reference ships no width tween).
- **Leading-edge pulse:** 1.4 s loop, `scale 1 → 2.6`, opacity `0.5 → 0`, full
  expansion at 1.1 s then holds.
- **Loading dots:** 12 px dots on 22 px centres, three-dot "Hop" loop of 1.1 s.
  Each dot runs an identical **0.704 s** hop, phase-shifted by **0.154 s**.
  Apex stretch `14/12` tall × `11/12` wide; landing dip **1.462 px** below
  baseline with a `1.163` wide × `0.838` tall squash, then back to round.

Under reduced motion the progress pulse/sheen holds static and the dots rest at
baseline (the ring keeps a slow ~2.4 s sweep).

### Advanced inputs (2D) — `otp-cubes.exode`, `password-wave.exode`

Both references are widget exports with **zero animation layers** — only the
shared state-machine spring (`stiffness 320`, `damping 26`, ranges 40–900 /
4–80). Resolved with the same ζ·ω settle (0.308 s), exported as `OTP_SPRING`
and `PASSWORD_SPRING`.

| Token | Value | Derivation |
| --- | --- | --- |
| `OTP_DIGIT_POP` | scale 0.62 → 1, opacity 0 → 1, 0.308 s, `elastic.out(1, 0.5)` | cube spring, tightened ease |
| `OTP_FOCUS_HOP` | lift −2 px, scale 1.04, 0.308 s | flying-caret focus hop |
| `OTP_PASTE_STAGGER` | 0.018 s | per-cube paste cascade |
| `PASSWORD_MASK_WAVE` | sweep 0.42 s / 42 % band, stagger 0.016 s, travel 4 px, blur 2 px | "fluid wave" |
| `PASSWORD_EYE` | press scale 0.88, rotate 10°, 0.308 s | eye-icon micro-transition |
| `PASSWORD_REVEAL_DURATION` | 0.24 s `power3.out` | input fade + `type` swap |

All 2D vars helpers (`otpDigitVars`, `otpFocusVars`, `passwordEyeVars`,
`passwordRevealVars`) flatten to `0.001 s / none` under reduced motion, so state
still changes with no travel.

---

### Audio shape (derived, not from `.exode`)

The references ship no audio, so the synthesised palette is calibrated to the
*motion* feel: sub-`0.05` gain peaks, band-passed noise for contact, short sine
or triangle bodies for pitch. Ticks ~3.4 kHz contact; toggle glides 520→740 Hz
on, 620→430 Hz off; success is a rising fourth (784 → 1174.7 Hz); error is a
low-passed dual-sine thud at 190/146 Hz.

---

## Extracted Motion DNA — Tier 2 Molecules (Batches 3A / 3B / 3C)

Folded in from `references/molecules-3a|3b|3c/MOTION-NOTES.md` during the
Tier 2 post-merge integration pass. All constants now live in
`src/tokens/motion.ts` (the temporary `motion-3a/3b/3c` sidecars were deleted).
No Tier 0 preset was renamed or re-valued; every batch constant is an additive,
read-only derivation.

### `SPATIAL_SPRING` — the large-layout tier (170 / 22)

The headline physical finding of Batch 3B: large layout surfaces settle on a
**noticeably calmer spring than controls**. `accordion.exode` ships
**stiffness 170 / damping 22 / mass 1**, which resolves to ζ ≈ 0.844
(well-damped), ω_d ≈ 6.998 rad/s, and a first-peak half-period of
**π / ω_d ≈ 0.449 s → rounded to 0.46 s**. That `SPATIAL_SPRING` (170/22,
`0.46 s` settle, `power4.out`) is shared by `<fx-accordion-item>`,
`<fx-dialog>` and `<fx-drawer>`.

> **Tier split.** Controls keep the `320–340` control springs — `SPRINGS.snappy`
> **340/22** (card lift, checkbox, form-field reveal) and `SPRINGS.tactile`
> **320/26** (media-pill morph, toggles, thumb travel). Only **large layout
> surfaces** drop to `SPATIAL_SPRING` **170/22**. The softer constants plus the
> longer `0.46 s` settle make a full-panel expand feel weighty rather than
> twitchy.

Paired with the calm expand is a deliberately **crisper collapse**: accordion
items close in `0.24 s` on `power2.inOut`, and overlays exit fast — dialog
`0.20 s`, drawer `0.22 s` (`DURATIONS.toastExit`), both `power2.in`.

### Batch 3A — `rating.exode` (forms & inputs)

`RATING_MOTION` is the only newly extracted 3A motion; combobox, tag-input,
search-input and form-field reuse Tier 0 tokens.

| Track | Keyframes | Encoded as |
| --- | --- | --- |
| Star on — opacity | `0 → 1` by `0.08 s`, easeOutQuart | `starOpacityInDuration: 0.08`, `opacityInEase` |
| Star on — scale | `0.2 → 1` over `0.4 s`, overshoot bezier | `scaleFrom/To`, `onScaleEase: EASES.spring` |
| Star on — rotation | `-50° → 0°` over `0.4 s`, easeOutQuart | `rotationFrom/To`, `rotationEase` |
| Star off — envelope | `0.16 s`, scale `1 → 0.5` | `starOffDuration`, `offScaleTo`, `offEase: EASES.inOut` |
| Hover preview (extrapolated) | `0.02 s` cascade, `1.16×` lift | `hoverStagger`, `hoverScale` |

Reused unchanged: `<fx-combobox>` → `SPRINGS.drop` + `dropOpen/dropClose` +
`dropTravel/dropStagger/dropScaleFrom`; `<fx-tag-input>` → `SPRINGS.snappy` +
`SPRINGS.shake` (through `shakeElement`); `<fx-search-input>` → `SPRINGS.snappy`;
`<fx-form-field>` → `SPRINGS.snappy` error-height reveal.

### Batch 3B — `pagination.exode`, `MENU_MOTION` (navigation & overlays)

The three 3B references ship **no baked animation layers** — only widget
presets and spring inputs.

- **`PAGINATION_MOTION`** (`pagination.exode`, 160×40 artboard): inactive dots
  8 px at x = 44/68/92/116 (**24 px pitch**); active pill 20×8, radius 4. Every
  `Move a → b` runs **0.44 s** in three keyframes — `t=0` width 20, `t=0.16`
  width `20 + 24·distance` (the overshoot stretch), `t=0.44` back to 20 centred
  on the destination. GSAP realises it as two segments: first `0.16 s`
  `back.out(1.35)`, remaining `0.28 s` `power4.out`. `paginationMidWidth()`
  exposes `20 + 24·distance`.
- **`MENU_MOTION`** — `dd-accordion.exode` ships 320/26, identical to
  `SPRINGS.drop`, so the menu reuses it: `scaleY 0.94 → 1`, `y 8 → 0`,
  `0.028 s` per-item stagger, `0.18 s` `power2.in` close.
- **`DIALOG_MOTION` / `DRAWER_MOTION`** — enter on `SPATIAL_SPRING`
  (0.46 s), exit `0.20 s` / `0.22 s`; dialog backdrop blur `0 → 6 px`,
  drawer `0 → 4 px`. Bottom-sheet drag dismisses past **35 %** height or a
  **0.6 px/ms** downward flick, otherwise springs back on
  `elastic.out(1, 0.72)`.

### Batch 3C — cards / alerts / media (no `.exode`)

Batch 3C ships **no references**; every value is extrapolated from the codified
DNA above and reuses existing presets.

| Token | Value | Derivation |
| --- | --- | --- |
| `CARD_MOTION.lift` | `-2 px` | house interactive micro-lift |
| `CARD_MOTION.spring` | `SPRINGS.snappy` (340/22) | button press spring |
| `CARD_MOTION.sheenRadius` | `180 px`, peak `0.55`, fade `0.20 s` | pointer-tracked hairline sheen |
| `ALERT_MOTION` | `0.22 s` (`DURATIONS.toastExit`), `power2.in` | collapse height/opacity before `fx-dismiss` |
| `MEDIA_PILL_MOTION.spring` | `SPRINGS.tactile` (320/26) | compact ↔ expanded morph |
| `MEDIA_PILL_MOTION.bars` | 4 bars, `0.6–0.9 s`, stagger `0/0.08/0.16/0.24 s` | calm equalizer |

`<fx-empty-state>`, `<fx-code-block>` and `<fx-stat-card>` intentionally add no
motion beyond the shared `<fx-copy-button>` confirm, the sparkline's on-mount
`0.9 s` stroke trim, and the number-flow roll — all motion-gated for reduced
motion.

Every `3A/3B/3C` GSAP path checks `prefersReducedMotion()` and collapses to
`0.001 s / none` (or `0` for the alert collapse) while still applying the final
state.

---

## Extracted Motion DNA — Tier 2 Molecules (Phase 3: Batches 3X / 3Y / 3Z)

Folded in from the temporary `motion-3x/3y/3z` sidecars during the Phase 3
post-merge integration pass; every constant now lives in
`src/tokens/motion.ts`. **None** of the sixteen Phase 3 controls ship an
`.exode` reference, so each preset is an additive, read-only derivation from
the codified DNA above — no Tier 0/1/2 preset is renamed or re-valued.

| Preset | Derived from | Carries |
| --- | --- | --- |
| `BUTTON_GROUP_MOTION` / `BADGE_GROUP_MOTION` / `AVATAR_GROUP_MOTION` | `SPRINGS.snappy` (340/22) + `button.exode` dip | press `0.95`, dip `0.08 s`, arrow nudge `+3 px`, avatar lift `-3 px` / fan `4 px` |
| `FEATURED_ICON_MOTION` | `SPRINGS.tactile` (320/26) + `MOTION.hoverScale` | hover `1.03`, glow `0.28 → 0.42` |
| `SOCIAL_BUTTON_MOTION` | `SPRINGS.snappy` + `DURATIONS.normal` | press `0.95` @ `0.08 s`, rebound `0.34 s` |
| `MULTI_SELECT_MOTION` | `SPRINGS.drop` (320/26) + `DURATIONS.dropClose` | `scale 0.94 → 1`, `y 8 → 0`, `0.028 s` stagger, `0.18 s` close |
| `RADIO_CARD_MOTION` | `SPRINGS.elastic` (300/14) + `SPRINGS.snappy` | indicator dot `0.2 → 1` on elastic, shallow press `0.99` |
| `COLOR_PICKER_MOTION` | `SPRINGS.tactile` + `MOTION.sliderDragScale` | reticle tracks like the slider thumb (`scaleX 1.12`), discrete jumps on `snappy` |
| `CALENDAR_MOTION` | `SPRINGS.tactile` | directional month glide `±18 px` |
| `DATE_PICKER_MOTION` | `SPATIAL_SPRING` (170/22) + `DURATIONS.dropClose` | calm sheet reveal `scale 0.98 → 1`, fast `0.18 s` exit |
| `RTE_MOTION` / `VIDEO_MOTION` | `SPRINGS.snappy` / `SPRINGS.tactile` + `DURATIONS.fast` | toolbar press `0.96`, transport fade `0.20 s`, `2500 ms` dock idle |
| `QR_MOTION` | `SPRINGS.tactile` | quiet matrix morph `scale 0.97 → 1` |
| `PAYMENT_CARD_MOTION` | `SPRINGS.tactile` + `SPATIAL_SPRING` | pointer tilt `8°`, lift `-2 px`, `0.55 s` 3D flip |
| `CONTEXT_MENU_MOTION` | `SPRINGS.drop` + `DURATIONS.dropClose` | `scale 0.94 → 1`, `y 6 → 0`, `0.18 s` close |

Each helper (`buttonGroupPressVars`, `multiSelectRevealVars`,
`paymentFlipVars`, `contextMenuOpenVars`, …) flattens to `{ duration, ease }`
and collapses to `0.001 s / none` under `prefersReducedMotion()`, so state
still changes while the travel is removed.

## Extracted Motion DNA — Tier 3 Organisms (Phase 4: Batches 4A / 4B / 4C)

Folded in from the temporary `motion-4a / 4b / 4c` sidecars during the Phase 4
post-merge integration pass; every constant now lives in
`src/tokens/motion.ts` under the three Phase 4 domain sections. **None** of the
seventeen organisms ship an `.exode` reference of their own, so each preset is
an additive, read-only derivation from the codified DNA above — no Tier 0/1/2
preset is renamed or re-valued.

| Preset | Derived from | Carries |
| --- | --- | --- |
| `COMMAND_PALETTE_MOTION` | `SPATIAL_SPRING` (170/22) + `SPRINGS.tactile` (320/26) | ⌘K panel reveal `scale 0.96 → 1`, `y 12 → 0`, `0.46 s` enter / `0.18 s` exit (`power2.in`), active-row glide on the tactile spring, `6 px` backdrop blur |
| `NAVBAR_MOTION` / `PAGE_HEADER_MOTION` / `SECTION_HEADER_MOTION` | `DURATIONS.fast` (0.20 s) | scroll-intensified blur `10 → 18 px` past `8 px`, chromatic crossfade `power2.out`, mobile breakpoint `768 px` |
| `SIDEBAR_MOTION` | `SPATIAL_SPRING` + `SPRINGS.tactile` | width travel `248 px ↔ 64 px` on the spatial spring (`cubic-bezier(0.16,1,0.3,1)`), chevron rotation on tactile, label fade `0.20 s`, `120 ms` collapsed tooltip delay |
| `CHART_MOTION` | magnetic `160/14` spring + `EASES.outQuart` | magnetic crosshair scrub `0.34 s`, draw-in `0.9 s`, bar/slice stagger `0.018 s` / `0.05 s`, `16 px` readout halo |
| `GAUGE_MOTION` | `SPATIAL_SPRING` + `EASES.outQuart` | concentric ring sweep `0.46 s`, ring gap `6 px`, dimmed siblings `0.24` opacity |
| `DATA_TABLE_MOTION` / `FILTER_BAR_MOTION` | `SPRINGS.tactile` / `SPRINGS.snappy` | sort caret on tactile, header-checkbox on snappy, `0.24 s` row-select flash, chip pop from `0.9` scale |
| `BENTO_MOTION` | `SPRINGS.snappy` + `MOTION.hoverScale` | cursor-proximity spotlight radius `220 px` at `0.55` peak opacity, tile lift `-2 px` |
| `STEPPER_MOTION` | `SPRINGS.tactile` + `SPRINGS.snappy` | connector travel on tactile, checkmark pop `0.4 → 1` on snappy, marker hover `1.03`, `½` shake distance |
| `ACTIVITY_FEED_MOTION` | `EASES.outQuart` | staggered timeline entry `0.4 s` beat, `8 px` travel, `0.035 s` per-item stagger |
| `CHAT_MOTION` | `SPRINGS.snappy` + `EASES.outQuart` | message entry `0.28 s` / `8 px` travel, spring-popped "Jump to latest" pill, `1 s` streaming caret blink |
| `INLINE_CTA_MOTION` | `ALERT_MOTION` + `SPATIAL_SPRING` | spatial reveal `0.46 s`, alert-cadence collapse `0.22 s` (`power2.in`) |
| `SPLIT_PANE_MOTION` | `SPRINGS.snappy` + `MOTION.hoverScale` | grip hover/drag on snappy, `1.12` drag squash, keyboard nudge `2 %` (`10 %` with Shift) |

Each helper (`commandPaletteEnterVars`, `chartScrubVars`, `stepperCheckVars`,
`activityEntryVars`, `splitPaneGripVars`, …) flattens to `{ duration, ease }`
and collapses to `0.001 s / none` under `prefersReducedMotion()`, so state still
changes while the travel is removed.

**Bento proximity spotlight.** `<fx-bento-grid spotlight>` tracks the pointer and
feeds a radial highlight through each `<fx-bento-tile>`, sized by
`BENTO_MOTION.spotlightRadius` (`220 px`) and capped at
`BENTO_MOTION.spotlightOpacity` (`0.55`). The glow is a pure CSS custom property
write per pointer move — no tween — so a full grid stays at 60 fps.

**Stepper / feed / chat choreography.** The three Batch 4C workflow organisms
share one grammar: a calm `outQuart` settle for content that arrives
(`0.4 s` feed entry, `0.28 s` message entry) and a `snappy` spring for anything
that pops into attention (completed checkmark, "Jump to latest" pill). The
connector line in `<fx-stepper>` and the timeline rail in `<fx-activity-feed>`
travel on the tactile spring so both read as the same connected-progress motion.


---

## Extracted Motion DNA — Tier 4 Sections (Phase 5: Batches 5A / 5B / 5C)

Folded in from the temporary `motion-5a / 5b / 5c` sidecars during the Phase 5
post-merge integration pass; every constant now lives in `src/tokens/motion.ts`
under the three Phase 5 domain sections. **None** of the seventeen sections ship
an `.exode` reference of their own, so each preset is an additive, read-only
derivation from the codified DNA above — no Tier 0/1/2/3 preset is renamed or
re-valued.

| Preset | Derived from | Carries |
| --- | --- | --- |
| `ANNOUNCEMENT_MOTION` | `ALERT_MOTION` (0.22 s, `power2.in`) | height/opacity collapse before `fx-dismiss`, `0.4` top-hairline sheen |
| `HERO_MOTION` | `EASES.outQuart` | staggered kinetic entrance `0.06 s` per element, `16 px` travel, `24 px` parallax ceiling |
| `EDITORIAL_MENU_MOTION` | `SPATIAL_SPRING` (170/22) + `SPRINGS.tactile` (320/26) | curtain reveal `0.46 s` (`scale 0.96 → 1`), `0.18 s` exit, `0.045 s` link stagger / `24 px` travel, `10 px` active shift, `0.38` sibling dim |
| `FOOTER_MOTION` | `DURATIONS.fast` + `SPRINGS.snappy` | `0.20 s` hover crossfade, `-2 px` social lift |
| `ERROR_PAGE_MOTION` | `SPATIAL_SPRING` (170/22) | status-code entrance `0.46 s` (`scale 0.94 → 1`, `10 px` travel), `0.5` crosshair opacity |
| `FEATURE_GRID_MOTION` | `CARD_MOTION` + `SPRINGS.snappy` | pointer-sheen radius `180 px` at `0.55` peak, `-2 px` lift, `0.20 s` sheen fade |
| `PRICING_MOTION` | `SPRINGS.tactile` + `DURATIONS.normal` | live price roll `0.34 s` on `outQuart`, toggle thumb on tactile, `0.20 s` badge fade |
| `TESTIMONIAL_MOTION` / `CTA_MOTION` | `SPATIAL_SPRING` | calm card/panel reveal `0.46 s`, CTA lifts `8 px`, `0.20 s` border fade |
| `MARQUEE_MOTION` | `DURATIONS.fast` | `28 s` default loop, `8 s` floor, `0.20 s` hover pause fade |
| `METRICS_MOTION` | `EASES.outQuart` | KPI count-up `0.9 s`, `0.06 s` neighbour stagger |
| `NEWSLETTER_MOTION` | `SPRINGS.shake` (450/12) + `SPRINGS.snappy` | damped error shake, success pop on snappy, `0.20 s` field fade |
| `FAQ_MOTION` | `DURATIONS.fast` + `EASES.outQuart` | filtered-item crossfade `0.20 s` |
| `BLOG_GRID_MOTION` | `SPRINGS.snappy` + `CARD_MOTION` + `EASES.outQuart` | chip/card pop on snappy, card entry `0.36 s` / `10 px` travel / `0.04 s` stagger, `-2 px` lift |
| `ARTICLE_LAYOUT_MOTION` | `SPRINGS.tactile` + `EASES.outQuart` | TOC indicator glide `0.34 s` on tactile, progress fill on `outQuart`, `92 px` jump offset, `148 px` active threshold |
| `GALLERY_MOTION` | `SPRINGS.snappy` + `SPATIAL_SPRING` | hover zoom `1.04` / `-6 px` polaroid lift, `3°` max resting angle (flat under reduced motion), lightbox reveal `0.46 s` |
| `KANBAN_MOTION` | `SPRINGS.snappy` + `PAGINATION_MOTION` + `EASES.outQuart` | grabbed-card lift `-3 px` / `1.02` scale, `1.03` ghost, drop settle `0.28 s` on `outQuart` |

Each helper (`heroEntryVars`, `editorialLinkVars`, `pricingPriceVars`,
`blogGridCardVars`, `galleryPolaroidAngle`, `kanbanDropVars`, …) flattens to
`{ duration, ease }` (or `0` seconds) and collapses to `0.001 s / none` under
`prefersReducedMotion()`, so state still changes while the travel is removed.

**Sections are large, calm surfaces.** The whole tier leans on
`SPATIAL_SPRING` (170/22) for anything the size of a panel or a page — hero
media, menu curtain, error page, testimonial and CTA reveals — and reserves the
`320/26` tactile spring for the one thing that must feel directly handled: the
gliding editorial links, the pricing thumb, the TOC indicator and the grabbed
card. Content that simply arrives (hero stamp, blog cards, KPI counts) settles on
`outQuart`. No section invents a new physics constant; the tier is a pure
re-composition of the DNA above.



Every atom below is exported from and registered by `src/index.ts` (idempotent
`customElements.define`). **Surfaces** marks where each atom is primarily
expected to appear: *Blog* (marketing/reading), *Web App* (authenticated
product UI), *Dashboard* (data-dense telemetry/analytics).

### Foundation & content (Sprint 1 + Batch 2A)

| Element | Attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-button>` | `variant`, `size`, `magnetic`, `disabled`, `loading` | native `click` | Blog, Web App, Dashboard |
| `<fx-toggle>` | `checked`, `disabled`, `label` | `fx-change` → `{ checked }` | Web App, Dashboard |
| `<fx-input>` | `label`, `placeholder`, `value`, `type`, `error`, `helper`, `disabled` | `fx-input`, `fx-change` → `{ value }` | Blog, Web App, Dashboard |
| `<fx-copy-button>` | `value`, `label`, `timeout`, `disabled` | `fx-copy` → `{ value, copied }` | Blog, Web App, Dashboard |
| `<fx-slider>` | `label`, `min`, `max`, `step`, `value`, `unit`, `disabled`, `heat` | `fx-input` (live), `fx-change` (commit) → `{ value }` | Web App, Dashboard |
| `<fx-icon>` | `name`, `library`, `size` (`xs`\|`sm`\|`md`\|`lg`\|`xl`), `stroke-width`, `spin`, `label`; default slot `<svg>` | `fx-icon-error` → `{ name, library }` | Blog, Web App, Dashboard |
| `<fx-icon-button>` | `label`, `variant` (`primary`\|`secondary`\|`ghost`), `size` (`sm`\|`md`\|`lg`), `shape` (`square`\|`circle`), `magnetic`, `disabled`, `loading` | native `click` | Web App, Dashboard |
| `<fx-close-button>` | `label` (default `Close`), `size` (`sm`\|`md`\|`lg`), `disabled` | `fx-close` (bubbles, composed) | Web App, Dashboard |
| `<fx-link>` | `href`, `external`, `variant` (`default`\|`muted`\|`accent`), `underline` (`hover`\|`always`\|`none`) | native `click` | Blog, Web App |
| `<fx-surface>` | `elevation` (`0`\|`1`\|`2`), `padding` (`none`\|`sm`\|`md`\|`lg`), `radius` (`sm`\|`md`\|`lg`), `interactive`, `bordered` (default on; `bordered="false"` opts out) | none | Blog, Web App, Dashboard |
| `<fx-divider>` | `orientation` (`horizontal`\|`vertical`), `inset`, `label`; default slot label | none | Blog, Web App, Dashboard |
| `<fx-kbd>` | `size` (`sm`\|`md`), `pressed` | none | Blog, Web App, Dashboard |
| `<fx-code>` | `variant` (`default`\|`accent`\|`subtle`), `copyable` | `fx-copy` → `{ value, copied }` | Blog, Dashboard |

Public methods: `fx-input.triggerError(message?)`, `fx-input.focusInput()`.
`fx-icon` ships a 77-glyph core registry plus 7 brand marks and any
self-hosted lucide icon — see **Icon System** below. When `name` is omitted it
projects a slotted `<svg>` instead. `fx-surface` exposes `part="surface"` for
parent styling.

### Selection & feedback (Batch 2B)

| Element | Attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-checkbox>` | `checked`, `indeterminate`, `disabled`, `label`, `value` | `fx-change` → `{ checked, indeterminate, value }` | Web App, Dashboard |
| `<fx-radio>` | `checked`, `disabled`, `group-disabled`, `label`, `value` | `fx-radio-request` → `{ value }`, `fx-change` → `{ value }` | Web App |
| `<fx-radio-group>` | `value`, `orientation`, `disabled`; slotted `<fx-radio>` | `fx-change` → `{ value }` | Web App |
| `<fx-chip>` | `variant` (`default`\|`accent`\|`outline`), `selectable`, `selected`, `removable`, `disabled`, `value` | `fx-change` → `{ selected, value }`, `fx-remove` → `{ value }` | Blog, Web App, Dashboard |
| `<fx-color-swatch>` | `color`, `label`, `size`, `selected`, `disabled` | `fx-select` → `{ color }` | Web App |
| `<fx-badge>` | `variant` (`default`\|`accent`\|`success`\|`warning`\|`danger`), `size` (`sm`\|`md`), `pill`, `dot` | none | Blog, Web App, Dashboard |
| `<fx-status-dot>` | `status` (`online`\|`busy`\|`warning`\|`alert`\|`offline`), `pulse`, `size` (`sm`\|`md`\|`lg`), `label` | none | Web App, Dashboard |
| `<fx-tooltip>` | `text`, `placement` (`top`\|`bottom`\|`left`\|`right`), `delay`; single slotted trigger | none | Web App, Dashboard |

### Progress, loaders & data (Batch 2C)

| Element | Attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-progress>` | `value`, `max`, `indeterminate`, `size` (`xs`\|`sm`\|`md`), `variant` (`accent`\|`success`\|`warning`\|`danger`), `label`, `show-value` | none | Web App, Dashboard |
| `<fx-progress-ring>` | `value`, `size`, `stroke`, `variant`, `show-value`, `label` | none | Dashboard |
| `<fx-spinner>` | `variant` (`ring`\|`dots`), `size` (`xs`\|`sm`\|`md`\|`lg`), `label` | none | Blog, Web App, Dashboard |
| `<fx-skeleton>` | `variant`, `width`, `height`, `lines`, `animated` | none | Blog, Web App, Dashboard |
| `<fx-meter>` | `value`, `min`, `max`, `segments`, `low`, `high`, `label` | none | Web App, Dashboard |
| `<fx-number-flow>` | `value`, `prefix`, `suffix`, `decimals`, `duration` | none | Dashboard |
| `<fx-time>` | `datetime`, `format`, `live` | none | Blog, Web App, Dashboard |
| `<fx-avatar>` | `src`, `alt`, `name`, `size` (`xs`\|`sm`\|`md`\|`lg`\|`xl`), `shape` (`circle`\|`squircle`); `slot="status"` | none | Blog, Web App, Dashboard |

### Advanced form inputs & media (Batch 2D)

| Element | Attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-label>` | `for`, `required`, `disabled`, `error`, `helper` | none | Web App |
| `<fx-textarea>` | `label`, `placeholder`, `value`, `rows`, `maxlength`, `autogrow`, `error`, `helper`, `disabled` | `fx-input`, `fx-change` → `{ value }` | Blog, Web App |
| `<fx-password-input>` | `label`, `placeholder`, `value`, `error`, `helper`, `disabled`, `revealable`; `slot="strength"` | `fx-input`, `fx-change` → `{ value }` | Web App |
| `<fx-number-input>` | `label`, `value`, `min`, `max`, `step`, `unit`, `disabled`, `error` | `fx-input` (live), `fx-change` → `{ value }` | Web App, Dashboard |
| `<fx-otp-input>` | `length`, `value`, `type` (`numeric`\|`alphanumeric`), `disabled`, `error`, `label` | `fx-input` → `{ value }`, `fx-complete` → `{ value }` | Web App |
| `<fx-file-input>` | `label`, `accept`, `multiple`, `max-size`, `disabled`, `error` | `fx-change` → `{ files }` | Web App |
| `<fx-image>` | `src`, `alt`, `aspect`, `fit`, `radius`, `lazy` | none | Blog, Web App, Dashboard |

Public methods: `fx-password-input.triggerError(message?)`,
`fx-password-input.focusInput()`, `fx-meter.value` (get/set),
`fx-progress-ring.value` (get/set), `fx-number-flow.value` (get/set).

### Atom count

13 foundation/content + 8 selection/feedback + 8 progress/loaders/data +
7 advanced-inputs/media = **36 registered Tier 1 atom tags**.

## Icon System — 3-Tier Hybrid Architecture (`v0.2.1-icons`)

`<fx-icon>` is backed by `src/icons/`, a framework-free engine with three
tiers that resolve through a single lookup, so an icon is an icon regardless of
where its markup comes from.

| Tier | Source | Cost | Lookup |
| --- | --- | --- | --- |
| **1 · Core** | `src/icons/core.ts` — 77 built-in UI glyphs | zero network, synchronous | `name="search"` |
| **2 · Brand** | `src/icons/brands.ts` — 7 OAuth/brand marks | zero network, synchronous | `name="brand:github"` |
| **3 · Library** | `src/icons/lucide.ts` — self-hosted lucide (2,506) | lazy `fetch`, deduplicated | `name="lucide:rocket"` |

### Resolution order

1. **Static first.** `resolveStaticIcon()` looks up registered markup in memory
   and renders synchronously in the same frame as the attribute write — no
   microtask, no layout shift. Core and brand glyphs land here.
2. **Lazy second.** Anything else that names a registered library resolves
   through `resolveIcon()`, which `fetch`es the self-hosted SVG, sanitizes it,
   and paints it.
3. **Prefix syntax overrides the attribute.** `name="lucide:rocket"` and
   `name="brand:github"` take precedence over `library="…"`; the two are
   interchangeable (`<fx-icon name="brand:github">` ≡
   `<fx-icon library="brand" name="github">`).

### API

```ts
import {
  registerIcons,        // static registration — tree-shakeable, zero network
  registerIconLibrary,  // lazy resolver library, e.g. 'lucide'
  registerLucideLibrary,
  getRegisteredIconNames,
  resolveIcon,
  clearIconCache,
  sanitizeSvg,
  CORE_ICON_CATEGORIES,
} from './index';

// Tier 1 — static, bundled at build time.
registerIcons({ rocket: '<path d="…"/>', logo: '<svg …>…</svg>' });

// Tier 3 — lazy, fetched on demand.
registerIconLibrary('lucide', {
  resolver: (name) => `/icons/lucide/${name}.svg`,
  mutator: (svg) => svg.style.setProperty('stroke-width', 'var(--fx-icon-stroke, 1.5)'),
});

getRegisteredIconNames('default'); // → string[] (static names only)
await resolveIcon('lucide:rocket'); // → SVGSVGElement | null
clearIconCache();                   // drop cached remote lookups (tests)
```

`getRegisteredIconNames()` lists only statically registered names; it never
triggers a fetch. `src/icons/icon-manifest.json` (regenerated with
`node scripts/generate-icon-manifest.mjs`) is the offline lookup table — `core`,
`brand` and `lucide` name arrays — so AI agents and the Storybook MCP can
enumerate valid icon names without guessing.

### Fetch deduplication & caching

Remote resolution is deduplicated at the module level. Concurrent requests for
the same `${library}:${name}` share one in-flight `fetch()` promise; the
sanitized markup is cached in a `Map`, and each caller receives a **fresh
clone** of the sanitized `<svg>`. A failed load resolves to `null` (cached, so
it is not retried in a loop) and the host emits `fx-icon-error` — it never
throws an unhandled rejection.

### Security — allowlist sanitization

Every glyph, static or remote, passes through `sanitizeSvg()` before it reaches
the DOM. It parses with `DOMParser` in `image/svg+xml` mode, rejects parse
errors and non-`<svg>` roots, then walks the tree:

- **Element allowlist:** `svg`, `g`, `path`, `circle`, `rect`, `line`,
  `polyline`, `polygon`, `ellipse`, `defs`, `clipPath`, `linearGradient`,
  `radialGradient`, `stop`, `title`. Everything else (`script`, `foreignObject`,
  `iframe`, `style`, …) is removed.
- **Event handlers:** any attribute matching `/^on/i` (`onload`, `onclick`, …)
  is stripped.
- **URL attributes:** `href` / `xlink:href` / `src` survive only when the value
  is a local `#fragment`, which blocks `javascript:` and `data:` payloads.

Root sizing is normalised to `width="100%" height="100%"` and the `viewBox` is
preserved, so the host owns the pixel box and the glyph scales crisply.

### Theming — `--fx-icon-stroke`

Stroke weight is a custom property, not a per-icon attribute. `stroke-width`
sets `--fx-icon-stroke` on the host; absent, icons inherit the nearest
container value and fall back to `1.5`. One write retunes a whole grid:

```css
.icon-grid { --fx-icon-stroke: 2; }   /* every descendant icon thickens */
```

The lucide `mutator` normalises every fetched mark onto this same variable and
forces `stroke="currentColor"`, so third-party icons never carry their own
baked `stroke-width="2"` into the design system.

### `<fx-icon>` load lifecycle

`name` / `library` writes bump a monotonic `_loadToken`. An async resolve only
paints when its token is still current, so rapid switches
(`lucide:rocket → lucide:terminal → calendar`) always settle on the final glyph
— out-of-order responses are dropped. A failed external load leaves an empty,
transparent box at the icon's exact size (zero CLS) and emits
`fx-icon-error` with `{ name, library }`.

## Tier 2 Molecules

Every molecule below is exported from and registered by `src/index.ts`
(idempotent `customElements.define`), alongside the 36 Tier 1 atoms. **Surfaces**
marks where each is primarily expected to appear: *Blog* (marketing/reading),
*Web App* (authenticated product UI), *Dashboard* (data-dense telemetry).

### Sprint 2 — foundation molecules

| Element | Key attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-tabs>` | `items` (JSON), `value`, `variant` (`segmented`\|`underline`), `disabled`; or slotted `<button role="tab" data-value>` | `fx-change` → `{ value, index }` | Web App, Dashboard |
| `<fx-dropdown>` | `label`, `placeholder`, `value`, `options` (JSON), `disabled` | `fx-change` → `{ value, index }` | Web App, Dashboard |
| `<fx-toast-stack>` | `position` (`bottom-right`\|`top-right`\|`bottom-center`) | none (imperative API) | Web App, Dashboard |

Public methods: `fx-toast-stack.show(options) → ToastHandle`,
`fx-toast-stack.dismissAll()`, and the module-level `toast.show(...)` helper
that lazily mounts a single stack on `<body>`.

### Batch 3A — forms & input controls

| Element | Key attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-form-field>` | `label`, `for`, `required`, `helper`, `error`, `orientation`, `disabled`; `slot="action"` | none (wrapper) | Web App |
| `<fx-search-input>` | `value`, `placeholder`, `shortcut`, `loading`, `clearable`, `disabled`, `aria-label` | `fx-input` / `fx-submit` / `fx-clear` → `{ value }` | Blog, Web App, Dashboard |
| `<fx-combobox>` | `label`, `placeholder`, `value`, `options` (JSON), `clearable`, `empty-text`, `disabled` | `fx-change` → `{ value, option }` | Web App |
| `<fx-tag-input>` | `label`, `placeholder`, `values` (JSON), `max`, `allow-duplicates`, `delimiters`, `error`, `disabled` | `fx-change` → `{ values }` | Web App |
| `<fx-rating>` | `value`, `max`, `size` (`sm`\|`md`\|`lg`), `readonly`, `disabled`, `label` | `fx-change` → `{ value }` | Blog, Web App |

Public methods: `fx-rating.value` (get/set), `fx-search-input.value` (get/set),
`fx-search-input.focusInput()`, `fx-tag-input.values` (get/set),
`fx-combobox.value` (get/set), `fx-combobox.isOpen`.

### Batch 3B — navigation & overlays

| Element | Key attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-accordion>` | `multiple`, `variant`; slotted `<fx-accordion-item>` | `fx-toggle` → `{ open, heading }` | Blog, Web App |
| `<fx-accordion-item>` | `heading`, `open`, `disabled`; `slot="meta"` | `fx-toggle` → `{ open, heading }` | Blog, Web App |
| `<fx-breadcrumb>` | `items` (JSON), `separator` (`chevron`\|`slash`\|`dot`), `max-items` | `fx-navigate` → `{ index, label, href }` | Blog, Web App, Dashboard |
| `<fx-pagination>` | `total`, `page`, `variant` (`numbered`\|`dots`), `siblings`, `disabled` | `fx-change` → `{ page }` | Blog, Dashboard |
| `<fx-menu>` | `items` (JSON), `placement`; `slot="trigger"` | `fx-select` → `{ id, item }` | Web App, Dashboard |
| `<fx-dialog>` | `open`, `title`, `description`, `size` (`sm`\|`md`\|`lg`), `dismissible`; `slot="footer"` | `fx-open`, `fx-close` → `{ reason }` | Web App, Dashboard |
| `<fx-drawer>` | `open`, `side` (`right`\|`left`\|`bottom`), `title`, `size`, `dismissible`; `slot="footer"` | `fx-open`, `fx-close` → `{ reason }` | Web App |

Public methods: `fx-dialog.show()`, `fx-dialog.hide(reason?)`,
`fx-dialog.isOpen`; `fx-drawer.show()`, `fx-drawer.hide(reason?)`;
`fx-accordion-item.open` / `.heading` (get/set); `fx-menu.isOpen`.

### Batch 3C — content, cards & data

| Element | Key attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-alert>` | `variant` (`info`\|`success`\|`warning`\|`danger`), `title`, `dismissible`; `slot="action"` | `fx-dismiss` → `{ variant }` | Blog, Web App, Dashboard |
| `<fx-empty-state>` | `icon`, `title`, `description`, `compact`; `slot="visual"`, `slot="actions"` | none | Blog, Web App, Dashboard |
| `<fx-card>` | `elevation` (`0`\|`1`\|`2`), `padding` (`none`\|`sm`\|`md`\|`lg`), `interactive`; `slot="media"`, `slot="header"`, `slot="footer"` | none | Blog, Web App, Dashboard |
| `<fx-stat-card>` | `label`, `value`, `prefix`, `suffix`, `decimals`, `delta`, `trend` (`up`\|`down`\|`neutral`), `sparkline` (CSV) | none | Dashboard |
| `<fx-code-block>` | `code` (or default slot), `language`, `filename`, `line-numbers`, `highlight` (line CSV) | `fx-copy` → `{ value, copied }` | Blog, Dashboard |
| `<fx-media-pill>` | `title`, `artist`, `src`, `playing`, `duration`, `current-time`, `expandable` | `fx-play`, `fx-pause`, `fx-seek` → `{ time }` | Blog, Web App |

Public methods: `fx-alert.dismiss()`, `fx-media-pill.expand()`,
`fx-media-pill.collapse()`.

### Phase 3 Batch 3X — groups & identity controls

Boolean-default-**true** attributes (`attached`, `interactive`) accept
`"false"` to opt out.

| Element | Key attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-button-group>` | `items` (JSON), `orientation` (`horizontal`\|`vertical`), `size` (`sm`\|`md`\|`lg`), `selection` (`none`\|`single`\|`multiple`), `value` (CSV), `attached` (default on; `attached="false"` opts out), `disabled`; or slotted `<button>` | `fx-change` → `{ value, values }` | Web App, Dashboard |
| `<fx-badge-group>` | `badge`, `message`, `href`, `external`, `variant` (`accent`\|`neutral`\|`success`\|`warning`\|`danger`), `align` (`leading`\|`trailing`), `dot`; default slot message | none | Blog, Web App, Dashboard |
| `<fx-avatar-group>` | `items` (JSON), `max` (default `4`), `size` (`xs`\|`sm`\|`md`\|`lg`), `interactive` (default on; `interactive="false"` opts out) | `fx-overflow-click` → `{ count }` | Blog, Web App, Dashboard |
| `<fx-featured-icon>` | `name`, `size` (`sm`\|`md`\|`lg`\|`xl`), `variant` (`darkroom`\|`outline`\|`glass`\|`modern`), `color` (`accent`\|`neutral`\|`success`\|`warning`\|`danger`) | none | Blog, Web App, Dashboard |
| `<fx-social-button>` | `provider` (`google`\|`github`\|`apple`\|`x`\|`discord`\|`linkedin`), `theme` (`darkroom`\|`brand`), `label`, `icon-only`, `full-width`, `loading`, `disabled` | native `click` | Blog, Web App |

### Phase 3 Batch 3Y — pickers & multi-select controls

Boolean-default-**true** attributes accept `"false"` to disable:
`<fx-multi-select searchable>` (`searchable="false"`), `<fx-date-picker clearable>`
(`clearable="false"`), `<fx-color-picker alpha>` (`alpha="false"`).

| Element | Key attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-multi-select>` | `label`, `placeholder`, `options` (JSON), `values` (JSON), `max-chips`, `searchable` (default on; `searchable="false"` opts out), `disabled` | `fx-change` → `{ values }` | Web App, Dashboard |
| `<fx-radio-card-group>` | `name`, `value`, `columns` (`1`\|`2`\|`3`), `label`, `disabled`; slotted `<fx-radio-card>` | `fx-change` → `{ value }` | Web App |
| `<fx-radio-card>` | `value`, `title`, `description`, `price`, `badge`, `icon`, `checked`, `disabled` | `fx-radio-card-request` → `{ value }`, `fx-change` → `{ value }` | Web App |
| `<fx-color-picker>` | `value`, `mode` (`solid`\|`gradient`), `alpha` (default on; `alpha="false"` opts out), `format` (`hex`\|`rgb`\|`hsl`), `presets`, `disabled` | `fx-change` → `{ value, hex }` | Web App, Dashboard |
| `<fx-calendar>` | `mode` (`single`\|`range`), `value`, `start-date`, `end-date`, `min`, `max`, `month`, `week-starts-on` | `fx-change` → `{ value }` / `{ startDate, endDate }` | Web App, Dashboard |
| `<fx-date-picker>` | `label`, `mode` (`single`\|`range`), `value`, `start-date`, `end-date`, `min`, `max`, `placeholder`, `presets`, `show-time`, `clearable` (default on; `clearable="false"` opts out), `disabled` | `fx-change` → `{ value }` / `{ startDate, endDate }` | Web App, Dashboard |

### Phase 3 Batch 3Z — rich media & utility controls

Boolean-default-**true** attribute: `<fx-payment-card interactive>`
(`interactive="false"` disables the pointer tilt).

| Element | Key attributes | Events | Surfaces |
| --- | --- | --- | --- |
| `<fx-rich-text-editor>` | `label`, `placeholder`, `value`, `min-height`, `maxlength`, `readonly`, `disabled` | none (`fx-input` on the inner surface) | Web App |
| `<fx-video-player>` | `src`, `poster`, `title`, `autoplay`, `loop`, `muted`, `aspect`, `duration` | none (native media + custom dock) | Blog, Web App |
| `<fx-qr-code>` | `value`, `size`, `level` (`L`\|`M`\|`Q`\|`H`), `variant` (`square`\|`rounded`\|`dots`), `quiet-zone`, `label`; `slot="logo"` | none | Blog, Web App, Dashboard |
| `<fx-payment-card>` | `number`, `holder`, `expiry`, `cvc`, `brand` (`auto`\|`visa`\|`mastercard`\|`amex`\|`generic`), `flipped`, `variant` (`obsidian`\|`obsidian-accent`\|`glass`), `masked`, `interactive` (default on; `interactive="false"` opts out) | none | Web App |
| `<fx-context-menu>` | `items` (JSON), `disabled`; default slot target area | `fx-select` → `{ id, item }` | Web App, Dashboard |

Public methods: `fx-multi-select.valuesList` (get/set), `fx-multi-select.isOpen`,
`fx-radio-card-group.value` (get/set), `fx-date-picker.value` (get/set),
`fx-calendar.value` (get/set), `fx-context-menu` (open on `contextmenu` /
`Shift+F10`).

### Molecule count

3 Sprint 2 + 5 Batch 3A + 7 Batch 3B (six elements, seven tags — the
`<fx-accordion>` / `<fx-accordion-item>` pair) + 6 Batch 3C + **16 Phase 3**
(5 Batch 3X + 6 Batch 3Y + 5 Batch 3Z) = **37 registered Tier 2 molecule &
specialized-control tags**, for a running total of
**36 atoms + 37 molecules = 73 registered custom elements** before Tier 3.


### Why these use `delegatesFocus: false`

`<fx-tabs>`, `<fx-dropdown>` and `<fx-slider>` each manage focus themselves —
roving `tabindex` across tabs, `aria-activedescendant` inside the listbox,
and a focusable track for the slider. Delegating focus to the host would move
focus off whichever node the component just focused, so these opt out (via the
`delegatesFocus` static on `FxElement`) while the Sprint 1 atoms keep it on.

### Notes on top-layer stacking

`<fx-dropdown>` uses the native **Popover API** (`popover="auto"`), so the menu
is promoted to the top layer and cannot be clipped by an ancestor's `overflow`.
Placement prefers **CSS anchor positioning** (`anchor-name` on the trigger,
`position-anchor` + `top: anchor(bottom)` on the menu, with
`position-try-fallbacks: flip-block`), and falls back to fixed-coordinate
placement computed from `getBoundingClientRect()` when `anchor()` is
unsupported. The anchor and popover live in the same shadow tree so the anchor
name resolves within one tree scope.

---

## Tier 3 Organisms

Every organism below is exported from and registered by `src/index.ts`
(idempotent `customElements.get`-guarded `define`), composed purely from the
Tier 1–2 surface. Each was built in its own parallel worktree — Batch 4A
(application chrome & navigation), 4B (data & dashboard powerhouses) and 4C
(workflows, feeds & AI chat) — and snapped together through the public
attribute API, named slots and composed events with **no cross-organism
imports**.

**Surfaces**: *Blog* (marketing/reading), *Web App* (authenticated product UI),
*Dashboard* (data-dense telemetry/analytics), *AI* (assistant/conversation).

### Tier 3 Organisms Inventory

| Tag | Batch | Key attributes | Events | Primary product surfaces |
| --- | --- | --- | --- | --- |
| `<fx-command-palette>` | 4A | `open`, `items`, `placeholder`, `hotkey`, `empty-text`; methods `show()` / `hide()` | `fx-open`, `fx-select` `{ id }`, `fx-close` `{ reason }` | Web App, Dashboard — ⌘K launcher / universal search |
| `<fx-navbar>` | 4A | `items`, `brand-label`, `sticky`, `bordered`, `blur`, `scrolled`, `mobile-breakpoint`; slots `brand` / `actions` / `mobile-footer` | `fx-navigate` `{ id }` | Blog, Web App, Dashboard — top chrome |
| `<fx-sidebar>` | 4A | `items`, `collapsed`, `collapsible`, `width`, `collapsed-width`, `active`; slot `header` / `footer`; method `toggleCollapse()` | `fx-collapse` `{ collapsed }`, `fx-navigate` `{ id }` | Web App, Dashboard — primary navigation rail |
| `<fx-page-header>` | 4A | `title`, `description`, `badge`, `badge-variant`, `breadcrumbs`, `bordered`; slots `leading` / `actions` / `tabs` / `meta` | — | Web App, Dashboard — page title block |
| `<fx-section-header>` | 4A | `title`, `description`, `eyebrow`, `badge`, `density`, `bordered`; slots `actions` / `tabs` | — | Dashboard — in-page section headers |
| `<fx-chart>` | 4B | `type` (`line`/`area`/`bar`/`donut`), `title`, `series`, `height`, `show-grid`, `show-legend`, `value-prefix`, `value-suffix`, `interactive` | `fx-hover`, `fx-select` | Dashboard — telemetry / trend visualisation |
| `<fx-activity-gauge>` | 4B | `rings`, `size`, `thickness`, `center-label`, `center-value`, `center-suffix`, `show-legend` | — | Dashboard — multi-ring KPI / health score |
| `<fx-data-table>` | 4B | `columns`, `rows`, `selectable`, `selected-ids`, `sort-key`, `sort-dir`, `page-size`, `sticky-header`, `density`, `loading`, `empty-title`, `column-toggle` | `fx-sort`, `fx-selection-change`, `fx-row-click`, `fx-page-change` | Dashboard, Web App — record grids |
| `<fx-filter-bar>` | 4B | `filters`, `active-filters`, `search`, `search-placeholder`, `date-range`, `result-count` | `fx-filter-change` | Dashboard — query / facet toolbar |
| `<fx-bento-grid>` | 4B | `columns`, `gap`, `spotlight` | — | Dashboard — dashboard tile layout |
| `<fx-bento-tile>` | 4B | `col-span`, `row-span`, `eyebrow`, `title`, `description`, `interactive` | — | Dashboard — individual bento cell |
| `<fx-stepper>` | 4C | `steps`, `active`, `orientation`, `clickable`, `linear` | `fx-step-change` `{ index, id }` | Web App — onboarding / multi-step workflows |
| `<fx-activity-feed>` | 4C | `items`, `density`, `show-connectors` | `fx-item-click` | Dashboard, Web App — audit / activity timeline |
| `<fx-chat-thread>` | 4C | `messages`, `placeholder`, `streaming`, `disabled`, `show-composer`, `empty-title`; method `appendMessage()` | `fx-send` `{ text }`, `fx-stop`, `fx-attach` | AI — assistant conversation surface |
| `<fx-message-bubble>` | 4C | `role`, `author`, `avatar`, `timestamp`, `status`, `streaming`, `reply-to`, `reactions`, `copyable` | `fx-react`, `fx-copy` | AI — individual chat message |
| `<fx-inline-cta>` | 4C | `title`, `description`, `icon`, `variant`, `layout`, `dismissible`; slot `actions` | `fx-dismiss` `{ variant }` | Web App, AI — upgrade / settings callout |
| `<fx-split-pane>` | 4C | `orientation`, `position`, `min`, `max`, `default-position`, `disabled`; slots `start` / `end` | `fx-resize` `{ position }` | Dashboard, AI — resizable two-panel workspace |

### Organism count

5 Batch 4A + 6 Batch 4B + 6 Batch 4C = **17 registered Tier 3 organism tags**,
for a library total of **36 atoms + 37 molecules/controls + 17 organisms = 90
registered custom elements**, all defined idempotently by the single `ELEMENTS`
registry in `src/index.ts`.

### Organism composition

The `Organisms/Workspace Showcase` story composes all three batches into one
live SaaS + AI dashboard shell — `<fx-navbar>` (with a ⌘K `<fx-command-palette>`
trigger), `<fx-sidebar>`, `<fx-page-header>` and `<fx-split-pane>`, with the
4B dashboard organisms (bento grid, chart, gauge, filter bar, data table) on the
left pane and the 4C workflow organisms (stepper, chat thread, activity feed,
inline CTA) on the right. It renders identically in both themes because every
organism reads the same custom-property contract rather than a hard-coded
palette.

---

## Tier 4 Sections

Every section below is exported from and registered by `src/index.ts`
(idempotent `customElements.get`-guarded `define`), composed purely from the
Tier 1–3 surface. Each was built in its own parallel worktree — Batch 5A (hero &
navigation), 5B (conversion & social proof) and 5C (editorial & interactive
media) — and composed through the public attribute API, named slots and
composed events with **no cross-section imports** (a section may only compose
Tier 1–3 primitives, never another section).

**Surfaces**: *Blog* (marketing/reading), *Web App* (authenticated product UI),
*Dashboard* (data-dense telemetry/analytics), *AI* (assistant/conversation).

### Boolean opt-out convention

Every section treats a boolean attribute as **presence-on**. A flag is enabled
either by its bare presence (`parallax`, `searchable`, `selectable`) or by any
value other than the string `"false"`. To turn a default-on feature off you must
write the string form `="false"`:

```html
<fx-announcement-bar dismissible="false">   <!-- no close button -->
<fx-pricing-table show-toggle="false">      <!-- no monthly/annual toggle -->
<fx-gallery lightbox="false">               <!-- plates don't open a lightbox -->
<fx-kanban-board draggable-cards="false">   <!-- read-only board -->
<fx-hero parallax="false">                  <!-- no scroll-linked offset -->
```

A bare `dismissible` (or `dismissible=""`) means **on** — the string `"false"`,
not emptiness, is the opt-out. This differs from the naive "any attribute
disables the default" habit, so the showcase and stories always spell the
opt-out explicitly.

### Tier 4 Sections Inventory

| Tag | Batch | Key attributes | Events | Primary product surfaces |
| --- | --- | --- | --- | --- |
| `<fx-announcement-bar>` | 5A | `variant` (`darkroom`/`accent`/`subtle`), `badge`, `message`, `cta-label`, `cta-href`, `dismissible`, `storage-key`; slots default / `action` | `fx-dismiss` `{ variant }` | Blog, Web App — top release banner |
| `<fx-hero>` | 5A | `layout` (`centered`/`split`/`minimal`), `eyebrow`, `badge`, `badge-message`, `headline`, `subheadline`, `primary-label`/`-href`, `secondary-label`/`-href`, `parallax`, `grid-backdrop`; slots `media` / `proof` | `fx-primary-click`, `fx-secondary-click` | Blog — above-the-fold hero |
| `<fx-editorial-menu>` | 5A | `brand`, `meta-text`, `items`, `secondary-items`, `open`; slots `trigger` / `aside`; methods `show()` / `hide()` / `toggle()`, getter `isOpen` | `fx-open`, `fx-navigate` `{ id }`, `fx-close` `{ reason }` | Blog — full-screen flash menu (`<dialog>`) |
| `<fx-footer>` | 5A | `brand`, `tagline`, `copyright`, `columns`, `socials`, `variant` (`columns`/`compact`), `bordered`; slots `newsletter` / `legal` | `fx-navigate` `{ label }` | Blog, Web App — multi-column footer |
| `<fx-error-page>` | 5A | `code`, `title`, `description`, `primary-label`/`-href`, `secondary-label`/`-href`, `icon`, `compact` | `fx-primary-click`, `fx-secondary-click` | Blog, Web App — 404/500/403/maintenance |
| `<fx-feature-grid>` | 5B | `eyebrow`, `title`, `description`, `columns` (`2`/`3`/`4`), `variant` (`cards`/`minimal`/`bordered`), `items` | `fx-feature-click` `{ title }` | Blog — capability cards + pointer sheen |
| `<fx-pricing-table>` | 5B | `eyebrow`, `title`, `description`, `billing` (`monthly`/`annual`), `currency`, `annual-badge`, `show-toggle`, `tiers` | `fx-billing-change` `{ billing }`, `fx-select-tier` `{ id, billing }` | Blog — pricing with live price roll |
| `<fx-testimonial-grid>` | 5B | `eyebrow`, `title`, `description`, `layout` (`grid`/`masonry`/`featured`), `columns` (`2`/`3`), `items` | — | Blog — quote grid |
| `<fx-logo-marquee>` | 5B | `label`, `speed`, `direction` (`left`/`right`), `pause-on-hover`, `variant` (`marquee`/`grid`), `items` | — | Blog — trusted-by ticker |
| `<fx-metrics-band>` | 5B | `eyebrow`, `title`, `variant` (`band`/`cards`/`divided`), `items` | — | Blog, Dashboard — KPI count-up band |
| `<fx-cta-section>` | 5B | `eyebrow`, `title`, `description`, `primary-label`/`-href`, `secondary-label`/`-href`, `align`, `variant` | — | Blog — focused conversion panel |
| `<fx-newsletter-box>` | 5B | `eyebrow`, `title`, `description`, `placeholder`, `button-label`, `privacy-note`, `layout` (`inline`/`stacked`), `state` (`idle`/`submitting`/`success`/`error`), `success-message` | `fx-subscribe` `{ email }` | Blog — tactile newsletter form |
| `<fx-faq-section>` | 5B | `eyebrow`, `title`, `description`, `layout` (`stacked`/`split`), `searchable`, `multiple`, `items` | — | Blog — searchable accordion |
| `<fx-article-layout>` | 5C | `title`, `subtitle`, `category`, `date`, `read-time`, `author-name`, `author-role`, `author-avatar`, `cover`, `show-toc`, `show-progress`, `headings`; default slot (prose) + `footer` slot | `fx-toc-navigate` `{ id }` | Blog — reading progress + auto TOC |
| `<fx-blog-grid>` | 5C | `eyebrow`, `title`, `description`, `posts`, `columns` (`2`/`3`), `page-size`, `show-featured`, `show-filters`, `active-category` | `fx-category-change` `{ category }`, `fx-post-select` `{ id, post }` | Blog — filtered editorial index |
| `<fx-gallery>` | 5C | `items`, `layout` (`masonry`/`polaroid`/`carousel`), `columns` (`2`/`3`/`4`), `lightbox`, `active-index` | `fx-select` `{ index }`, `fx-lightbox-change` `{ open, index }` | Blog — image grid + keyboard lightbox |
| `<fx-kanban-board>` | 5C | `columns`, `draggable-cards`, `show-add` | `fx-card-move` `{ cardId, fromColumnId, toColumnId, toIndex }`, `fx-card-click` `{ card }`, `fx-add-card` `{ columnId }` | Dashboard, Web App — drag-and-drop board |

### Section count

5 Batch 5A + 8 Batch 5B + 4 Batch 5C = **17 registered Tier 4 section tags**,
for a library total of **36 atoms + 37 molecules/controls + 17 organisms + 17
sections = 107 registered custom elements**, all defined idempotently by the
single `ELEMENTS` registry in `src/index.ts`. Phase 6A adds
`<fx-shader-surface>` as the **108th** registered tag (see **Phase 6A** below).

### Section composition

The `Sections/Landing & Editorial Showcase` story composes all three batches into
one continuous page: a 5A `<fx-announcement-bar>` + `<fx-editorial-menu>` +
`<fx-hero>` landing stack, the 5B conversion run (logo marquee → metrics band →
feature grid → testimonials → pricing table → FAQ → newsletter → CTA) closed by
the 5A `<fx-footer>`, then a 5C editorial stack (blog grid → article layout →
gallery → kanban board → compact error page). Every image is an inline SVG
data-URI, so it renders fully offline and identically in both themes.

---

## Phase 6A — Kinetic Core, View Transitions, OKLCH Optical Materiality & `<fx-shader-surface>`

Phase 6A adds the *feel engine* beneath every surface: a physics-accurate
spring core, a safe wrapper over the native View Transitions API, an OKLCH
optical derivation layer for the material tokens, and one expressive GPU
backdrop element. All of it is pure TypeScript / CSS / WebGL2 / Canvas2D with
**zero new dependencies**, and every prior component and story is untouched
(tags go from 107 → **108**, stories from 609 → **618**).

### Interruptible spring engine (`src/tokens/physics.ts`)

The snapshots that ship to A2UI (`weaver`) streaming surfaces need more than a
one-shot tween. The question is not "how long does this take" but "what is the
state right now, and what happens when the target moves mid-flight". This
module answers that.

`SPRING_PHYSICS` carries the physical inputs (`stiffness`/`damping`/`mass`)
aligned one-to-one with the codified `SPRINGS` presets in `motion.ts`:

| Preset | stiffness | damping | mass |
| --- | --- | --- | --- |
| `snappy` | 340 | 22 | 1 |
| `tactile` | 320 | 26 | 1 |
| `elastic` | 300 | 14 | 1 |
| `spatial` | 170 | 22 | 1 |
| `magnetic` | 160 | 14 | 1 |
| `shake` | 450 | 12 | 1 |

`SpringValue` (1D) and `Spring2D` (x/y) share one integration core and one
`requestAnimationFrame` scheduler. The active set drains to empty when every
spring settles, and the loop cancels itself, so idle CPU is **0%**. Frame
deltas are clamped to `dt ≤ 0.032 s` and integrated with sub-stepped
semi-implicit Euler (`h = 1/240 s`), so a backgrounded tab that returns with a
half-second gap can never overshoot into a numerical blow-up.

The headline behaviour is **velocity conservation across interruptions**.
Calling `setTarget(next)` while in motion keeps the current `value` *and*
`velocity` (unless `initialVelocity` is passed explicitly), so a rapid reversal
feels physical — the spring keeps travelling the old way for a beat, decelerates,
then turns around. `impulse(velocity)` adds a kick; `snap(value)` teleports and
kills momentum; `stop()` halts while keeping state; `destroy()` releases it.
Callbacks `onUpdate(value, velocity)` and `onRest(value)` respect `restDelta`
(`0.001`) and `restVelocity` (`0.001`).

Under `prefersReducedMotion()`, `setTarget()` and `impulse()` **snap
synchronously** to the target with `velocity = 0`, firing `onUpdate` then
`onRest` in the same tick and never starting the rAF loop. `createSpring()`
is the typed factory overloaded for both `number` and `Vec2` initial values.

### Native View Transitions helper (`src/tokens/view-transitions.ts`)

`fxTransition(mutate, { types?, skip?, root? })` runs a DOM mutation inside a
native `document.startViewTransition()` for compositor-level layout morphs. It
resolves cleanly (and never throws) when:

- `skip` is set, reduced motion is on, or the API is missing — it simply
  `await`s `mutate()` and returns;
- a newer transition supersedes this one mid-flight — the skipped `ready` /
  `finished` rejections are swallowed, so rapid agentic streams never produce
  unhandled promise rejections.

It prefers the `{ update, types }` signature when present and falls back to
`startViewTransition(mutate)` when an engine only accepts the callback form.
`supportsViewTransitions()` probes the document; `setViewTransitionName(el,
name | null)` sets or clears `style.viewTransitionName` cleanly (no stale
duplicate names); `viewTransitionStyles` ships the root cross-fade and a
`.fx-vt-morph` helper calibrated to the Precision Darkroom timing — **260 ms**,
`cubic-bezier(0.22, 1, 0.36, 1)`, flattened under `@media
(prefers-reduced-motion: reduce)`.

### OKLCH optical materiality (`src/tokens/tokens.css`)

`--fx-radius-lg: 14px` closes the Tier 2 gap, and each theme gains the semantic
**Agent State** tokens — `--fx-agent-thinking` (luminous hairline sweep),
`--fx-agent-streaming` (live-pulse tint), `--fx-agent-updated` (success glow),
`--fx-agent-approval` (warm amber attention) and `--fx-accent-subtle` (soft
active tint). The literal hex / rgba defaults stay in force as the baseline.

A progressive `@supports (color: color-mix(in oklch, white, black))` block then
*derives* `--fx-surface-hover`, `--fx-accent-glow`, `--fx-accent-subtle`,
`--fx-ring`, `--fx-sheen` and every agent-state tint directly from
`--fx-accent`, `--fx-surface` and `--fx-ink`. The result: overriding a single
`--fx-accent` on any page or theme panel retunes every glow, ring, subtle fill
and agent shimmer with perceptually uniform lightness — no per-state colour to
maintain, and engines without `color-mix` keep the exact prior baseline.

### `<fx-shader-surface>` — Tag #108

An expressive Precision Darkroom GPU surface for heroes, active AI agent cards
and atmospheric panels. Attributes: `variant` (`darkroom-grain` |
`aurora-pulse` | `thinking-mesh` | `ambient-glow`, default `aurora-pulse`),
`intensity` (`0`–`1`, default `0.65`), `speed` (`0.2`–`3`, default `1`),
`paused`, `interactive` (default off — tracks the pointer on a `Spring2D` from
`physics.ts`), and `radius` (`none` | `sm` | `md` | `lg`, default `md`). The
default slot sits above the canvas at `position: relative; z-index: 1`.

**Single-WebGL-context guarantee.** A module-level `ShaderPool` singleton holds
**at most one** offscreen WebGL2 `<canvas>` for the entire page — never one
context per element. Each instance owns a lightweight *display* `<canvas>`
(sized via `ResizeObserver`, capped at `dpr ≤ 1.5`) onto which the shared
renderer blits its fragment-shader frame, sampling `--fx-accent` and
`--fx-surface` computed colours so Light and Dark themes tint automatically.
`FxShaderSurface.getPoolStats()` returns the read-only diagnostic
`{ activeInstances, visibleInstances, webglContexts, rendererMode }`.

`IntersectionObserver` + `document.visibilityState` gate animation, so offscreen
or hidden instances consume **zero** GPU / CPU frames. **Paused** or
**reduced-motion** instances render exactly one calm static frame and schedule
nothing. If WebGL2 context creation (or shader compilation) fails — as in
headless / software environments — the pool falls back transparently to a
smooth procedural Canvas2D gradient / grain renderer with zero console errors or
warnings.

---

## Phase 6B — First-Class `agent-state`, Interruptible Spring Retrofits & Native Scroll-Driven Choreography

Phase 6B promotes the agentic vocabulary from a set of tinted tokens into a
shared behaviour module, then spends that budget in two places: the five core
A2UI containers learn a coherent `agent-state`, and the four highest-frequency
continuous-interaction controls drop their one-shot tweens for the
interruptible `SpringValue` / `Spring2D` engine from Phase 6A. It is pure
TypeScript / CSS / Web APIs with **zero new dependencies**, and no prior tag or
story changes shape (tags stay **108**, stories go 618 → **619**).

### `src/tokens/agent-state.ts` — one grammar for every AI surface

A single reusable module so any container that can host a streamed, thinking or
human-in-the-loop agent shares one visual, accessibility and audio language.

```ts
export type AgentState = 'idle' | 'thinking' | 'streaming' | 'updated' | 'needs-approval';
export const AGENT_STATES: readonly AgentState[];
export const normalizeAgentState: (raw: string | null) => AgentState;   // unknown → 'idle'
export const agentStateStyles: string;                                  // shadow CSS
export const syncAgentState: (
  host: HTMLElement,
  next: AgentState,
  prev: AgentState,
  options?: { autoClearUpdatedMs?: number; silent?: boolean },
) => () => void;                                                        // disposer
```

`agentStateStyles` targets `:host([agent-state="…"])` and reads the OKLCH
`--fx-agent-*` tokens from `tokens.css`. It draws two pseudo-elements only when a
state is active, so **`idle` costs nothing**:

| State | Visual | Motion |
| --- | --- | --- |
| `idle` | resting surface, both pseudo-elements `opacity: 0` | none |
| `thinking` | luminous directional hairline sweep along the **top edge** (`::after`, 2px, 30% width) | `transform: translateX` + `opacity`, 2600ms loop |
| `streaming` | crisp live accent hairline + **rhythmic corner pulse** (`::after` radial dot) | `transform: scale` + `opacity`, 1400ms loop |
| `updated` | one-shot celebratory **perimeter flash** (`::before`) | `650ms cubic-bezier(0.22, 1, 0.36, 1)` `both`, settles to rest |
| `needs-approval` | steady warm amber border **+ soft outer halo** | none (static attention) |

The static perimeter is expressed as an **outer `box-shadow` ring + halo** on
`::before` (not an inset border), so it rings the host box *outside* the content
surface and never covers or clips anything inside. `::after` is
`pointer-events: none` and compositor-only. Containers can retune the corner
with `--fx-agent-radius`. Under `prefers-reduced-motion: reduce` every sweep and
pulse is forced to `animation: none` and `::after` is hidden, but each state
keeps a **distinct static hairline colour**, so the states stay visually
distinguishable with no travel.

`syncAgentState(host, next, prev, options)` does three jobs and returns a
disposer that cancels any pending timer:

- sets `aria-busy="true"` during `thinking` / `streaming` and **removes** it
  otherwise (idle / updated / needs-approval);
- plays a restrained cue on a *meaningful* transition, unless `silent` — a soft
  `playTick()` entering `needs-approval`, a soft `playSuccess()` entering
  `updated` (`playTick` / `playSuccess` already respect the global mute switch
  and reduced motion);
- dispatches a bubbling, composed `fx-agent-state-change`
  (`{ state, previous }`) **only when the state genuinely changes**.

`autoClearUpdatedMs` optionally resets the *attribute* to `idle` after the flash;
it defaults to `0` (persistent) so an event-driven state machine stays in
control.

### The five core `agent-state` containers

Each of these adds `agent-state` to its observed attributes, gets an
`agentState` getter/setter (the name is deliberately distinct from any native
`HTMLElement` property per house rule #5), appends `agentStateStyles`, and calls
`syncAgentState()` from `sync()`. The first paint seeds silently
(`prev === next`) so there is no spurious change event, and each container
disposes its timer in `disconnectedCallback()`.

| Container | Notes |
| --- | --- |
| `<fx-surface>` | canonical resting surface; default `agent-state="idle"` |
| `<fx-card>` | wraps its inner `<fx-surface>`; the frame rings the whole card |
| `<fx-stat-card>` | **also pulses a streaming-tinted hairline when `value` changes live** while in `streaming` / `updated` (the pulse element gains `data-agent`) |
| `<fx-data-table>` | perimeter frame on the host only — **sticky headers and row-selection focus are untouched**; `--fx-agent-radius` matches the 14px surface |
| `<fx-chart>` | perimeter frame on the host only — **SVG resizing and crosshair scrubbing are untouched**; `--fx-agent-radius` matches the 14px surface |

### Interruptible spring retrofits (`SpringValue` / `Spring2D`)

Four flagship continuous-interaction controls move from duration-based GSAP
tweens to velocity-preserving physics. Each owns its springs and **destroys them
in `disconnectedCallback()`**, so the shared rAF scheduler drains and idle CPU
returns to zero. Under reduced motion each component still snaps instantly
(`snap()`), and keyboard paths stay deterministic.

| Control | Physics | Interruption behaviour |
| --- | --- | --- |
| `<fx-tabs>` | two `SpringValue` (`x`, `width`) on `SPRING_PHYSICS.tactile` (320/26) | retarget preserves velocity; a mid-flight `1 → 4 → 2` keeps momentum and reverses instead of restarting a timer. Lens `scaleX` is derived from **instantaneous pill velocity**, clamped to `≤ 1.14`, with the leading edge as transform origin. `snap()` on reduced motion; `ResizeObserver` + `document.fonts.ready` alignment preserved |
| `<fx-pagination>` (dots) | two `SpringValue` on `SPRING_PHYSICS.snappy` (340/22) | the active pill's `x` springs and its **width stretches from real travel velocity** (the `pagination.exode` dash-stretch feel), so rapid `1 → 4 → 2` clicks are seamlessly interruptible and land on the exact dot centre |
| `<fx-pagination>` (numbered) | two `SpringValue` on `snappy` | the highlight glide is a spring; retarget mid-flight preserves momentum |
| `<fx-drawer>` (bottom) | one `SpringValue` on `SPRING_PHYSICS.spatial` (170/22) | tracks a trailing ~90ms `(y, timestamp)` sample window, computes **real release velocity (px/s)**. A fast downward flick (vs `flickVelocity` in px/s) **or** a drag past 35% height dismisses along the fling trajectory; an under-threshold release springs back with `setTarget(0, releaseVelocity)` (conserved) |
| `<fx-chart>` | one `Spring2D` on `SPRING_PHYSICS.magnetic` (160/14) carrying the crosshair `(x, top-point y)` | pointer scrubbing glides with organic lag and reverses with zero jitter; the line, every per-series dot and the floating readout ride the same spring. **Keyboard `ArrowLeft`/`ArrowRight` snap** (deterministic), and reduced motion `snap()`s immediately |

### Progressive native CSS scroll-driven animations

Two scroll-linked sections upgrade to compositor-thread animation when the
browser supports it, keeping the existing JS behaviour as an automatic fallback.

- **`<fx-article-layout>`** — a `@supports (animation-timeline: scroll())` rule
  adds a native progress track whose `::after` runs
  `animation-timeline: scroll(root block)` (a `scaleX(0) → scaleX(1)` fill). On
  connect the element probes `CSS.supports('animation-timeline: scroll()')` and
  sets `data-scroll-timeline`; the JS-synced `<fx-progress>` stays in the DOM
  (its `value` is still written every frame, so programmatic inspection and
  browsers/containers without scroll-timeline support keep working) but yields
  the visible track to the compositor. Disabled under reduced motion.
- **`<fx-hero parallax>`** — a `@supports (animation-timeline: view())` rule
  binds `.media` to `animation-timeline: view()` with a `translateY(0 →
  HERO_MOTION.parallaxMax)` (`24px`) travel over `animation-range: entry 0% exit
  100%`. When native view-timeline is active the element sets `data-view-timeline`
  and **skips the JS passive scroll listener entirely** (`updateParallax` bails);
  it falls back to the JS path otherwise and both are off under reduced motion.

### `Organisms/Agentic & Kinetic Showcase`

`src/organisms/AgenticShowcase.stories.ts` (`themeMatrix`, Light + Dark) is the
live proof: a state toolbar switching all five core containers at once, a
**"Simulate Agent Run"** button sequencing `thinking → streaming` (with live
stat-card + chart updates) `→ updated` inside `fxTransition()`, and an
interruption bench (`<fx-tabs>` + `<fx-pagination variant="dots">` +
`<fx-chart>`) with rapid `1 → 4 → 2` bursts driving the springs.

---

## Phase 6C-2 — Weaver A2UI Integration (`mason/weaver`)

Phase 6C-2 adds a framework-free **A2UI v0.9.1 bridge** as an optional
subpath, `mason/weaver`. It renders Weaver surfaces using Mason's own `<fx-*>`
custom elements, so an agent's JSONL stream paints the real design system.
Weaver is an **optional peer** (`@cylayo/weaver-core` / `@cylayo/weaver-web`,
`^0.3.1`, both `peerDependenciesMeta.optional`) and is externalized in the
library build, so `mason` core stays **100% Weaver-free**. The whole bridge is
emitted as `dist/weaver/index.js` + `.d.ts` and reached via the
`"./weaver"` export. A pure-JS / zero-DOM `"./weaver/catalogs"` subpath
(`dist/weaver/catalogs.js`, `src/weaver/catalogs-entry.ts`) exposes all three
catalog packs, `MASON_THEME_SCHEMA`, golden examples, and `getMasonPrompt()` for
Node and edge backends without pulling in any `<fx-*>` classes, `gsap`, or
`@cylayo/weaver-web`.

### Three lean, self-contained catalog packs

Each pack is a complete A2UI v0.9.1 catalog document: it copies the Basic
catalog's `common_types.json` / `basic_functions.json` `$defs` and its function
vocabulary, strips `$defs.anyComponent`, and injects `$defs.theme`. Every
component declares the primitives it uses (no cross-catalog assumptions), which
keeps `generateA2UIV091Prompt()` sharp and well under the 24,000-character
budget (≈11.6k / 12.8k / 13.1k chars).

| Pack | Catalog id | Components |
| --- | --- | --- |
| **Core** | `https://mason.dev/a2ui/v0.9/core` | Column, Row, Surface, Card, Divider, Tabs, Modal, Text, Badge, Alert, Progress, Icon, EmptyState, Button, TextField, CheckBox, Select, DatePicker, Slider |
| **Dashboard** | `https://mason.dev/a2ui/v0.9/dashboard` | Column, Row, Card, Text, Button, Badge, Divider, List + StatCard, DataTable, Chart, ActivityGauge, BentoGrid, Stepper, ActivityFeed, InlineCta |
| **Editorial** | `https://mason.dev/a2ui/v0.9/editorial` | Column, Row, Card, Text, Button, Badge, Divider, List + Hero, FeatureGrid, PricingTable, MetricsBand, FaqSection, TestimonialGrid, CtaSection, NewsletterBox, Gallery |

Schema rules enforced across the packs:

- Single child slots use `{ $ref: "common_types.json#/$defs/ComponentId" }`;
  list slots use `{ $ref: "common_types.json#/$defs/ChildList" }`.
- Action props use `{ $ref: "common_types.json#/$defs/Action" }`.
- Bindable structured arrays/objects use
  `oneOf: [{ $ref: DataBinding }, { type: "array" | "object", ... }]`, so Core
  hydrates them from the DataModel before render. (A binding placed *inside* a
  literal array fails the literal branch — bind the whole array instead.)
- `agentState` (`idle` | `thinking` | `streaming` | `updated` | `needs-approval`)
  is optional on `Surface`, `Card`, `StatCard`, `DataTable`, `Chart`.
- `themeMode` (`dark` | `light`) is optional on `Column` / `Surface` and applies
  `data-theme` on the container.

### Pure `<fx-*>` renderers

`createMasonCoreRenderers()` / `createMasonDashboardRenderers()` /
`createMasonEditorialRenderers()` and `createAllMasonRenderers()` export pure
`(input: WebComponentRenderInput) => Node` functions. `WebSurfaceRenderer`
replaces the whole subtree on every render, so the renderers are deliberately
stateless:

- **Zero HTML sinks.** No `innerHTML`, `outerHTML`, `insertAdjacentHTML`,
  `eval`, or `new Function` anywhere in `src/weaver/`. Nodes are built with
  `createElement`, `setAttribute`, `textContent`, `createElementNS`, `appendChild`.
- **Inputs** (`TextField`, `CheckBox`, `Select`, `DatePicker`, `Slider`) convert
  browser values, write via `interactions.writeInput(...)`, and call
  `interactions.registerControl(el, 'control')` for focus/caret continuity
  across streaming frames.
- **Actions** (`Button`, `Hero`, `CtaSection`, `PricingTable`, `NewsletterBox`,
  `InlineCta`) dispatch via `interactions.dispatchAction(...)`.
- **Discrete local state** (`Tabs.selectedIndex`, `Modal.open`) uses
  `getLocalState` / `setLocalState`; continuous data is never driven through it.
- **Layout** (`Column`, `Row`, `List`, `BentoGrid`, `Card`, `Surface`, `Tabs`,
  `Modal`) resolves children via `location`-aware relationship helpers and
  applies `flex-grow` from `childProperties.weight`.
- **Accessibility** wraps `<fx-data-table>` in a `role="region"` scroll
  container (focusable, labelled) and gives `<fx-chart>` `role="img"` +
  `aria-label` with a visually hidden summary. `agentState` maps to
  `el.setAttribute('agent-state', state)`.

### `createMasonWebRuntime()`

```ts
import 'mason-design-system/tokens.css';
import { createMasonWebRuntime } from 'mason-design-system/weaver';

const mason = createMasonWebRuntime({
  onServerEvent: (event) => send(event.message), // outbound A2UI action envelope
});

// Session JSONL streams paint real <fx-*> hosts:
mason.runtime.process(createSurface({ surfaceId, catalogId }));
mason.runtime.process(updateComponents({ surfaceId, components }));
mason.runtime.process(updateDataModel({ surfaceId, path, value }));

const mount = mason.mount({ surfaceId, target: el, viewTransitions: true });

// A model-ready instruction prompt for one pack + its golden example:
const prompt = mason.getPrompt('dashboard');
```

`createMasonWebRuntime()` calls `registerAll()` (all 108 `<fx-*>` elements),
builds a `WeaverRuntime` over `[Basic, core, dashboard, editorial]` with a
`maxResolvedInstances: 4000` safety budget, composes a `RendererRegistry` from
the Basic renderers (with `createMasonIconResolver()`) + `createAllMasonRenderers()`,
and constructs a `WebSurfaceRenderer` with the Mason theme adapter. `mount()`
optionally wraps an explicit refresh / theme switch in a host-level
`fxTransition()` without fighting Weaver's internal atomic replace.

### Theme adapter & icon resolver

`createMasonThemeAdapter({ catalogIds })` returns `{ customProperties: {} }` for
any non-Mason `catalogId`, and otherwise maps `primaryColor → --fx-accent` (the
OKLCH `color-mix()` rules in `tokens.css` then derive glow, subtle tint, ring
and agent-state shimmer from that one write) and `radius → --fx-radius-md` /
`--fx-radius-lg` (`sm` 6/10px, `md` 8/14px, `lg` 12/18px). Every emitted key
matches `/^--[A-Za-z_][A-Za-z0-9_-]*$/` with string values.

`createMasonIconResolver()` backs the Basic `Icon` component with Mason's 24×24
registries: it extracts `<path d="…">` data from the 77 core glyphs (converting
circles/rects/lines/polylines to paths so the silhouette survives Basic's
fill-based render) and the 7 brand marks, with camelCase Basic aliases
(`arrowBack → arrow-left`). Mason's own `Icon` component does not use it — it
renders `<fx-icon>` directly (core, `brand:*`, `lucide:*`), preserving full
stroke fidelity.

### Verified golden examples

`MASON_CORE_EXAMPLE`, `MASON_DASHBOARD_EXAMPLE` and `MASON_EDITORIAL_EXAMPLE`
are production-shaped `A2UIV091PromptExample` sequences built with the canonical
producer. They demonstrate live DataBinding, `agentState`, a `List` template
with relative paths, and an outbound action, and each passes
`generateA2UIV091Prompt()`'s built-in scratch-runtime validation with zero
issues.

### `Organisms/Weaver A2UI Showcase`

`src/weaver/WeaverShowcase.stories.ts` (`themeMatrix`, Light + Dark) mounts live
`masonDashboardCatalog` and `masonCoreCatalog` surfaces from real
`@cylayo/weaver-core` + `@cylayo/weaver-web` JSONL streams: a **Stream live
data** button pushes KPI / chart / table updates through `runtime.process(...)`,
an **agentState** button walks `thinking → streaming → updated →
needs-approval`, an A2UI `Button` inside a `List`-templated `Card` emits an
outbound action envelope (shown live), and **Record & replay session** round-trips
the trace through `createWeaverTraceRecorder()` + `parseWeaverTrace()` +
`replayWeaverTrace()` with zero divergences.

---

## Verification

`scratch-tools/verify.mjs` drives the built Storybook in headless Chrome via
`playwright-core` (system Chrome, no bundled browser). It asserts measured
pill geometry and mid-flight stretch, top-layer stacking, keyboard selection,
toast stacking/timers, slider pointer and keyboard input, plus reduced-motion
and light-theme behaviour. The Phase 5 cross-batch smoke pass (107-tag
`customElements.get` count, duplicate-story-id detection, and the interactive
section checks — announcement dismiss, editorial-menu Esc, pricing
monthly↔annual roll, newsletter validate + submit, blog category filter, gallery
lightbox open/Esc, kanban `Space → ArrowRight → Space` — plus regression
spot-checks on the prior showcases) is driven the same way against the
`Sections/Landing & Editorial Showcase`. Run it with the static server up:

```bash
node scratch-tools/serve.mjs storybook-static 7007
node scratch-tools/verify.mjs
```

`scratch-tools/verify-6a.mjs` is the Phase 6A counterpart. Against the same
running server it asserts the 108-tag registry, proves interruptible physics
momentum conservation in the browser (positive velocity at a mid-flight
reversal, sign flip to negative, clean settle, and synchronous zero-velocity
snap under reduced motion), drives `fxTransition()` (single and rapid
double-trigger) with zero unhandled rejections, verifies live OKLCH
`color-mix(in oklch, …)` derivation when only `--fx-accent` changes, and renders
the 6-instance `<fx-shader-surface>` pool to confirm every canvas has painted
pixels while `getPoolStats().webglContexts ≤ 1`. It closes with the same
regression spot-checks on the four tier showcases.

```bash
node scratch-tools/serve.mjs storybook-static 7007
node scratch-tools/verify-6a.mjs
```

`scratch-tools/verify-6b.mjs` is the Phase 6B counterpart. Against the running
server it asserts the 108-tag registry and 619-story / 0-duplicate-id build,
then drives `<fx-surface>`, `<fx-card>`, `<fx-stat-card>`, `<fx-data-table>` and
`<fx-chart>` through the full `idle → thinking → streaming → updated →
needs-approval` cycle — checking `aria-busy="true"` on `thinking` / `streaming`
(absent otherwise), `fx-agent-state-change` firing with `{ state, previous }`,
distinct OKLCH ring colours per state, and (under reduced motion) `animation:
none` with `::after` hidden while the static hairlines stay distinct. It then
proves the retrofits: `<fx-tabs>` rapid `1 → 4 → 2` lands on tab 2 with <1.5px
drift, `<fx-pagination variant="dots">` `1 → 4 → 2` settles on dot 2 after a
mid-flight dash-stretch, `<fx-drawer side="bottom">` keeps `open` after an
under-threshold drag and dismisses with `reason: "drag"` on a flick, and
`<fx-chart>` crosshair scrubbing glides then snaps deterministically on
keyboard and instantly under reduced motion. It closes on the scroll-driven
checks (`@supports` validity, native-timeline opt-in, reduced-motion
suppression) and the six regression showcases.

```bash
node scratch-tools/serve.mjs storybook-static 7007
node scratch-tools/verify-6b.mjs
```

---

## References

Reference `.exode` JSON files live in `references/sprint-1/`,
`references/sprint-2/`, and the Tier 2 molecule folders
`references/molecules-3a|3b|3c/` (each with a `MOTION-NOTES.md`). Do not edit
them; they are the canonical motion source. `Toast.exode` is a ZIP archive —
expand it to read `document.json`.

---

## Mason Agent Studio (`examples/agent-studio/`)

`examples/agent-studio/` is a standalone, zero-dependency reference application
connecting `mason/weaver` (`v1.1.0`) and `@cylayo/weaver-web` (`0.3.1`) HTTP/SSE
transport (`createBrowserA2UIHttpSseTransport` + `createA2UITransportSession`)
to a pure-Node (`>= 20`) streaming backend (`server/server.mjs` on port `6120`,
Vite studio UI on port `6121` with `/api` proxied same-origin). It supports both
Zero-Key Mock Streaming (`server/mock-agent.mjs`) and Live LLM Streaming
(`server/llm-provider.mjs` for OpenAI/compatible, Gemini, and Anthropic with
server-side `WeaverRuntime` validation and 1-shot `describeWeaverError()`
self-repair), while `tsconfig.build.json` excludes `examples/**` so `dist/`
and Storybook output remain isolated.

---

## Mason Component Explorer & GitHub Pages (`site/`)

`site/` is the branded **Mason Component Explorer** dogfooding our own `<fx-*>`
Web Components (`<fx-navbar>`, `<fx-sidebar>`, `<fx-command-palette>`,
`<fx-shader-surface>`, `<fx-bento-grid>`, `<fx-tabs>`, `<fx-code-block>`,
`<fx-toast-stack>`) across all **108 registered tags** and **2,590 icons**.

- **Subpath-safe icons:** `registerLucideLibrary()` (`src/icons/lucide.ts`)
  resolves `./icons/lucide` against `document.baseURI` when omitted or relative
  so both `/` and nested subpaths (`/mason/`, `/mason/storybook/`) resolve
  offline SVGs cleanly.
- **Local dev & build:**
  - `npm run site:dev` — starts Vite on `http://127.0.0.1:6122`
  - `npm run site:build` — builds self-contained Explorer to `dist-site/`
  - `npm run build:pages` — builds `dist-site/` + `storybook-static/` and
    assembles `dist-pages/` (`./` Explorer + `./storybook/` Storybook + `.nojekyll`)
- **CI deployment:** `.github/workflows/pages.yml` builds and deploys
  `dist-pages/` to GitHub Pages on every push to `main`. `tsconfig.build.json`
  excludes `site/**` so `dist/` library artifacts stay completely isolated.
