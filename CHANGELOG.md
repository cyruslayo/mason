# Changelog

All notable changes to `mason-design-system` are documented in this file.

## [1.4.9] - 2026-12-10

### Added
- **Shared ARIA Forwarding & Shadow IDREF Bridge (`src/atoms/form-utils.ts`):** New internal `AriaForwarding` helper forwards host `aria-required`, `aria-invalid`, and `aria-description` onto the shadow-internal control. Host `aria-describedby` IDREFs are resolved against the host's root node (document or enclosing shadow root), their text is mirrored into a stable visually-hidden `.sr-only` element (`fx-ext-desc-<n>`, `textContent` only), and that mirror ID is merged with Mason's own hint/error IDs without overwriting them. Referenced light-DOM captions are watched with a scoped `MutationObserver` (`characterData`, `childList`, `subtree`) so backend-rendered errors populate and clear live; observers and focus listeners are disconnected in `disconnectedCallback()`.

### Fixed
- **Form Control ARIA Forwarding (`fx-input`, `fx-textarea`, `fx-select`, `fx-combobox`, `fx-search-input`):** Host `aria-required`, `aria-invalid`, `aria-description`, and `aria-describedby` now reach the inner `<input>`, `<textarea>`, or select `role="combobox"` trigger. Explicit host ARIA wins (`"true"` / `"false"` / `"grammar"` / `"spelling"`), otherwise `required`, `invalid`, and non-empty `error` compose into the effective state. `fx-select` gains danger styling for `aria-invalid="true"` while keeping the `var(--fx-ring)` focus ring, empty-string option support, and keyboard navigation intact. No token or `dist/tokens.css` changes.
- **Late-Rendered Captions:** If an `aria-describedby` target does not exist at connect time it is re-resolved on host attribute updates or when the inner control receives focus, so client-rendered error regions populate the mirror without a reconnect.

### Tests
- **`tests/aria-forwarding.test.mjs`:** Permanent static parity plus real-Chromium coverage at `390x844` and `1440x900` in Light and Dark: required/invalid/description forwarding, composition with `required`/`invalid`/`error`, internal hint ID merging, live `"" -> text -> ""` sibling caption mutation, late caption focus re-resolution, disconnect cleanup, keyboard `var(--fx-ring)`, and CDP `Accessibility.getFullAXTree` confirmation of description, required, invalid, and describedby.

## [1.4.8] - 2026-12-10

### Added
- **`fx-tabs` Manual Activation & `label` (`src/molecules/fx-tabs.ts`):** `activation="automatic" | "manual"` (default `automatic`). Manual mode moves roving focus with `ArrowLeft`/`ArrowRight`/`Home`/`End` without changing `value`, moving the active panel, or emitting `fx-change`; `Enter`/`Space` selects and emits. `label` is reflected to `aria-label` on the internal `role="tablist"` (never `title=`).
- **`fx-combobox` Live `options` Property (`src/molecules/fx-combobox.ts`):** Exported `ComboboxOption`; `el.options = [{ value, label }]` updates and re-renders immediately, and the getter returns the same array whether populated via property or the JSON attribute. Pre-upgrade property assignments are replayed through the setter.
- **`fx-list-item` `slot="actions"` (`src/molecules/fx-list-item.ts`):** Interactive rows promote their trailing group to a sibling of the primary region when actions exist, so action controls never nest inside the row (zero nested buttons) and their clicks/keys cannot fire `fx-select`. Action targets keep `var(--fx-ring)` and >= 44px row clearance.
- **`fx-checkbox` `description` + `slot="description"` (`src/atoms/fx-checkbox.ts`):** Muted helper text renders under the label and is wired through a stable `aria-describedby` ID on the internal checkbox; existing error IDs are preserved and never overwritten.
- **`fx-empty-state` Icon Opt-Out & Library (`src/molecules/fx-empty-state.ts`):** `icon="none"` / `icon=""` (and omitting `icon`) renders zero icon elements and zero gap; `icon-library` / `iconLibrary` forwards to the internal `<fx-icon library="...">` (e.g. `zynra`). `slot="visual"` still replaces the built-in glyph.
- **`fx-badge` `tone` (`src/atoms/fx-badge.ts`, `src/tokens/tokens.css`):** `tone="neutral" | "accent" | "success" | "warning" | "danger" | "info"` (default `neutral`) composes with the existing `variant` attribute. Added `--fx-info` / `--fx-info-text` semantic tokens in Light and Dark. Measured Light text ratios: neutral 15.09, accent 11.51, success 6.19, warning 6.38, danger 5.51, info 4.57. Dark: 16.78 / 6.72 / 10.39 / 10.50 / 6.61 / 10.06 — all >= 4.5:1.

