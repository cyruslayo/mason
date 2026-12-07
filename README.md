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
| `mason-design-system/tokens.css` | OKLCH tokens, light/dark themes, agent-state shimmers | CSS |
| `mason-design-system/icons/manifest` | JSON manifest of all 2,590 icons | JSON |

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
npm test              # Run permanent node:test suite (5 suites)
npm run typecheck     # Typecheck src/ and .storybook/
npm run site:dev      # Run Mason Component Explorer locally
npm run studio:server # Run Agent Studio HTTP/SSE backend (port 6120; requires built dist/)
npm run studio:dev    # Run Agent Studio Vite frontend (port 6121)
npm run storybook     # Run Storybook locally (port 6006)
```

## License

MIT © 2026 cyruslayo
