# Mason Design System

Framework-agnostic Web Components (`<fx-*>`) built for kinetic interfaces and live AI agent streams.

- **123 Custom Elements** across Atoms (38), Molecules & Controls (47), Organisms (21), and Page Sections (17)
- **5 Copy-Ready Full Page Templates** (`SaaS App Shell`, `Mobile PWA`, `Workspace Settings`, `Auth & Onboarding`, `AI Agent Workspace`) in Explorer (`#/templates`) & Storybook
- **2,590 Icons** (77 core + 7 brand + 2,506 self-hosted Lucide SVGs)
- **Interruptible Spring Physics & OKLCH Materiality** with `data-theme="dark" | "light"` and `--fx-accent` retuning
- **WCAG 2.1 AA Verified** focus, contrast, keyboard navigation, and reduced-motion support
- **A2UI v0.9.1 Bridge (`mason/weaver`)** with a DOM-free Node/edge catalog & prompt entry (`mason/weaver/catalogs`)

## Live Demos

- **Component Explorer:** https://cyruslayo.github.io/mason/
- **Agent Studio (A2UI v0.9.1):** https://cyruslayo.github.io/mason/studio/
- **Storybook:** https://cyruslayo.github.io/mason/storybook/

## Quickstart

```bash
npm install mason-design-system
```

Import the design tokens once at your app root, then import only the subpaths you need (each element subpath registers its custom elements idempotently and augments `HTMLElementTagNameMap`):

```ts
import 'mason-design-system/tokens.css';
import 'mason-design-system/atoms';

const btn = document.createElement('fx-button');
btn.setAttribute('variant', 'primary');
btn.textContent = 'Deploy';
document.body.appendChild(btn);
```

### Granular Subpath Exports

| Subpath | Contents | Side Effects |
| --- | --- | --- |
| `mason-design-system` | Full barrel (all 123 elements + `confirmDialog()` + kinetic primitives) | Registers all 123 tags |
| `mason-design-system/kinetic` | Spring physics, `fxTransition`, OKLCH helpers, `agentState` | Pure / tree-shakeable |
| `mason-design-system/icons` | `<fx-icon>`, icon registry, `registerLucideLibrary()` | Registers `fx-icon` |
| `mason-design-system/atoms` | 38 atomic primitives (incl. `fx-fab`) | Registers atom tags |
| `mason-design-system/molecules` | 47 composed controls & pickers (incl. `fx-popover`, `fx-select`, `fx-confirm-dialog`, `fx-description-list`, `fx-bulk-bar`, `<fx-date-picker mode="range">`) | Registers molecule tags |
| `mason-design-system/organisms` | 21 workspace organisms (`fx-tree-view`, `fx-app-shell`, `fx-bottom-nav`, `fx-carousel`, `fx-chart`, ...) | Registers organism tags |
| `mason-design-system/dashboard` | Curated 28-component subset (+ 21 transitive deps) for Agentic Dashboards | Registers dashboard tags |
| `mason-design-system/mobile` | Curated 20-component mobile & adaptive app-shell slice | Registers mobile tags |
| `mason-design-system/sections` | 17 marketing & page sections (`fx-hero`, `fx-pricing-table`, ...) | Registers section tags |
| `mason-design-system/weaver` | Browser A2UI v0.9.1 runtime (`createMasonWebRuntime()`) | Registers Weaver pack tags |
| `mason-design-system/weaver/catalogs` | **DOM-free** A2UI catalogs, theme schema, golden examples & `getMasonPrompt()` | Pure JS (Node / Edge) |
| `mason-design-system/react` | Zero-runtime React 17/18/19 JSX `IntrinsicElements` types for all 123 `<fx-*>` tags + `onFxEvent()` | Pure / zero `<fx-*>` bundle |
| `mason-design-system/tokens.css` | OKLCH tokens, light/dark themes, agent-state shimmers | CSS |
| `mason-design-system/icons/manifest` | JSON manifest of all 2,590 icons | JSON |
| `mason-design-system/custom-elements.json` | Custom Elements Manifest (`schemaVersion: "1.0.0"`) for all 123 tags | JSON |
| `mason-design-system/tokens.json` | Structured token groups, Dark/Light values, OKLCH derivations & 5 WCAG presets | JSON |
| `mason-design-system/migration-map.json` | Source-validated crosswalk from shadcn, MUI, Chakra, Bootstrap, Ionic & HTML | JSON |
| `mason-design-system/llms.txt` | Token-efficient Markdown orientation guide for coding agents | Text |