### Fixed
- **`fx-button` Loading Keeps Focus (`src/atoms/fx-button.ts`):** `loading` no longer sets the native `disabled` attribute (which ejected keyboard focus to `<body>` mid-save). Instead the inner button gets `aria-disabled="true"` + `aria-busy="true"`, stays focusable, and blocks click/`Enter`/`Space`/submit with `preventDefault()` + `stopImmediatePropagation()`. `disabled` retains its original native behavior. Focus and `var(--fx-ring)` survive `loading: false -> true -> false` across `primary`, `secondary`, `ghost`, and `danger`. Added reflected `loading` / `disabled` properties.
- **`fx-select` Empty-String Options (`src/molecules/fx-select.ts`):** `{ value: "", label: "All" }` is treated as a real selection: the trigger shows its label (not the placeholder), the listbox option is `aria-selected="true"`, and mouse/keyboard selection emits `fx-change` with `{ value: "" }` including the first pick from an initially empty value.
- **Manifest `agent-state` Typing (`scripts/generate-manifests.mjs`):** `agent-state` is now emitted as the exact string union `'idle' | 'thinking' | 'streaming' | 'updated' | 'needs-approval'` (never `boolean`, default `idle`) across `dist/custom-elements.json`, MCP `get_component`, and `dist/llms.txt`; the `dist/entries/*.d.ts` / React types already expose `AgentState`.

### Tests
- **`tests/wave4-ergonomics.test.mjs`:** Permanent static + real-Chromium coverage for all nine fixes at `390x844` and `1440x900` in Light and Dark, including focus retention, empty-option events, manual tabs, options property parity, zero nested list buttons, checkbox `aria-describedby`, icon suppression/library forwarding, badge contrast, and manifest enums.

## [1.4.7] - 2026-12-09

### Added
- **`fx-button` `variant="danger"` (`src/atoms/fx-button.ts`):** Added the Wave 1 destructive companion to `primary`/`secondary`/`ghost`. Danger fills with `var(--fx-danger)` and renders `var(--fx-on-danger, #111214)` for **4.79:1** WCAG 2.1 AA text contrast in both Light and Dark, plus `:host([variant="danger"]) .button:focus-visible { box-shadow: var(--fx-ring), … }`.
- **`--fx-on-danger` Semantic Token (`src/tokens/tokens.css`):** New `#111214` foreground paired with `--fx-danger` (`#e5484d`) in Light and Dark (4.79:1), exported through `dist/tokens.json` under `groups.semantic`.
- **`fx-search-input` & `fx-input` Selection API (`src/molecules/fx-search-input.ts`, `src/atoms/fx-input.ts`):** Public `focus(options?)`, `blur()`, `select()`, `setSelectionRange(start, end, direction?)`, `selectionStart`, `selectionEnd`, and `selectionDirection` forward directly to the internal `<input>`. Getters return `null` before render, setters/methods are safe no-ops, and `focus()` calls made before connection queue until render. Exported into `dist/entries/*.d.ts`.
- **`fx-action-sheet` Per-Item `ariaLabel` (`src/molecules/fx-action-sheet.ts`):** `ActionSheetItem` now accepts optional `ariaLabel` (e.g. `{ label: "Edit", ariaLabel: "Edit Annual Gala" }`) and renders it on that action button while the visible label stays concise.
- **`fx-swipe-row` `label` Attribute (`src/molecules/fx-swipe-row.ts`):** `label` / `label` property applies `role="group"` + `aria-label` on the internal row and never sets `title=` on the host.

