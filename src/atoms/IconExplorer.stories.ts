import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { BRAND_ICON_NAMES } from '../icons/brands';
import { CORE_ICON_CATEGORIES, CORE_ICON_NAMES } from '../icons/core';
import iconManifest from '../icons/icon-manifest.json';
import { registerIconLibrary } from '../icons/registry';
import { registerLucideLibrary } from '../icons/lucide';
import { toast } from '../molecules/fx-toast-stack';
import { caption, stage } from '../atoms/story-utils';

// Standalone-safe: the preview also registers this, but the story must resolve
// `lucide:*` even when mounted in isolation.
registerLucideLibrary('/icons/lucide');

type TabKey = 'core' | 'brand' | 'lucide';

interface ExplorerState {
  tab: TabKey;
  query: string;
  stroke: number;
}

const LUCIDE_NAMES: string[] = iconManifest.lucide;
const CORE_NAMES: string[] = [...CORE_ICON_NAMES];
const LUCIDE_CAP = 120;

const TAB_ITEMS: TabKey[] = ['core', 'brand', 'lucide'];
const TAB_LABELS: Record<TabKey, string> = {
  core: `Core · ${CORE_NAMES.length}`,
  brand: `Brands · ${BRAND_ICON_NAMES.length}`,
  lucide: `Lucide · ${LUCIDE_NAMES.length}`,
};

/** The full icon-name list for a tab. */
const namesFor = (tab: TabKey): string[] => {
  if (tab === 'core') return CORE_NAMES;
  if (tab === 'brand') return [...BRAND_ICON_NAMES];
  return LUCIDE_NAMES;
};

/** Fully-qualified, copy-ready `name` attribute value for a tile. */
const qualifiedName = (tab: TabKey, name: string): string => {
  if (tab === 'core') return name;
  if (tab === 'brand') return `brand:${name}`;
  return `lucide:${name}`;
};

const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
};

