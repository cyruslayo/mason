/**
 * Pure JSON Schema for the Mason A2UI v0.9.1 surface theme object
 * (`$defs.theme` in every catalog).
 *
 * Kept in its own DOM-free module with zero `@cylayo/weaver-web` imports so
 * `mason/weaver/catalogs` stays 100% pure-Node / edge compatible.
 */

import type { JsonObject as WeaverJsonObject } from '@cylayo/weaver-core';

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
