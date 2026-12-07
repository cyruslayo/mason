/**
 * `mason/weaver` — the A2UI v0.9.1 bridge.
 *
 * A framework-free adapter that renders Weaver A2UI surfaces using Mason's
 * `<fx-*>` custom elements. It ships three lean catalog packs, pure renderers,
 * a theme adapter, an icon resolver, verified prompt examples, and a one-call
 * host runtime.
 *
 * Weaver is an optional peer: nothing here runs unless a host imports this
 * subpath, and `mason`'s core entry stays 100% Weaver-free.
 */

export {
  MASON_CORE_CATALOG_ID,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_EDITORIAL_CATALOG_ID,
  MASON_MOBILE_CATALOG_ID,
  MASON_CATALOG_IDS,
  MASON_CATALOGS,
  masonCoreCatalog,
  masonDashboardCatalog,
  masonEditorialCatalog,
  masonMobileCatalog,
} from './catalogs';

export { MASON_THEME_SCHEMA, createMasonThemeAdapter } from './theme';
export { createMasonIconResolver } from './icons';

export {
  createMasonCoreRenderers,
  createMasonDashboardRenderers,
  createMasonEditorialRenderers,
  createMasonMobileRenderers,
  createAllMasonRenderers,
} from './renderers';

export {
  MASON_CORE_EXAMPLE,
  MASON_DASHBOARD_EXAMPLE,
  MASON_EDITORIAL_EXAMPLE,
  MASON_MOBILE_EXAMPLE,
  MASON_PROMPT_EXAMPLES,
} from './examples';

export {
  registerMasonCorePack,
  registerMasonDashboardPack,
  registerMasonEditorialPack,
  registerMasonMobilePack,
  registerMasonWeaverElements,
} from './register';

export { getMasonPrompt } from './catalogs-entry';
export { createMasonWebRuntime } from './runtime';
export type {
  MasonWebRuntime,
  MasonWebRuntimeOptions,
  MasonMount,
  MasonMountOptions,
  MasonPackName,
} from './runtime';