### Fixed
- **`fx-swipe-row` Closed-Tray Focus & AT Leakage:** Closed leading/trailing trays are now `inert` (property + attribute) and `aria-hidden="true"`; opening via swipe, `openLeading()`/`openTrailing()` removes both, and `close()` restores them immediately. Removed the extra `tabindex="0"` wrapper stop (`tabindex="-1"` retains programmatic/keyboard handling), so `Tab` goes straight through slotted row links/buttons across long lists. Open-tray actions now use `var(--fx-ring)` on `:focus-visible`.
- **`fx-swipe-row` Semantic Tray Colors:** Replaced hardcoded `#b91c1c` danger fill with `var(--fx-danger)` / `var(--fx-on-danger, #111214)`; `accent` and `neutral` continue to derive from `--fx-*` tokens.
- **`fx-action-sheet` Shadow-Piercing Focus Return:** Closing now captures the deepest opener before `showModal()` and restores focus across shadow roots on Escape, backdrop, Cancel, action selection, and programmatic close. Restoration is skipped when an item handler intentionally moved focus elsewhere (e.g. opened `confirmDialog()` or a form sheet).
- **`fx-action-sheet` Cancelable `fx-request-close`:** `escape`, `backdrop`, and `cancel` now dispatch cancelable `fx-request-close` (`detail: { reason }`); `defaultPrevented` aborts the close. `heading=` remains canonical and all action/cancel targets stay `>= 44px` with `var(--fx-ring)`.
- **Manifest & Regression Coverage:** `dist/custom-elements.json` documents the swipe-row `label` and action shapes, action-sheet `fx-request-close`, and the button `variant` union; `dist/llms.txt` gained a Touch & Input Ergonomics section. Added `tests/wave2-ergonomics.test.mjs` (static + real-Chromium at `390×844` and `1440×900`, Light & Dark) and extended `tests/focus-ring.test.mjs` with `--fx-on-danger` contrast and danger focus-ring coverage.

## [1.4.6] - 2026-12-09

### Added
- **`fx-bottom-nav` Actions, Links & Roving Focus (`src/organisms/fx-bottom-nav.ts`):** `BottomNavItem` now accepts `kind: 'nav' | 'action'`, `href`, and `ariaLabel`. Action items fire `CustomEvent('fx-action', { detail: { id, value, item } })` without changing `value`, moving the indicator, or firing `fx-change`; `href` nav items render `<a href>` with `aria-current="page"` and a cancelable `fx-change` so SPA routers can `preventDefault()`. Arrow keys/`Home`/`End` now move roving `tabindex` focus only (RTL-aware, wrapping, disabled-aware), while `Enter`/`Space` activate.
- **Independent Bottom-Nav Label Tokens:** Public `--fx-bottom-nav-label-size|weight` and `--fx-bottom-nav-active-label-size|weight` custom properties plus `part="label"`, so inactive and active labels can be styled separately without disturbing the selection pill.
- **`fx-sidebar` Default Body Slot (`src/organisms/fx-sidebar.ts`):** Added an unnamed `<slot>` inside the scrollable nav region between `header` and `footer`. Works standalone (empty `.list` collapses) or alongside `items`, with 4px padding parity so slotted focus rings are never clipped.
- **`top-center` / `bottom-center` Toasts & Offset Tokens (`src/molecules/fx-toast-stack.ts`):** Exported `ToastPosition` union now includes `top-center` (and `bottom-center`), with horizontal centering that cannot overflow `390px`. Added public `--fx-toast-offset-top`, `--fx-toast-offset-bottom`, and `--fx-toast-offset-inline` (top/bottom include `env(safe-area-inset-*)`); all `top-*` stacks now enter from above and exit upward.
- **Public `--fx-close-size` Token (`fx-close-button`, `fx-dialog`, `fx-drawer`):** Documented hit-target override that always beats `size` variants, defaulting to `34px` (`44px` on `@media (pointer: coarse)` and on `<=480px` dialog/drawer viewports). `fx-dialog` and `fx-drawer` inherit it directly to their internal close button.
- **`fx-drawer` Detents Hardening:** `detents` now accepts `half` / `full` keywords alongside explicit ratios (`detents="half,full"` === `"0.5,0.92"`); the drag handle is a focusable `role="slider"` with `aria-label`, `aria-valuenow/valuetext`, `--fx-ring` focus, and keyboard `ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`/`Space` detent cycling. Drawer bodies now scroll independently (`overflow-x: hidden`, contained overscroll) at half and full detents.
- **Manifest & Regression Coverage:** `dist/custom-elements.json` now documents `fx-action`, bottom-nav item shape/tokens, the sidebar default slot, `top-center`, `--fx-toast-offset-*`, `--fx-close-size`, and drawer detents; `dist/tokens.json` gained `componentTokens`, and `dist/llms.txt` gained a Mobile Shell Ergonomics section. Added `tests/mobile-shell-ergonomics.test.mjs` (static + real-Chromium) covering every item above.

