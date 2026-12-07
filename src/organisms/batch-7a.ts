/**
 * Isolated Batch 7A registration barrel.
 *
 * Imports `../index` first for existing dependencies (`fx-icon`, `fx-icon-button`,
 * `fx-navbar`, `fx-sidebar`), then registers the three Batch 7A components
 * idempotently without modifying `src/index.ts` or `src/registry.ts`.
 */

import '../index';
import { FxAppShell } from './fx-app-shell';
import { FxBottomNav } from './fx-bottom-nav';
import { FxFab } from '../atoms/fx-fab';

export function registerBatch7A(): void {
  if (!customElements.get('fx-bottom-nav')) {
    customElements.define('fx-bottom-nav', FxBottomNav);
  }
  if (!customElements.get('fx-fab')) {
    customElements.define('fx-fab', FxFab);
  }
  if (!customElements.get('fx-app-shell')) {
    customElements.define('fx-app-shell', FxAppShell);
  }
}

registerBatch7A();

export { FxAppShell } from './fx-app-shell';
export type { AppShellMode, ShowBottomNav } from './fx-app-shell';
export { FxBottomNav } from './fx-bottom-nav';
export type { BottomNavItem } from './fx-bottom-nav';
export { FxFab } from '../atoms/fx-fab';
export type { FabAction } from '../atoms/fx-fab';
