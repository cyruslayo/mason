/**
 * Weaver Basic `Icon` resolver backed by Mason's icon registries.
 *
 * Weaver's Basic `Icon` component draws a single
 * `<svg viewBox="0 0 24 24"><path d="…" fill="currentColor"/></svg>`, so the only
 * thing a host can hand it is path data. This resolver extracts that data from
 * Mason's 24×24 registries:
 *
 *  - `core:*` — the 77 built-in UI glyphs (`src/icons/core.ts`). Their markup is
 *    stroke-oriented (paths, circles, rects, lines, …); every primitive is
 *    converted to an equivalent path so the silhouette survives the fill.
 *  - `brand:*` — the solid logotype marks (`src/icons/brands.ts`), already a
 *    single filled `<path>` each.
 *
 * Mason's own catalog `Icon` component does not use this resolver — it renders
 * `<fx-icon>` directly (core, `brand:*` and `lucide:*`), which keeps full
 * stroke fidelity. This resolver exists only so a surface authored against the
 * Basic catalog still resolves the same names.
 */

import type { BasicIconResolver } from '@cylayo/weaver-web';

import { CORE_ICONS } from '../icons/core';
import { BRAND_ICONS } from '../icons/brands';

type Attributes = Readonly<Record<string, string>>;

const NUMBER = /-?\d+(?:\.\d+)?/g;

const attrMap = (element: string): Attributes => {
  const attributes: Record<string, string> = {};
  for (const match of element.matchAll(/([a-zA-Z-]+)\s*=\s*"([^"]*)"/g)) {
    const [, name, value] = match;
    if (name !== undefined && value !== undefined) attributes[name] = value;
  }
  return attributes;
};

const num = (attributes: Attributes, key: string, fallback = 0): number => {
  const raw = attributes[key];
  if (raw === undefined) return fallback;
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : fallback;
};

const circleToPath = (a: Attributes): string => {
  const cx = num(a, 'cx');
  const cy = num(a, 'cy');
  const r = num(a, 'r');
  if (r <= 0) return '';
  return `M${cx - r},${cy}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0Z`;
};

const rectToPath = (a: Attributes): string => {
  const x = num(a, 'x');
  const y = num(a, 'y');
  const w = num(a, 'width');
  const h = num(a, 'height');
  if (w <= 0 || h <= 0) return '';
  const r = Math.max(0, Math.min(num(a, 'rx', 0), Math.min(w, h) / 2));
  if (r === 0) return `M${x},${y}h${w}v${h}h${-w}Z`;
  return (
    `M${x + r},${y}` +
    `h${w - r * 2}` +
    `a${r},${r} 0 0 1 ${r},${r}` +
    `v${h - r * 2}` +
    `a${r},${r} 0 0 1 ${-r},${r}` +
    `h${-(w - r * 2)}` +
    `a${r},${r} 0 0 1 ${-r},${-r}` +
    `v${-(h - r * 2)}` +
    `a${r},${r} 0 0 1 ${r},${-r}Z`
  );
};

const lineToPath = (a: Attributes): string =>
  `M${num(a, 'x1')},${num(a, 'y1')}L${num(a, 'x2')},${num(a, 'y2')}`;

const pointsToPath = (points: string, close: boolean): string => {
  const values = points.match(NUMBER)?.map(Number) ?? [];
  if (values.length < 4) return '';
  const pairs: string[] = [];
  for (let i = 0; i + 1 < values.length; i += 2) {
    pairs.push(`${i === 0 ? 'M' : 'L'}${values[i]},${values[i + 1]}`);
  }
  return pairs.join('') + (close ? 'Z' : '');
};

/** Converts one glyph's SVG fragment markup into a single path `d` string. */
const markupToPath = (markup: string): string => {
  const parts: string[] = [];
  for (const match of markup.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g)) {
    const tag = match[1]?.toLowerCase();
    const body = match[2] ?? '';
    switch (tag) {
      case 'path': {
        const d = attrMap(body)['d'];
        if (d !== undefined && d.trim() !== '') parts.push(d);
        break;
      }
      case 'circle':
        parts.push(circleToPath(attrMap(body)));
        break;
      case 'rect':
        parts.push(rectToPath(attrMap(body)));
        break;
      case 'line':
        parts.push(lineToPath(attrMap(body)));
        break;
      case 'polyline':
        parts.push(pointsToPath(attrMap(body)['points'] ?? '', false));
        break;
      case 'polygon':
        parts.push(pointsToPath(attrMap(body)['points'] ?? '', true));
        break;
      default:
        break;
    }
  }
  return parts.filter((part) => part.length > 0).join(' ');
};

const CORE_PATH_CACHE = new Map<string, string | undefined>();

const corePath = (name: string): string | undefined => {
  if (CORE_PATH_CACHE.has(name)) return CORE_PATH_CACHE.get(name);
  const markup = CORE_ICONS[name];
  const path = markup === undefined ? undefined : markupToPath(markup);
  CORE_PATH_CACHE.set(name, path);
  return path;
};

/**
 * Creates a synchronous resolver for the Basic `Icon` component. Names may be
 * bare core names (`search`), prefixed (`core:search`, `brand:github`), or a
 * Basic-catalog camelCase alias (`arrowBack` → `arrow-left`).
 */
export const createMasonIconResolver = (): BasicIconResolver => {
  const resolveName = (raw: string): string | undefined => {
    const name = raw.trim();
    if (name === '') return undefined;

    if (name.startsWith('brand:')) {
      const brand = BRAND_ICONS[name.slice('brand:'.length)];
      return brand === undefined ? undefined : markupToPath(brand);
    }
    if (name.startsWith('core:')) return corePath(name.slice('core:'.length));

    const direct = corePath(name);
    if (direct !== undefined) return direct;

    const alias = BASIC_ALIASES[name];
    if (alias !== undefined) return corePath(alias);

    return undefined;
  };

  return ({ name }) => resolveName(name);
};

/**
 * Basic-catalog icon names are camelCase; Mason's core registry is kebab-case.
 * This maps the shared vocabulary so a Basic surface resolves real glyphs.
 */
const BASIC_ALIASES: Readonly<Record<string, string>> = {
  accountCircle: 'user',
  add: 'plus',
  arrowBack: 'arrow-left',
  arrowForward: 'arrow-right',
  calendarToday: 'calendar',
  call: 'bell',
  check: 'check',
  close: 'close',
  delete: 'trash',
  download: 'download',
  edit: 'edit',
  error: 'alert-triangle',
  favorite: 'heart',
  folder: 'folder',
  help: 'info',
  home: 'home',
  info: 'info',
  lock: 'lock',
  lockOpen: 'unlock',
  mail: 'mail',
  menu: 'menu',
  moreVert: 'more-vertical',
  moreHoriz: 'more-horizontal',
  notifications: 'bell',
  notificationsOff: 'bell',
  person: 'user',
  photo: 'image',
  play: 'play',
  pause: 'pause',
  refresh: 'refresh',
  search: 'search',
  send: 'send',
  settings: 'settings',
  share: 'share',
  star: 'star',
  upload: 'upload',
  visibility: 'eye',
  visibilityOff: 'eye-off',
  warning: 'alert-triangle',
};
