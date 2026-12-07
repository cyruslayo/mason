/**
 * Local, self-hosted `lucide-static` integration.
 *
 * Lucide ships its SVGs on a 24-unit grid at a 2px stroke. We self-host the
 * `icons/` directory (served by Storybook at `/icons/lucide`) and register a
 * lazy resolver so `<fx-icon name="lucide:rocket">` resolves offline — no CDN.
 *
 * The `mutator` normalises every mark to the design system's stroke: it rides
 * the `--fx-icon-stroke` custom property (so a single attribute can retune a
 * whole forest of icons) and forces `currentColor` so icons inherit ink.
 */

import { registerIconLibrary } from './registry';

/** Normalise a resolved lucide `<svg>` onto the house stroke contract. */
export const normalizeLucideSvg = (svg: SVGSVGElement): void => {
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('fill', 'none');
  // A CSS variable is only valid in a declaration, never a presentation
  // attribute; inline style beats lucide's baked `stroke-width="2"`.
  svg.style.setProperty('stroke-width', 'var(--fx-icon-stroke, 1.5)');
};

/**
 * Resolve the Lucide `icons/` base path.
 *
 * - Explicit absolute URLs (`http://`, `https://`, or `/...`) are preserved
 *   (trailing slashes stripped) for 100% backward compatibility.
 * - Omitted or relative paths (e.g. `./icons/lucide`) resolve against
 *   `document.baseURI` in the browser so non-root subpaths like `/mason/` and
 *   `/mason/storybook/` work automatically, falling back to `'/icons/lucide'`
 *   in SSR/Node.
 */
export const resolveLucideBasePath = (basePath?: string): string => {
  if (
    basePath &&
    (basePath.startsWith('http://') ||
      basePath.startsWith('https://') ||
      basePath.startsWith('/'))
  ) {
    return basePath.replace(/\/+$/, '');
  }

  if (typeof document !== 'undefined' && document.baseURI) {
    return new URL(basePath ?? './icons/lucide', document.baseURI).href.replace(/\/+$/, '');
  }

  return (basePath ?? '/icons/lucide').replace(/\/+$/, '');
};

/**
 * Register the `'lucide'` library. `basePath` is where the `icons/` directory
 * is served; omitting it resolves `./icons/lucide` relative to `document.baseURI`.
 */
export const registerLucideLibrary = (basePath?: string): void => {
  const base = resolveLucideBasePath(basePath);
  registerIconLibrary('lucide', {
    resolver: (name: string) => `${base}/${name}.svg`,
    mutator: normalizeLucideSvg,
  });
};
