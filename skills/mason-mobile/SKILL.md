---
name: mason-mobile
description: Build mobile PWAs and Capacitor hybrid apps with mason-design-system/mobile using thumb-zone app shells, swipe rows, action sheets, pull-to-refresh, carousels, and multi-detent drawers.
---

# Mason Mobile PWA & Capacitor Playbook

Build native-feeling mobile web apps and Capacitor hybrid apps using the curated `mason-design-system/mobile` slice (20 components + 5 transitive Shadow DOM deps, excluding heavy desktop/editorial components).

## 1. Setup

```ts
import 'mason-design-system/tokens.css';
import 'mason-design-system/mobile';
```
Use `<fx-app-shell mode="mobile" show-bottom-nav="always" safe-area>` (or `mode="auto"` `show-bottom-nav="mobile"` for responsive desktop+mobile apps).

## 2. Thumb-Zone Shell & Navigation

- **Top bar:** `<fx-navbar slot="navbar" back-button page-title="Inbox" safe-area bordered></fx-navbar>` (listen to `fx-back`). Never use `title="..."` on `<fx-navbar>` (House Rule #5).
- **Bottom tabs:** `<fx-bottom-nav slot="bottom-nav"></fx-bottom-nav>` with `items` array (`{ id, label, icon, badge }`) and `fx-change` listener.
- **Floating action:** `<fx-fab icon="plus" label="Compose"></fx-fab>` (supports `extended` pill mode and `actions` speed dial).

## 3. Touch Patterns

- **Inset Lists:** `<fx-list variant="inset">` containing `<fx-list-item heading="..." description="..." icon="..." chevron interactive>`. Use `heading="..."`, never `title="..."`.
- **Swipe Actions:** Wrap `<fx-list-item>` in `<fx-swipe-row>` with `leading` / `trailing` action configs and `fx-swipe-action` listener.
- **Pull to Refresh:** Wrap scrollable content in `<fx-pull-to-refresh>` and call `el.complete()` inside the `fx-refresh` handler.
- **Action Sheets & Multi-Detent Drawers:**
  - `<fx-action-sheet heading="Actions">` for iOS/Android bottom action menus.
  - `<fx-drawer side="bottom" detents="0.4,0.8" detent="0.4">` for swipeable snap sheets (`fx-detent-change`).
- **Carousels:** `<fx-carousel show-dots snap="mandatory">` for horizontal card snapping.
- **Adaptive Select:** `<fx-select mobile-sheet="always">` (from `mason-design-system/dashboard`) opens as a bottom sheet on touch viewports.

## 4. Mobile QA Checklist

- Verify `44x44px` minimum hit targets on all interactive controls.
- Ensure `safe-area` is enabled on `<fx-navbar>` and `<fx-app-shell>` for `env(safe-area-inset-*)`.
- Test at `390x844` in both `data-theme="dark"` and `data-theme="light"` with zero horizontal overflow.
- When `mason` MCP is connected, inspect mobile components with `search_components({ subpath: "mobile" })`, `get_component(...)`, and `get_template({ slug: "mobile-pwa" })`, then run `audit_workspace({ strict: true })` (fallback: `npx mason-design-system audit --strict`).
