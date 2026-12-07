/**
 * `mason/weaver/catalogs` — Pure-JS / Zero-DOM A2UI v0.9.1 catalogs & prompts.
 *
 * Safe to import in Node.js, Cloudflare Workers, Deno, Bun, or any edge
 * runtime without `HTMLElement`, `customElements`, `document`, `window`,
 * `gsap`, or `@cylayo/weaver-web`.
 */

import { generateA2UIV091Prompt, type CatalogRegistration } from '@cylayo/weaver-core';

import {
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
  type MasonPackName,
} from './catalogs';
import {
  MASON_CORE_EXAMPLE,
  MASON_DASHBOARD_EXAMPLE,
  MASON_EDITORIAL_EXAMPLE,
  MASON_MOBILE_EXAMPLE,
  MASON_PROMPT_EXAMPLES,
} from './examples';
import { MASON_THEME_SCHEMA } from './theme-schema';

export type { MasonPackName };

export const MASON_PACK_NAMES = ['core', 'dashboard', 'editorial', 'mobile'] as const;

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
  MASON_THEME_SCHEMA,
  MASON_CORE_EXAMPLE,
  MASON_DASHBOARD_EXAMPLE,
  MASON_EDITORIAL_EXAMPLE,
  MASON_MOBILE_EXAMPLE,
  MASON_PROMPT_EXAMPLES,
};

const PACK_TO_CATALOG: Readonly<Record<MasonPackName, CatalogRegistration>> = {
  core: masonCoreCatalog,
  dashboard: masonDashboardCatalog,
  editorial: masonEditorialCatalog,
  mobile: masonMobileCatalog,
};

const PACK_TO_EXAMPLE = {
  core: MASON_CORE_EXAMPLE,
  dashboard: MASON_DASHBOARD_EXAMPLE,
  editorial: MASON_EDITORIAL_EXAMPLE,
  mobile: MASON_MOBILE_EXAMPLE,
} as const;

/**
 * Generates an A2UI v0.9.1 system prompt for one Mason pack paired with its
 * verified golden example.
 */
export function getMasonPrompt(
  pack: MasonPackName,
  config: Omit<Parameters<typeof generateA2UIV091Prompt>[0], 'catalogs' | 'examples'> = {},
): ReturnType<typeof generateA2UIV091Prompt> {
  return generateA2UIV091Prompt({
    ...config,
    catalogs: [PACK_TO_CATALOG[pack]],
    examples: [PACK_TO_EXAMPLE[pack]] as never,
  });
}
