import type { StoryObj } from '@storybook/html-vite';

import '../tokens/tokens.css';

type SwatchKind = 'color' | 'radius' | 'shadow' | 'type' | 'font';

interface Swatch {
  token: string;
  kind: SwatchKind;
  label?: string;
}

const groups: ReadonlyArray<{ title: string; note: string; swatches: Swatch[] }> = [
  {
    title: 'Surface & Ink',
    note: 'Obsidian planes with 1px translucent hairlines.',
    swatches: [
      { token: '--fx-surface', kind: 'color' },
      { token: '--fx-surface-elevated', kind: 'color' },
      { token: '--fx-surface-hover', kind: 'color' },
      { token: '--fx-ink', kind: 'color' },
      { token: '--fx-ink-muted', kind: 'color' },
      { token: '--fx-border', kind: 'color' },
      { token: '--fx-border-strong', kind: 'color' },
      { token: '--fx-highlight', kind: 'color' },
    ],
  },
  {
    title: 'Semantic Accent',
    note: 'One accent, used sparingly. Glow is for kinetic feedback only.',
    swatches: [
      { token: '--fx-accent', kind: 'color' },
      { token: '--fx-accent-glow', kind: 'color' },
      { token: '--fx-on-accent', kind: 'color' },
      { token: '--fx-danger', kind: 'color' },
      { token: '--fx-success', kind: 'color' },
    ],
  },
  {
    title: 'Radii',
    note: 'Small for controls, medium for surfaces, pill for switches.',
    swatches: [
      { token: '--fx-radius-sm', kind: 'radius' },
      { token: '--fx-radius-md', kind: 'radius' },
      { token: '--fx-radius-pill', kind: 'radius' },
    ],
  },
  {
    title: 'Elevation',
    note: 'Two steps, both quiet. Dark mode leans on inset hairlines instead.',
    swatches: [
      { token: '--fx-shadow-sm', kind: 'shadow' },
      { token: '--fx-shadow-md', kind: 'shadow' },
    ],
  },
  {
    title: 'Type Scale',
    note: 'Inter for UI, tabular numerals everywhere numbers line up.',
    swatches: [
      { token: '--fx-text-xs', kind: 'type', label: 'Caption · 11' },
      { token: '--fx-text-sm', kind: 'type', label: 'Label · 13' },
      { token: '--fx-text-md', kind: 'type', label: 'Body · 15' },
      { token: '--fx-text-lg', kind: 'type', label: 'Title · 18' },
    ],
  },
  {
    title: 'Families',
    note: 'Self-hostable stacks with zero webfont payload.',
    swatches: [
      { token: '--fx-font-sans', kind: 'font' },
      { token: '--fx-font-mono', kind: 'font' },
    ],
  },
];

const styles = `
  .fx-tokens {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
    padding: 2.5rem;
    font-family: var(--fx-font-sans);
    color: var(--fx-ink);
    background: var(--fx-surface);
    min-height: 100vh;
  }

  .fx-tokens__header {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding-bottom: 1.25rem;
    border-bottom: 1px solid var(--fx-border);
  }

  .fx-tokens__eyebrow {
    font: 500 0.6875rem/1 var(--fx-font-mono);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fx-ink-muted);
  }

  .fx-tokens__title {
    margin: 0;
    font-size: 1.75rem;
    font-weight: 600;
    letter-spacing: -0.022em;
    line-height: 1.15;
  }

  .fx-tokens__subtitle {
    margin: 0;
    max-width: 52ch;
    font-size: 0.875rem;
    line-height: 1.5;
    color: var(--fx-ink-muted);
  }

  .fx-tokens__group {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .fx-tokens__group-head {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .fx-tokens__group-title {
    margin: 0;
    font-size: 0.8125rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--fx-ink);
  }

  .fx-tokens__group-note {
    font-size: 0.75rem;
    color: var(--fx-ink-muted);
  }

  .fx-tokens__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
    gap: 0.875rem;
  }

  .fx-token {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.5rem;
    border-radius: var(--fx-radius-sm);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
  }

  .fx-token__sample {
    height: 4.25rem;
    border-radius: var(--fx-radius-sm);
    border: 1px solid var(--fx-border);
    background: var(--sample);
  }

  .fx-token__sample--radius {
    border-radius: var(--sample);
    background: var(--fx-surface-hover);
    border: 1px solid var(--fx-border-strong);
  }

  .fx-token__sample--shadow {
    background: var(--fx-surface);
    box-shadow: var(--sample);
    border-radius: var(--fx-radius-sm);
  }

  .fx-token__sample--type {
    display: grid;
    place-items: center;
    background: var(--fx-surface);
    font-size: var(--sample);
    font-variant-numeric: tabular-nums;
    letter-spacing: var(--fx-tracking-tight);
    color: var(--fx-ink);
  }

  .fx-token__sample--font {
    display: grid;
    place-items: center;
    background: var(--fx-surface);
    font-family: var(--sample);
    font-size: 1.5rem;
    letter-spacing: -0.02em;
    color: var(--fx-ink);
  }

  .fx-token__name {
    font: 500 0.75rem/1.3 var(--fx-font-mono);
    color: var(--fx-ink);
    overflow-wrap: anywhere;
  }

  .fx-token__value {
    font: 400 0.6875rem/1.35 var(--fx-font-mono);
    color: var(--fx-ink-muted);
    overflow-wrap: anywhere;
  }

  .fx-tokens__motion {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
    gap: 0.75rem;
  }

  .fx-motion {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.75rem;
    border-left: 2px solid var(--fx-accent);
    background: var(--fx-surface-elevated);
    border-radius: 0 var(--fx-radius-sm) var(--fx-radius-sm) 0;
  }

  .fx-motion__name {
    font: 600 0.75rem/1.3 var(--fx-font-mono);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .fx-motion__values {
    font: 400 0.6875rem/1.45 var(--fx-font-mono);
    color: var(--fx-ink-muted);
  }
`;