## [1.4.5] - 2026-12-08

### Fixed
- **WCAG 1.4.11 `--fx-ring` Contrast (`src/tokens/tokens.css`):** Updated default `--fx-ring` to `0 0 0 2px var(--fx-surface-elevated), 0 0 0 4px var(--fx-accent)` in Light theme (6.16:1–6.29:1) and `0 0 0 2px var(--fx-surface-elevated), 0 0 0 4px var(--fx-accent-text)` in Dark theme (6.23:1–6.53:1), preserving `--fx-accent` derivation and consumer `--fx-ring` overrides.
- **Specificity & Cascade `:focus-visible` Clobbers:** Restored `var(--fx-ring)` across all variants and states in `fx-button` (`primary`, `secondary`, `ghost`), `fx-icon-button` (`primary`, `secondary`, `ghost`), `fx-fab` (`accent`, `surface`, `danger`), `fx-social-button` (`darkroom`, `brand`, default), `fx-radio-card` (checked + focused), `fx-stepper` (current step), `fx-split-pane` (divider hairline), `fx-action-sheet` (`action-btn`, `cancel-btn`), `fx-file-input` (`drop`), and `fx-checkbox` (hover + focused).
- **Standardized `var(--fx-ring)` Propagation:** Replaced hardcoded `outline` / custom `box-shadow` focus rules and added missing `:focus-visible` rings in `fx-checkbox`, `fx-radio`, `fx-color-swatch`, `fx-rating`, `fx-pagination`, `fx-calendar`, `fx-list-item`, `fx-video-player`, `fx-select` (`[invalid]`), `fx-input` (`[data-error]`), `fx-tag-input` (`[data-error]`), `form-utils`, `fx-command-palette`, and `fx-feature-grid`.
- **Unclipped Focus Rings (`overflow: hidden`):** Prevented outer `var(--fx-ring)` clipping in `fx-password-input` (`.wave-clip` wrapper), `fx-tabs` (`.bar` `overflow: visible` + `.tabs` padding/negative margin), and `fx-sidebar` (`.list` / `.children` padding + `.nav` negative inline margin).

### Added
- **Permanent Focus-Ring Regression Suite (`tests/focus-ring.test.mjs`):** Verifies Light/Dark `--fx-ring` WCAG 1.4.11 contrast (`>= 3:1`), `var(--fx-ring)` coverage across all audited interactive components, and zero CSS specificity/source-order `box-shadow` clobbers across all 123 `<fx-*>` components.

## [1.4.4] - 2026-12-08

### Added
- **Canonical `heading` Attribute & Property (`fx-dialog`, `fx-drawer`, `fx-alert`, `fx-empty-state`):** Added `heading` / `heading=` without setting `title` on the host element, while keeping `title=` as a backwards-compatible fallback.
- **Cancelable `fx-request-close` & Shadow-Piercing Focus Return:** Dispatches cancelable `fx-request-close` (`detail: { reason }`) on user dismiss (`escape`, `backdrop`, `close-button`, `drag`) for `fx-dialog` and `fx-drawer`, respects nested `defaultPrevented` Escape events, and restores focus across Shadow DOM boundaries on `fx-dialog` close.
- **Warning Toast Variant (`<fx-toast-stack>`, `toast.show()`):** Added `variant: 'warning'` using semantic warning tokens in the polite `role="status"` live region, and exported `ToastVariant`.
- **Safe `value-prefix` Alias (`<fx-stat-card>`):** Added `value-prefix` / `valuePrefix` to avoid shadowing `Element.prefix` (with `prefix=` preserved as a fallback).

### Fixed
- **Subpath `.d.ts` Parity:** Declared all transitive dependency tags in `HTMLElementTagNameMap` across `src/entries/*.ts` so every `(subpath, tag)` in `dist/custom-elements.json` `subpathTags` is present in `dist/entries/<subpath>.d.ts`.
- **Manifest, CLI & Docs Accuracy:** Emitted `fx-confirm`, `fx-cancel`, and `fx-request-close` into `dist/custom-elements.json`, extended `mason audit` House Rule #5 checks to `fx-dialog`/`fx-drawer`/`fx-alert`/`fx-empty-state` (and `headline` on `fx-hero`), updated `confirmDialog()` delete docs, and replaced bare `npx mason` with `npx mason-design-system`.

