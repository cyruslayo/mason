/**
 * Host ergonomics for mounting Mason A2UI surfaces in the browser.
 *
 * `createMasonWebRuntime()` wires the whole bridge in one call: it guarantees
 * every `<fx-*>` element is registered, builds a Weaver runtime over the Basic
 * catalog plus the three Mason packs, registers the Basic + Mason renderers,
 * and constructs a `WebSurfaceRenderer` with Mason's theme adapter. The result
 * exposes `mount()` and `getPrompt()` so a host can render a surface and hand a
 * model a ready-made instruction prompt.
 */

import {
  createBasicCatalogV091Registration,
  createWeaverRuntime,
  generateA2UIV091Prompt,
  type CatalogRegistration,
  type WeaverRuntime,
  type WeaverRuntimeObserver,
} from '@cylayo/weaver-core';
import {
  RendererRegistry,
  WebSurfaceRenderer,
  createBasicCatalogRendererRegistrations,
  type RendererRegistration,
  type WebServerEventHandoff,
  type WebSurfaceMount,
  type WebSurfaceThemeAdapter,
} from '@cylayo/weaver-web';

import { fxTransition } from '../tokens/view-transitions';

import {
  MASON_CORE_CATALOG_ID,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_EDITORIAL_CATALOG_ID,
  masonCoreCatalog,
  masonDashboardCatalog,
  masonEditorialCatalog,
} from './catalogs';
import { createMasonIconResolver } from './icons';
import { MASON_PROMPT_EXAMPLES } from './examples';
import { registerMasonWeaverElements, type MasonPackName } from './register';
import {
  createMasonCoreRenderers,
  createMasonDashboardRenderers,
  createMasonEditorialRenderers,
} from './renderers';
import { createMasonThemeAdapter } from './theme';

export type { MasonPackName };

const PACK_TO_CATALOG: Readonly<Record<MasonPackName, CatalogRegistration>> = {
  core: masonCoreCatalog,
  dashboard: masonDashboardCatalog,
  editorial: masonEditorialCatalog,
};

const PACK_TO_EXAMPLE = {
  core: MASON_PROMPT_EXAMPLES[0],
  dashboard: MASON_PROMPT_EXAMPLES[1],
  editorial: MASON_PROMPT_EXAMPLES[2],
} as const;

export interface MasonWebRuntimeOptions {
  /** Receives server-bound action envelopes from the rendered surface. */
  onServerEvent?: (event: WebServerEventHandoff) => void;
  /** Overrides the default theme adapter (Mason packs only by default). */
  themeAdapter?: WebSurfaceThemeAdapter;
  /** Overrides the maximum resolved instance budget. Defaults to 4000. */
  maxResolvedInstances?: number;
  /** Adds a Weaver runtime observer (e.g. a trace recorder). */
  observer?: WeaverRuntimeObserver;
  /** Adds extra renderer registrations to the registry. */
  extraRenderers?: readonly RendererRegistration[];
  /** Restricts registration and catalogs to a subset of Mason packs (defaults to all 3). */
  packs?: ReadonlyArray<MasonPackName>;
}

export interface MasonMountOptions {
  surfaceId: string;
  target: Element;
  /**
   * When true, a manual refresh and theme switches run inside a native
   * `fxTransition()` for a compositor-level cross-fade. Off by default so it
   * never competes with Weaver's own atomic subtree replace during streaming.
   */
  viewTransitions?: boolean;
  /** Receives render errors from the mount. */
  onError?: (error: unknown) => void;
}

export interface MasonMount {
  refresh(): void;
  unmount(): void;
  readonly surface: WebSurfaceMount;
}

export interface MasonWebRuntime {
  /** The underlying Weaver runtime (Basic + all three Mason packs). */
  runtime: WeaverRuntime;
  /** The surface renderer shared by every mount. */
  surfaceRenderer: WebSurfaceRenderer;
  /** The catalogs registered on the runtime (Basic first, then the three packs). */
  catalogs: readonly CatalogRegistration[];
  /** Mounts one surface into a target element. */
  mount(options: MasonMountOptions): MasonMount;
  /** Generates a model prompt for one pack plus its golden example. */
  getPrompt(
    pack: MasonPackName,
    config?: Omit<Parameters<typeof generateA2UIV091Prompt>[0], 'catalogs' | 'examples'>,
  ): ReturnType<typeof generateA2UIV091Prompt>;
}