const MOTION_ROWS: ReadonlyArray<{ name: string; values: string }> = [
  { name: 'snappy', values: 'k 340 · c 22 · m 1 — spring-button' },
  { name: 'tactile', values: 'k 320 · c 26 · m 1 — toggle' },
  { name: 'elastic', values: 'k 300 · c 14 · m 1 — magnetic button' },
  { name: 'shake', values: 'k 450 · c 12 · m 1 — spring-shake, 14px kick' },
  { name: 'drop', values: 'k 320 · c 26 · m 1 — dropdown spring' },
  { name: 'slide', values: 'k 320 · c 26 · m 1 — heat-fill slider' },
  { name: 'toast', values: 'k 320 · c 26 · m 1 — toast enter/exit' },
  { name: 'duration.instant', values: '0.08s — press dip' },
  { name: 'duration.fast', values: '0.20s — hover out' },
  { name: 'duration.normal', values: '0.34s — hover in / rebound' },
  { name: 'duration.tabPress', values: '0.14s — tab pointer-down' },
  { name: 'duration.tabRelease', values: '0.38s — tab release (EaseOutBack)' },
  { name: 'duration.dropOpen', values: '0.46s — menu reveal' },
  { name: 'duration.dropClose', values: '0.18s — menu dismissal' },
  { name: 'duration.toastEnter', values: '0.56s — toast enter' },
  { name: 'duration.toastExit', values: '0.22s — toast exit (faster)' },
  { name: 'motion.tabLensStretch', values: '1.16× — pill stretch at full travel' },
  { name: 'motion.dropScaleFrom', values: '0.94 → 1 — menu reveal' },
  { name: 'motion.dropStagger', values: '0.028s — option stagger' },
  { name: 'motion.toastTravel', values: '18px — toast enter travel' },
  { name: 'motion.sliderDragScale', values: '1.12× — thumb drag squash' },
];

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const render = (): HTMLElement => {
  const root = document.createElement('div');
  root.className = 'fx-tokens';

  const style = document.createElement('style');
  style.textContent = styles;
  root.append(style);

  const header = el('header', 'fx-tokens__header');
  header.append(
    el('span', 'fx-tokens__eyebrow', 'Tier 0 · Tokens'),
    el('h1', 'fx-tokens__title', 'Precision Darkroom'),
    el(
      'p',
      'fx-tokens__subtitle',
      'Obsidian surfaces, 1px translucent hairlines, one restrained accent. Kinetic Flash motion sits on top of a quiet static foundation. Toggle the Storybook theme toolbar to compare dark and light.',
    ),
  );
  root.append(header);

  const computed = getComputedStyle(document.documentElement);

  for (const group of groups) {
    const section = el('section', 'fx-tokens__group');
    const head = el('div', 'fx-tokens__group-head');
    head.append(
      el('h2', 'fx-tokens__group-title', group.title),
      el('span', 'fx-tokens__group-note', group.note),
    );

    const grid = el('div', 'fx-tokens__grid');

    for (const swatch of group.swatches) {
      const value = computed.getPropertyValue(swatch.token).trim();
      const card = el('div', 'fx-token');

      const sample = el('div', 'fx-token__sample');
      if (swatch.kind !== 'color') sample.classList.add(`fx-token__sample--${swatch.kind}`);
      sample.style.setProperty('--sample', `var(${swatch.token})`);
      if (swatch.kind === 'font') sample.textContent = 'Ag — 0123';
      if (swatch.label) sample.textContent = swatch.label;

      card.append(
        sample,
        el('span', 'fx-token__name', swatch.token),
        el('span', 'fx-token__value', value || '(inherited)'),
      );
      grid.append(card);
    }

    section.append(head, grid);
    root.append(section);
  }

  const motionSection = el('section', 'fx-tokens__group');
  const motionHead = el('div', 'fx-tokens__group-head');
  motionHead.append(
    el('h2', 'fx-tokens__group-title', 'Motion DNA'),
    el('span', 'fx-tokens__group-note', 'Extracted from references/sprint-1/*.exode and references/sprint-2/*.exode'),
  );
  const motionGrid = el('div', 'fx-tokens__motion');
  for (const row of MOTION_ROWS) {
    const item = el('div', 'fx-motion');
    item.append(
      el('span', 'fx-motion__name', row.name),
      el('span', 'fx-motion__values', row.values),
    );
    motionGrid.append(item);
  }
  motionSection.append(motionHead, motionGrid);
  root.append(motionSection);

  return root;
};

export default {
  title: 'Tokens/Overview',
  render,
};

export const Swatches: StoryObj = {};
