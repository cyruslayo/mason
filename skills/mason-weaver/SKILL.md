---
name: mason-weaver
description: Build streaming A2UI v0.9.1 agentic interfaces using mason-design-system/weaver on the frontend and mason-design-system/weaver/catalogs on pure-Node or edge backends.
---

# Mason Weaver A2UI v0.9.1 Playbook

Build generative, streaming AI interfaces with Mason's A2UI v0.9.1 bridge.

## 1. Split Frontend & Pure-Node Backend Imports

- **Backend (Node / Edge, zero DOM):**
  ```ts
  import { MASON_CATALOGS, getMasonPrompt } from 'mason-design-system/weaver/catalogs';
  ```
- **Frontend (Browser):**
  ```ts
  import 'mason-design-system/tokens.css';
  import { createMasonWebRuntime, createMasonThemeAdapter } from 'mason-design-system/weaver';
  ```

## 2. Choose One of the 4 Catalog Packs

- `core` — foundational surfaces, cards, forms, buttons, badges, and layout.
- `dashboard` — operational SaaS & analytics (`StatCard`, `Chart`, `DataTable`, `FilterBar`, `BentoGrid`).
- `editorial` — long-form content, heroes, feature grids, testimonials, and CTAs.
- `mobile` — adaptive mobile shell (`AppShell`, `BottomNav`, `MobileList`, `ActionSheet`, `Fab`, `Carousel`).

Generate the system prompt (< 24,000 chars) for your LLM with:
```ts
const systemPrompt = getMasonPrompt('dashboard');
```

## 3. Mount Runtime & Theme Adapter

```ts
const mason = createMasonWebRuntime({
  packs: ['dashboard'],
  onServerEvent: (evt) => sendToAgent(evt),
});

const mount = mason.mount({
  surfaceId: 'ops',
  target: document.getElementById('surface')!,
});
```
Use `createMasonThemeAdapter()` to sync `data-theme="dark" | "light"` and `--fx-accent` tokens into the Weaver surface.

## 4. `agent-state` Lifecycle & DataBinding Rules

- Stream surface updates through `thinking` -> `streaming` -> `updated` (or `needs-approval` for human-in-the-loop gates).
- **Whole-array DataBinding rule:** Bind array props as a single JSON pointer object (e.g., `series: { path: "/series" }`), never as item-by-item array templates.

## 5. Self-Repair & Trace Replay

- Catch malformed A2UI payloads with `describeWeaverError()` and feed the diagnostic back to the model for 1-shot self-repair.
- Use `replayWeaverTrace()` to deterministically replay recorded SSE sessions during testing.
- When `mason` MCP is connected, use `search_components({ hasAgentState: true })`, `get_tokens(...)`, and `audit_workspace({ strict: true })` (fallback: `npx mason-design-system audit --strict`) to verify generated surfaces and host integration.
