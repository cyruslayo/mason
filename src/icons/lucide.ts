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
 * Register the `'lucide'` library. `basePath` is where the `icons/` directory
 * is served; Storybook mounts it at `/icons/lucide`.
 */
export const registerLucideLibrary = (basePath = '/icons/lucide'): void => {
  const base = basePath.replace(/\/+$/, '');
  registerIconLibrary('lucide', {
    resolver: (name: string) => `${base}/${name}.svg`,
    mutator: normalizeLucideSvg,
  });
};
