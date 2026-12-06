/**
 * Mason surface-theme bridge for Weaver A2UI v0.9.1.
 *
 * A2UI carries an optional `theme` object on `createSurface`. This module is
 * the single trusted translation from that validated object to Mason custom
 * properties. It deliberately maps only two levers:
 *
 *  - `primaryColor` → `--fx-accent`. The OKLCH `color-mix()` rules in
 *    `tokens.css` then derive glow, subtle tint, ring and every agent-state
 *    shimmer from that one accent, so a single write retunes the whole surface.
 *  - `radius` → `--fx-radius-md` / `--fx-radius-lg`, keeping the small radius
 *    (and the pill) fixed to the house scale.
 *
 * Values are always strings and every emitted key matches
 * `/^--[A-Za-z_][A-Za-z0-9_-]*$/`, which is exactly what `WebSurfaceRenderer`
 * re-validates before it applies them.
 */

import type { JsonObject as WeaverJsonObject } from '@cylayo/weaver-core';
import type { WebSurfaceThemeAdapter, WebSurfaceThemeInput } from '@cylayo/weaver-web';

/** JSON Schema for the Mason theme object (`$defs.theme` in every catalog). */
export const MASON_THEME_SCHEMA: WeaverJsonObject = {
  type: 'object',
  description:
    'Optional surface theme. Use primaryColor to retune every accent-derived glow and radius to retune panels.',
  properties: {
    mode: {
      type: 'string',
      enum: ['dark', 'light'],
      description: 'Preferred colour mode for the surface.',
    },
    primaryColor: {
      type: 'string',
      pattern: '^#[0-9a-fA-F]{6}$',
      description: 'Primary accent as a #RRGGBB hex value.',
    },
    radius: {
      type: 'string',
      enum: ['sm', 'md', 'lg'],
      description: 'Panel radius scale.',
    },
  },
  additionalProperties: false,
};

type RadiusScale = 'sm' | 'md' | 'lg';

const RADIUS_TOKENS: Readonly<Record<RadiusScale, { md: string; lg: string }>> = {
  sm: { md: '6px', lg: '10px' },
  md: { md: '8px', lg: '14px' },
  lg: { md: '12px', lg: '18px' },
};

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

const readString = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

/**
 * Creates the trusted theme adapter for one or more Mason catalog ids.
 *
 * Any `catalogId` outside `catalogIds` yields `{ customProperties: {} }`, so a
 * shared runtime never leaks Mason tokens onto a foreign catalog's surface.
 */
export const createMasonThemeAdapter = (options: {
  catalogIds: readonly string[];
}): WebSurfaceThemeAdapter => {
  const ids = new Set(options.catalogIds);
  return (input: Readonly<WebSurfaceThemeInput>) => {
    if (!ids.has(input.catalogId)) return { customProperties: {} };

    const customProperties: Record<string, string> = {};
    const theme = input.theme;
    if (theme !== undefined && theme !== null && typeof theme === 'object') {
      const primaryColor = readString(theme.primaryColor);
      if (primaryColor !== undefined && HEX_COLOR.test(primaryColor)) {
        customProperties['--fx-accent'] = primaryColor;
      }

      const radius = readString(theme.radius);
      if (radius === 'sm' || radius === 'md' || radius === 'lg') {
        customProperties['--fx-radius-md'] = RADIUS_TOKENS[radius].md;
        customProperties['--fx-radius-lg'] = RADIUS_TOKENS[radius].lg;
      }
    }

    return { customProperties };
  };
};