## [1.4.3] - 2026-12-08

### Added
- **Agent Studio Mobile Pack (`MASON_MOBILE_CATALOG_ID`):** Added the 4th A2UI v0.9.1 pack (`mobile`) across `examples/agent-studio/shared/mock-scenarios.mjs`, `browser-mock-fetch.ts`, `server/server.mjs`, `server/llm-provider.mjs`, and the Studio UI, streaming `<fx-app-shell>`, `<fx-stat-card>`, `<fx-carousel>`, `<fx-list>`, `<fx-bottom-nav>`, `<fx-action-sheet>`, and `<fx-fab>` with interactive delta updates and 0-divergence `replayWeaverTrace()` support.
- **`390×844` Device-Frame Toggle:** Added a `Full` | `Mobile 390×844` viewport frame toggle to the Agent Studio stage toolbar (auto-switching on `Mobile` / `Dashboard` / `Editorial` pack changes while allowing manual override) with a rounded phone bezel and status-bar pill.

### Changed
- **Normalized `package.json` `bin` Paths (`npm pkg fix`):** Normalized `"bin"` entries to `"bin/mason.mjs"` so `npm pack --dry-run` emits zero `bin` cleanup warnings while preserving `repository.url` for npm Sigstore provenance.
- **GitHub Actions Upgrade:** Upgraded `actions/checkout@v4` -> `@v5` and `actions/setup-node@v4` -> `@v5` across `.github/workflows/ci.yml`, `pages.yml`, and `publish.yml`, and aligned workflows on Node `24` (ensuring npm `11.5.1+` for OIDC Trusted Publishing).

## [1.4.2] - 2026-12-07

### Added
- **Dual `bin` Alias:** `package.json` now exposes both `mason` and `mason-design-system` binaries pointing to `./bin/mason.mjs` so cold `npx -y mason-design-system ...` works directly.
- **Cold Tarball Install Test (`tests/tarball.test.mjs`):** Packs a real `.tgz` archive, installs it in an isolated `os.tmpdir()` consumer project, verifies both `node_modules/.bin/mason` and `node_modules/.bin/mason-design-system`, exercises `init`, `info`, `map`, `audit`, stdio MCP `get_template` + `audit_workspace`, and verifies ESM export resolution.
- **Automated Provenance Publish Workflow (`.github/workflows/publish.yml`):** Tag-triggered (`v*`) and manual `workflow_dispatch` (`dry_run`) release pipeline with strict tag-to-`package.json` version gating, full typecheck/build/test gates, and `npm publish --provenance --access public` (supporting npm OIDC Trusted Publishing or `NPM_TOKEN`).
- **Line-Ending Enforcement (`.gitattributes`):** Enforces LF line endings (`text eol=lf`) on `bin/*.mjs` and `scripts/*.mjs`.

### Changed
- **npm Publish Readiness (`package.json`):** Removed `"private": true`, added `repository`, `homepage`, `bugs`, `engines` (`>=20.0.0`), `publishConfig` (`access: "public"`), `description`, and `keywords`.
- **Leaner Published Tarball:** Excluded `dist/**/*.map` source maps from `"files"` (`!dist/**/*.map`), cutting packed tarball size by more than half while preserving all `.js`, `.d.ts`, `.css`, `.json`, and `.txt` manifests.
- Added `*.tgz` to `.gitignore`.

## [1.4.1] - 2026-12-07

### Added
- **Built-In Zero-Dependency Stdio MCP Server (`cli/mcp/` + `mason mcp`):**
  - `npx mason-design-system mcp` starts a newline-delimited JSON-RPC 2.0 stdio server using Node built-ins only, with strict stdout hygiene (diagnostics to `stderr`).
  - **6 MCP Tools:** `search_components`, `get_component`, `get_tokens`, `get_template`, `map_from_library`, and `audit_workspace` sharing pure helper logic with `cli/commands/`.
  - **4 MCP Resources:** `mason://llms.txt`, `mason://custom-elements`, `mason://tokens`, and `mason://migration-map`.
  - **4 MCP Prompts:** `mason-migrate`, `mason-build`, `mason-mobile`, and `mason-weaver`.
  - `mason mcp --print-config [--client claude|cursor|codex|generic]` prints ready-to-paste client configuration.