const DEFAULT_PACKS: readonly MasonPackName[] = ['core', 'dashboard', 'editorial'];

const PACK_TO_CATALOG_ID: Readonly<Record<MasonPackName, string>> = {
  core: MASON_CORE_CATALOG_ID,
  dashboard: MASON_DASHBOARD_CATALOG_ID,
  editorial: MASON_EDITORIAL_CATALOG_ID,
};

const PACK_TO_RENDERERS: Readonly<Record<MasonPackName, () => RendererRegistration[]>> = {
  core: createMasonCoreRenderers,
  dashboard: createMasonDashboardRenderers,
  editorial: createMasonEditorialRenderers,
};

const buildRuntime = (options: MasonWebRuntimeOptions): MasonWebRuntime => {
  const activePacks = options.packs ?? DEFAULT_PACKS;
  // Guarantee every <fx-*> element needed by active packs exists regardless of bundler tree-shaking.
  registerMasonWeaverElements(activePacks);

  const basic = createBasicCatalogV091Registration();
  const packCatalogs = activePacks.map((pack) => PACK_TO_CATALOG[pack]);
  const packCatalogIds = activePacks.map((pack) => PACK_TO_CATALOG_ID[pack]);
  const catalogs: readonly CatalogRegistration[] = [basic, ...packCatalogs];

  const created = createWeaverRuntime({
    catalogs,
    safety: { maxResolvedInstances: options.maxResolvedInstances ?? 4000 },
    ...(options.observer === undefined ? {} : { observer: options.observer }),
  });
  if (!created.ok) {
    throw new Error(`Mason Weaver runtime could not start (${created.error.code}).`);
  }
  const runtime = created.value;

  const renderers = new RendererRegistry([
    ...createBasicCatalogRendererRegistrations({
      catalogId: basic.catalogId,
      iconResolver: createMasonIconResolver(),
    }),
    ...activePacks.flatMap((pack) => PACK_TO_RENDERERS[pack]()),
    ...(options.extraRenderers ?? []),
  ]);

  const surfaceRenderer = new WebSurfaceRenderer({
    runtime,
    renderers,
    themeAdapter: options.themeAdapter ?? createMasonThemeAdapter({ catalogIds: packCatalogIds }),
    ...(options.onServerEvent === undefined ? {} : { onServerEvent: options.onServerEvent }),
  });

  const mount = (mountOptions: MasonMountOptions): MasonMount => {
    const result = surfaceRenderer.mount({
      surfaceId: mountOptions.surfaceId,
      target: mountOptions.target,
      ...(mountOptions.onError === undefined
        ? {}
        : { onError: (error: unknown) => mountOptions.onError?.(error) }),
    });
    if (!result.ok) {
      throw new Error(
        `Mason surface "${mountOptions.surfaceId}" could not mount (${result.error.code}).`,
      );
    }
    const surface = result.value;

    return {
      surface,
      refresh: () => {
        if (mountOptions.viewTransitions === true) {
          void fxTransition(() => {
            surface.refresh();
          });
        } else {
          surface.refresh();
        }
      },
      unmount: () => surface.unmount(),
    };
  };

  const getPrompt: MasonWebRuntime['getPrompt'] = (pack, config = {}) =>
    generateA2UIV091Prompt({
      ...config,
      catalogs: [PACK_TO_CATALOG[pack]],
      examples: [PACK_TO_EXAMPLE[pack]] as never,
    });

  return { runtime, surfaceRenderer, catalogs, mount, getPrompt };
};

/**
 * Creates a Mason A2UI web runtime. All three Mason packs are available on one
 * runtime, so a single host can mount core, dashboard and editorial surfaces.
 */
export const createMasonWebRuntime = (options: MasonWebRuntimeOptions = {}): MasonWebRuntime =>
  buildRuntime(options);