## Agent-First DX (`v1.4.2`)

Drop `mason-design-system` into any existing app using the zero-dependency `mason` CLI (available as both `mason` and `mason-design-system`) and built-in stdio MCP server:

```bash
npx -y mason-design-system init   # Detect framework/UI lib, write mason.setup.css, mason-jsx.d.ts, .mcp.json & skills
npx mason-design-system info fx-tree-view
npx mason-design-system map AlertDialog --from shadcn
npx mason-design-system map --tokens --from tailwind
npx mason-design-system audit --strict
npx mason-design-system skills install --target auto
npx mason-design-system mcp --print-config      # Print .mcp.json / Codex client config snippet
```

### Built-In Stdio MCP Server (`npx mason-design-system mcp`)

`mason init` automatically registers `mcpServers.mason` in `.mcp.json` (non-destructively preserving any existing servers). The zero-dependency stdio JSON-RPC 2.0 server exposes:

- **6 Tools:** `search_components`, `get_component`, `get_tokens`, `get_template`, `map_from_library`, `audit_workspace`
- **4 Resources:** `mason://llms.txt`, `mason://custom-elements`, `mason://tokens`, `mason://migration-map`
- **4 Prompts:** `mason-migrate`, `mason-build`, `mason-mobile`, `mason-weaver`

Four portable `SKILL.md` playbooks ship under `skills/`: `mason-migrate`, `mason-build`, `mason-mobile`, and `mason-weaver`.

## Weaver A2UI v0.9.1 Quickstart

### Browser Host (`mason-design-system/weaver`)

```ts
import 'mason-design-system/tokens.css';
import { createMasonWebRuntime } from 'mason-design-system/weaver';

const mason = createMasonWebRuntime({
  packs: ['dashboard'],
  onServerEvent: (evt) => console.log('Action from surface:', evt),
});

const mount = mason.mount({
  surfaceId: 'ops',
  target: document.getElementById('surface')!,
});
```

### Pure-Node / Edge Backend (`mason-design-system/weaver/catalogs`)

Zero DOM globals, zero `<fx-*>` classes, zero `gsap`, zero `@cylayo/weaver-web`:

```ts
import { createBasicCatalogV091Registration, createWeaverRuntime } from '@cylayo/weaver-core';
import { MASON_CATALOGS, getMasonPrompt } from 'mason-design-system/weaver/catalogs';

const promptResult = getMasonPrompt('dashboard', { mode: 'create' });
if (!promptResult.ok) throw new Error(promptResult.error.code);

const runtime = createWeaverRuntime({
  catalogs: [createBasicCatalogV091Registration(), ...MASON_CATALOGS],
});
```

## Local Scripts

```bash
npm run build         # Build dist/ ESM bundles, .d.ts declarations, and assets
npm test              # Run permanent node:test suite (9 suites)
npm run typecheck     # Typecheck src/ and .storybook/
npm run site:dev      # Run Mason Component Explorer locally
npm run studio:server # Run Agent Studio HTTP/SSE backend (port 6120; requires built dist/)
npm run studio:dev    # Run Agent Studio Vite frontend (port 6121)
npm run storybook     # Run Storybook locally (port 6006)
```

## Publishing & Provenance Releases

Releases are automated via `.github/workflows/publish.yml`:

- **Tag-triggered (`v*`):** Verifies the Git tag matches `package.json` `version`, runs all typechecks, `npm run build`, and `npm test` (including `tests/tarball.test.mjs`), then publishes with `npm publish --provenance --access public`.
- **Dry-run dispatch:** Trigger `Publish to npm` manually with `dry_run: true` to run `npm publish --dry-run --access public` without publishing.
- **Authentication:** Supports npm OIDC Trusted Publishing (`id-token: write`) configured on npmjs.com or an `NPM_TOKEN` repository secret.

## License

MIT © 2026 cyruslayo
