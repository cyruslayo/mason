/**
 * Icon registry.
 *
 * Three tiers resolve through one lookup:
 *  1. **Static** — `registerIcons()` stores markup in memory, zero network.
 *  2. **Lazy library** — `registerIconLibrary()` registers a resolver such as
 *     `'lucide'` that maps a name to a self-hosted URL.
 *  3. **Prefix syntax** — `name="lucide:rocket"` or `name="brand:github"`
 *     overrides the `library` attribute.
 *
 * Remote resolution is deduplicated: concurrent callers for the same
 * `${library}:${iconName}` share one in-flight `fetch()` and the sanitized
 * markup is cached in memory. Every caller still receives a fresh element.
 */

import { sanitizeSvg } from './sanitize';

export type IconLibrary = {
  /** Maps an icon name to a self-hosted SVG URL (or any fetchable URL). */
  resolver: (name: string) => string;
  /** Optional post-sanitize normalisation, e.g. stroke-width / currentColor. */
  mutator?: (svg: SVGSVGElement) => void;
};

/** Inner SVG markup or a complete `<svg>` document. */
export type IconEntry = string;

const statics = new Map<string, Map<string, IconEntry>>();
const libraries = new Map<string, IconLibrary>();

/** Sanitized markup strings, keyed `${library}:${name}`. `null` = failed. */
const markupCache = new Map<string, string | null>();

/** Shared in-flight fetch promises, keyed `${library}:${name}`. */
const inflight = new Map<string, Promise<string | null>>();

const keyFor = (library: string, name: string): string => `${library}:${name}`;

const ensureSvg = (entry: IconEntry): string => {
  const trimmed = entry.trim();
  return /^<svg[\s>]/i.test(trimmed)
    ? trimmed
    : `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${trimmed}</svg>`;
};

/** Sanitize one markup string into a detached, caller-owned `<svg>` element. */
const toElement = (markup: string): SVGSVGElement | null => sanitizeSvg(markup);

/** Register static icons for a library. No fetch ever happens for these. */
export const registerIcons = (
  icons: Record<string, IconEntry>,
  library = 'default',
): void => {
  let bucket = statics.get(library);
  if (!bucket) {
    bucket = new Map<string, IconEntry>();
    statics.set(library, bucket);
  }
  for (const [name, entry] of Object.entries(icons)) {
    if (typeof entry === 'string') bucket.set(name, entry);
  }
};

/** Register a lazy resolver library such as `'lucide'`. */
export const registerIconLibrary = (name: string, config: IconLibrary): void => {
  libraries.set(name, config);
};

/** Names registered statically for a library (explorers, manifests). */
export const getRegisteredIconNames = (library = 'default'): string[] =>
  Array.from(statics.get(library)?.keys() ?? []);

const fetchMarkup = (library: string, iconName: string): Promise<string | null> => {
  const key = keyFor(library, iconName);

  if (markupCache.has(key)) return Promise.resolve(markupCache.get(key) ?? null);

  const pending = inflight.get(key);
  if (pending) return pending;

  const config = libraries.get(library);
  if (!config) return Promise.resolve(null);

  const promise = (async (): Promise<string | null> => {
    try {
      const response = await fetch(config.resolver(iconName));
      if (!response.ok) {
        markupCache.set(key, null);
        return null;
      }
      const element = sanitizeSvg(await response.text());
      if (!element) {
        markupCache.set(key, null);
        return null;
      }
      config.mutator?.(element);
      const markup = element.outerHTML;
      markupCache.set(key, markup);
      return markup;
    } catch {
      // A failed lookup resolves to `null`; it never rejects.
      markupCache.set(key, null);
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
};

/** Split `name="prefix:icon"` into its library / icon-name parts. */
export const splitIconName = (
  name: string,
  library = 'default',
): { library: string; name: string } => {
  const colon = name.indexOf(':');
  if (colon > 0) {
    return { library: name.slice(0, colon), name: name.slice(colon + 1) };
  }
  return { library: library || 'default', name };
};

/** True when a lazy resolver library has been registered under `name`. */
export const hasIconLibrary = (name: string): boolean => libraries.has(name);

/**
 * Synchronous lookup restricted to statically registered markup. Used by
 * `<fx-icon>` so built-in glyphs render in the same frame as the attribute
 * write — no microtask, no layout shift.
 */
export const resolveStaticIcon = (
  name: string,
  library = 'default',
): SVGSVGElement | null => {
  if (!name) return null;
  const { library: targetLibrary, name: iconName } = splitIconName(name, library);
  const entry = statics.get(targetLibrary)?.get(iconName);
  return entry !== undefined ? toElement(ensureSvg(entry)) : null;
};

/**
 * Resolve an icon to a fresh, sanitized `<svg>` element.
 *
 * Supports `name="prefix:icon"` syntax, which overrides `library`. Returns
 * `null` for unknown icons or failed loads — never throws.
 */
export const resolveIcon = async (
  name: string,
  library = 'default',
): Promise<SVGSVGElement | null> => {
  if (!name) return null;

  const { library: targetLibrary, name: iconName } = splitIconName(name, library);
  if (!iconName) return null;

  const staticEntry = statics.get(targetLibrary)?.get(iconName);
  if (staticEntry !== undefined) return toElement(ensureSvg(staticEntry));

  const markup = await fetchMarkup(targetLibrary, iconName);
  return markup ? toElement(markup) : null;
};

/** Drop every cached remote lookup (useful for tests). */
export const clearIconCache = (): void => {
  markupCache.clear();
  inflight.clear();
};