const buildExplorer = (): HTMLElement => {
  const state: ExplorerState = { tab: 'core', query: '', stroke: 1.5 };

  const root = document.createElement('div');
  root.style.display = 'flex';
  root.style.flexDirection = 'column';
  root.style.gap = '18px';
  root.style.width = '100%';
  root.style.maxWidth = '1040px';

  // ---- Controls -------------------------------------------------------
  const tabs = document.createElement('fx-tabs');
  tabs.setAttribute(
    'items',
    JSON.stringify(TAB_ITEMS.map((value) => ({ value, label: TAB_LABELS[value] }))),
  );
  tabs.setAttribute('value', state.tab);

  const searchRow = document.createElement('div');
  searchRow.style.display = 'flex';
  searchRow.style.alignItems = 'center';
  searchRow.style.gap = '14px';
  searchRow.style.flexWrap = 'wrap';

  const search = document.createElement('fx-search-input');
  search.setAttribute('placeholder', 'Filter icons by name…');
  search.style.flex = '1 1 280px';
  search.style.minWidth = '220px';

  const strokeWrap = document.createElement('div');
  strokeWrap.style.display = 'flex';
  strokeWrap.style.alignItems = 'center';
  strokeWrap.style.gap = '10px';
  strokeWrap.style.flex = '0 1 260px';
  strokeWrap.style.minWidth = '220px';

  const strokeSlider = document.createElement('fx-slider');
  strokeSlider.setAttribute('label', 'Stroke');
  strokeSlider.setAttribute('min', '1');
  strokeSlider.setAttribute('max', '2.5');
  strokeSlider.setAttribute('step', '0.1');
  strokeSlider.setAttribute('value', String(state.stroke));
  strokeSlider.setAttribute('unit', 'px');
  strokeSlider.style.flex = '1';

  strokeWrap.append(strokeSlider);
  searchRow.append(search, strokeWrap);

  // ---- Result meta ----------------------------------------------------
  const metaRow = document.createElement('div');
  metaRow.style.display = 'flex';
  metaRow.style.alignItems = 'center';
  metaRow.style.justifyContent = 'space-between';
  metaRow.style.gap = '12px';

  const countBadge = document.createElement('fx-badge');
  countBadge.setAttribute('variant', 'accent');
  countBadge.textContent = '';

  const hint = caption('click any tile to copy its <fx-icon> markup');
  hint.style.textTransform = 'none';
  hint.style.letterSpacing = '0';

  metaRow.append(countBadge, hint);

  // ---- Grid -----------------------------------------------------------
  const surface = document.createElement('fx-surface');
  surface.setAttribute('elevation', '1');
  surface.setAttribute('padding', 'md');
  surface.setAttribute('radius', 'lg');
  surface.style.width = '100%';

  const grid = document.createElement('div');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(104px, 1fr))';
  grid.style.gap = '10px';
  grid.style.setProperty('--fx-icon-stroke', String(state.stroke));
  surface.append(grid);

  const render = (): void => {
    const all = namesFor(state.tab);
    const q = state.query.trim().toLowerCase();
    const matched = q ? all.filter((name) => name.toLowerCase().includes(q)) : all;

    const capped = state.tab === 'lucide' ? matched.slice(0, LUCIDE_CAP) : matched;

    countBadge.textContent =
      state.tab === 'lucide' && matched.length > LUCIDE_CAP
        ? `${capped.length} of ${matched.length}`
        : `${matched.length} icon${matched.length === 1 ? '' : 's'}`;

    grid.replaceChildren();

    if (capped.length === 0) {
      const empty = caption('no icons match that search');
      empty.style.textTransform = 'none';
      empty.style.letterSpacing = '0';
      empty.style.padding = '20px 4px';
      grid.append(empty);
      return;
    }

    for (const name of capped) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.dataset.iconName = name;
      tile.style.display = 'flex';
      tile.style.flexDirection = 'column';
      tile.style.alignItems = 'center';
      tile.style.justifyContent = 'center';
      tile.style.gap = '8px';
      tile.style.padding = '14px 8px';
      tile.style.minHeight = '84px';
      tile.style.borderRadius = 'var(--fx-radius-md, 10px)';
      tile.style.border = '1px solid var(--fx-border)';
      tile.style.background = 'var(--fx-surface)';
      tile.style.color = 'var(--fx-ink)';
      tile.style.cursor = 'pointer';
      tile.style.transition = 'border-color 140ms ease, background-color 140ms ease';
      tile.addEventListener('pointerenter', () => {
        tile.style.borderColor = 'var(--fx-border-strong)';
        tile.style.background = 'var(--fx-surface-hover)';
      });
      tile.addEventListener('pointerleave', () => {
        tile.style.borderColor = 'var(--fx-border)';
        tile.style.background = 'var(--fx-surface)';
      });

      const icon = document.createElement('fx-icon');
      icon.setAttribute('name', qualifiedName(state.tab, name));
      icon.setAttribute('size', 'xl');
      icon.setAttribute('aria-hidden', 'true');

      const label = document.createElement('span');
      label.textContent = name;
      label.style.fontFamily = 'var(--fx-font-mono, monospace)';
      label.style.fontSize = '0.625rem';
      label.style.lineHeight = '1.3';
      label.style.textAlign = 'center';
      label.style.wordBreak = 'break-word';
      label.style.color = 'var(--fx-ink-muted)';

      tile.append(icon, label);

      tile.addEventListener('click', async () => {
        const snippet =
          state.tab === 'core'
            ? `<fx-icon name="${name}"></fx-icon>`
            : `<fx-icon name="${qualifiedName(state.tab, name)}"></fx-icon>`;
        const ok = await copyText(snippet);
        toast.show({
          title: ok ? 'Copied icon markup' : 'Copy blocked',
          description: snippet,
          variant: ok ? 'success' : 'danger',
          duration: 1800,
        });
      });

      grid.append(tile);
    }
  };

  // ---- Wiring ---------------------------------------------------------
  tabs.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    if (!TAB_ITEMS.includes(detail.value as TabKey)) return;
    state.tab = detail.value as TabKey;
    render();
  });

  search.addEventListener('fx-input', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    state.query = detail.value;
    render();
  });

  const applyStroke = (value: number): void => {
    state.stroke = value;
    grid.style.setProperty('--fx-icon-stroke', String(value));
  };
  strokeSlider.addEventListener('fx-input', (event) => {
    applyStroke(Number((event as CustomEvent<{ value: number }>).detail.value));
  });
  strokeSlider.addEventListener('fx-change', (event) => {
    applyStroke(Number((event as CustomEvent<{ value: number }>).detail.value));
  });

  root.append(tabs, searchRow, metaRow, surface);
  render();
  return root;
};