- **Non-Destructive `.mcp.json` Integration:** `mason init` creates or merges `mcpServers.mason` into `.mcp.json` while preserving existing `mcpServers` entries (opt-out via `--no-mcp`, dry-run safe).
- **Enriched Template Manifests:** `dist/custom-elements.json` now includes `htmlSnippet`, `esmSnippet`, and `subpaths` for all 5 Full Page Templates.
- **Permanent Stdio MCP Test Suite (`tests/mcp.test.mjs`):** Spawns `node bin/mason.mjs mcp` over stdio pipes to verify handshake, tools, resources, prompts, protocol error codes, and zero stray stdout output.

### Changed
- Updated all 4 `skills/mason-*/SKILL.md` playbooks to prefer Mason MCP tools when connected, with `npx mason-design-system` CLI fallback.

## [1.4.0] - 2026-12-07

### Added
- **Build-Time Ground-Truth Manifests (`scripts/generate-manifests.mjs`):**
  - `dist/custom-elements.json` (`schemaVersion: "1.0.0"`, all 123 `<fx-*>` tags with attributes, members, events, slots, CSS parts, recommended subpaths, House Rule #5 notes, and 5 Full Page Templates).
  - `dist/tokens.json` (structured token groups, Dark/Light defaults, OKLCH `color-mix()` derivations, and 5 WCAG 2.1 AA accent presets).
  - `dist/migration-map.json` (source-validated crosswalk across `shadcn`, `mui`, `chakra`, `bootstrap`, `ionic`, and `html`, plus `--fx-*` token crosswalk).
  - `dist/llms.txt` (compact Markdown orientation guide for coding agents).
- **Zero-Runtime React JSX Types (`mason-design-system/react`):** `FxIntrinsicElements` for all 123 `<fx-*>` tags across React 17/18/19 (`JSX.IntrinsicElements` and `react` module augmentation) plus `onFxEvent()` helper, with zero React dependency.
- **Zero-Dependency `mason` CLI (`bin/mason.mjs` + `cli/`):** `mason init`, `mason info`, `mason map`, `mason audit [--strict]`, and `mason skills <list|install>`.
- **4 Portable Agent Skills (`skills/`):** `mason-migrate`, `mason-build`, `mason-mobile`, and `mason-weaver` (`SKILL.md`).
- **Permanent Test Suites:** `tests/manifests.test.mjs` and `tests/cli.test.mjs`, plus React JSX, CLI security-hygiene, and new export checks across existing suites.

## [1.3.0] - 2026-12-07

### Added
- **6 Desktop Power Components (123 total tags):**
  - Molecules: `<fx-popover>`, `<fx-select>` (with adaptive mobile bottom sheet), `<fx-confirm-dialog>` + Promise-based `confirmDialog()` helper, `<fx-description-list>`, and `<fx-bulk-bar>`.
  - Organism: `<fx-tree-view>` (WAI-ARIA hierarchical tree with keyboard navigation, multi-select, filter highlight, and lazy loading).
- **Upgraded `<fx-date-picker mode="range" presets>`:** Range selection mode with built-in date presets and `fx-range-change` event.
- **5 Copy-Ready Full Page Templates:** `SaaS App Shell`, `Mobile PWA`, `Workspace Settings`, `Auth & Onboarding`, and `AI Agent Workspace` in Storybook (`Templates/Page Templates`) and Mason Component Explorer (`#/templates` and `#/templates/<slug>`).
- **Updated `mason-design-system/dashboard`:** Curated 28-component operational slice (+ 21 transitive Shadow DOM dependencies) including all 6 Phase 8 components while excluding unrelated heavy tags.

### Changed
- Consolidated Batch 8A & 8B motion sidecars into `src/tokens/motion.ts` under **Phase 8 — Desktop Overlays, Trees & Bulk Actions**, and removed temporary batch registration shims.
- Updated Explorer (`site/src/`), `tests/bundle-closure.test.mjs`, `tests/consumer-types.test.mjs`, `tests/security-hygiene.test.mjs`, and `scripts/verify-pages-links.mjs` for 123/123 components and 5/5 page templates.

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
