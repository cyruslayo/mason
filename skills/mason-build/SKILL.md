---
name: mason-build
description: Build new desktop web apps and marketing sites with mason-design-system using minimal subpath imports, the 5 Full Page Templates, OKLCH theming, React/Vue/Svelte/vanilla integration, and mason audit.
---

# Mason Web App & Site Builder

Build crisp, kinetic desktop web applications and landing pages with `mason-design-system`.

## 1. Choose the Right Subpath

- `mason-design-system/dashboard` — 28 curated SaaS & ops components (`fx-app-shell`, `fx-navbar`, `fx-sidebar`, `fx-page-header`, `fx-data-table`, `fx-chart`, `fx-stat-card`, `fx-command-palette`, `fx-popover`, `fx-select`, `fx-confirm-dialog`, `fx-description-list`, `fx-bulk-bar`, `fx-tree-view`, `fx-date-picker`).
- `mason-design-system/sections` — 17 marketing & content sections (`fx-hero`, `fx-feature-grid`, `fx-pricing-table`, `fx-testimonial-grid`, `fx-faq-section`, `fx-footer`, `fx-kanban-board`).
- `mason-design-system/atoms`, `/molecules`, `/organisms` — tier-scoped imports.
- `mason-design-system/icons` — `<fx-icon>` + `registerLucideLibrary()` (2,590 icons).
- `mason-design-system/react` — zero-runtime JSX `IntrinsicElements` types for React 17/18/19.

Always import `mason-design-system/tokens.css` once at the app root and set `data-theme="dark"` or `data-theme="light"` on `<html>`.

## 2. Start from the 5 Full Page Templates

When the `mason` MCP server is connected, prefer `get_template({ slug: "saas-app-shell" })`, `search_components(...)`, `get_component({ tag: "fx-tree-view" })`, and `get_tokens(...)`; otherwise use the CLI:
```bash
npx mason-design-system info saas-app-shell
npx mason-design-system info fx-tree-view
```
Available templates: `saas-app-shell`, `mobile-pwa`, `workspace-settings`, `auth-onboarding`, `ai-workspace`.

## 3. Framework Integration

- **React 19:** Render `<fx-button variant="primary">Save</fx-button>` directly with `import 'mason-design-system/react';`.
- **React 18:** Use `onFxEvent(ref.current, 'fx-change', handler)` inside `useEffect` for custom events.
- **Vue / Svelte / Vanilla:** Bind attributes directly and listen for `fx-*` custom events (`fx-change`, `fx-select`, `fx-action`, `fx-open`, `fx-close`).

## 4. Imperative Helpers

```ts
import { confirmDialog, toast } from 'mason-design-system/dashboard';

const ok = await confirmDialog({
  heading: 'Deploy to production?',
  message: 'This will roll out v1.4.0 to all regions.',
  variant: 'warning',
  confirmLabel: 'Deploy',
});
if (ok) toast.show({ title: 'Deployment started', variant: 'success' });
```

## 5. House Rules & Pre-Flight Audit

- Never use `title="..."` on `<fx-hero>` (use `headline="..."`), `<fx-navbar>` (use `page-title="..."`), or `<fx-dialog>`, `<fx-drawer>`, `<fx-alert>`, `<fx-empty-state>`, `<fx-list-item>`, `<fx-action-sheet>`, `<fx-popover>`, `<fx-confirm-dialog>`, `<fx-description-list>` (use `heading="..."`). Use `value-prefix="..."` on `<fx-stat-card>`.
- Always pair `--fx-accent` with `--fx-on-accent` in CSS overrides.
- Run `audit_workspace({ strict: true })` via MCP (fallback: `npx mason-design-system audit --strict`) before shipping.