const meta = {
  title: 'Foundations/Icon Library',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Searchable, copy-to-clipboard explorer across the three icon tiers: ' +
          `${CORE_NAMES.length} built-in core glyphs, ${BRAND_ICON_NAMES.length} brand marks ` +
          `and ${LUCIDE_NAMES.length} self-hosted lucide icons. The stroke slider ` +
          'retunes --fx-icon-stroke live, and lucide is capped to the first ' +
          `${LUCIDE_CAP} matches so the grid stays instant.`,
      },
    },
  },
  render: () => {
    const wrapper = stage({ align: 'start', gap: '0px' });
    wrapper.style.maxWidth = 'none';
    wrapper.append(buildExplorer());
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Explorer: Story = {};

/** A static, grouped reference of the built-in core glyphs by category. */
export const CoreGallery: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    for (const [category, names] of Object.entries(CORE_ICON_CATEGORIES)) {
      const heading = caption(category);
      wrapper.append(heading);
      const line = document.createElement('div');
      line.style.display = 'flex';
      line.style.flexWrap = 'wrap';
      line.style.gap = '18px';
      for (const name of names) {
        const cell = document.createElement('div');
        cell.style.display = 'flex';
        cell.style.flexDirection = 'column';
        cell.style.alignItems = 'center';
        cell.style.gap = '8px';
        const icon = document.createElement('fx-icon');
        icon.setAttribute('name', name);
        icon.setAttribute('size', 'lg');
        const text = caption(name);
        text.style.textTransform = 'none';
        text.style.letterSpacing = '0';
        text.style.maxWidth = '72px';
        text.style.textAlign = 'center';
        cell.append(icon, text);
        line.append(cell);
      }
      wrapper.append(line);
    }
    return wrapper;
  },
};

/**
 * Security proof. Registers a throwaway library whose resolver returns a
 * deliberately hostile SVG, then mounts `<fx-icon library="xss-probe">`. The
 * sanitizer strips `<script>`, `onload` and `onclick` before the markup reaches
 * the DOM, leaving the legitimate `<path>` intact. The headless-Chrome harness
 * asserts `window.__xss` stays `undefined`.
 */
export const SecurityProof: Story = {
  render: () => {
    const hostile =
      '<svg viewBox="0 0 24 24" onload="window.__xss=1"><script>window.__xss=2</script><path d="M4 12h16" onclick="window.__xss=3"/></svg>';

    registerIconLibrary('xss-probe', {
      resolver: () =>
        `data:image/svg+xml;charset=utf-8,${encodeURIComponent(hostile)}`,
    });

    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.append(caption('hostile svg through the sanitizer — script/onload/onclick stripped'));

    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.gap = '18px';

    const icon = document.createElement('fx-icon');
    icon.setAttribute('name', 'xss-probe:evil');
    icon.setAttribute('size', 'xl');
    icon.setAttribute('label', 'Sanitized probe');

    row.append(icon);
    wrapper.append(row);
    return wrapper;
  },
};
