import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from '../atoms/story-utils';
import { AGENT_STATES, type AgentState } from '../tokens/agent-state';
import { fxTransition } from '../tokens/view-transitions';

/**
 * Organisms/Agentic & Kinetic Showcase
 *
 * Proves the two Phase 6B headline systems end-to-end:
 *
 *  1. First-class `agent-state` — one toolbar drives all five core A2UI
 *     containers at once, plus a "Simulate Agent Run" sequencer that walks
 *     thinking → streaming (with live stat/chart updates) → updated inside a
 *     native `fxTransition()`.
 *  2. Interruptible springs — a rapid-interruption bench of `<fx-tabs>`,
 *     `<fx-pagination variant="dots">` and `<fx-chart>` all powered by
 *     `SpringValue` / `Spring2D`, with live velocity readouts.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
const SERIES = () => [
  {
    name: 'Revenue',
    data: MONTHS.map((label, i) => ({ label, value: 42 + Math.round(Math.sin(i / 2) * 18 + i * 3) })),
  },
];

const TABS_ITEMS = [
  { value: 'overview', label: 'Overview' },
  { value: 'activity', label: 'Activity' },
  { value: 'insights', label: 'Insights' },
  { value: 'billing', label: 'Billing' },
];

const TABLE_COLUMNS = [
  { key: 'name', label: 'Model', sortable: true, width: '38%' },
  { key: 'status', label: 'Status', sortable: false },
  { key: 'tokens', label: 'Tokens', sortable: true, numeric: true, align: 'right', width: '110px' },
];

const TABLE_ROWS = [
  { id: 'm1', name: 'weaver-3', status: 'Streaming', tokens: 18420 },
  { id: 'm2', name: 'weaver-mini', status: 'Idle', tokens: 4120 },
  { id: 'm3', name: 'synth-2', status: 'Queued', tokens: 960 },
];

const baseButton = (label: string): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.style.cssText =
    'display:inline-flex;align-items:center;height:32px;padding:0 12px;border-radius:8px;' +
    'border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);' +
    'color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;' +
    'transition:background-color 140ms ease, border-color 140ms ease;';
  button.addEventListener('pointerenter', () => {
    button.style.background = 'var(--fx-surface-hover)';
  });
  button.addEventListener('pointerleave', () => {
    button.style.background = 'var(--fx-surface-elevated)';
  });
  return button;
};

/* ------------------------------------------------------------------ *
 * The five core agent-state containers
 * ------------------------------------------------------------------ */

interface Containers {
  surface: HTMLElement;
  card: HTMLElement;
  stat: HTMLElement;
  table: HTMLElement;
  chart: HTMLElement;
}

const buildContainers = (): { containers: Containers; grid: HTMLElement } => {
  const grid = document.createElement('div');
  grid.style.cssText =
    'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;width:100%;';

  const surface = document.createElement('fx-surface');
  surface.setAttribute('elevation', '1');
  surface.setAttribute('padding', 'md');
  surface.style.minHeight = '128px';
  surface.innerHTML =
    '<div style="display:flex;flex-direction:column;gap:6px;">' +
    '<strong style="font-size:0.9rem;">Agent workspace</strong>' +
    '<span style="font-size:0.8125rem;color:var(--fx-ink-muted);">' +
    'A first-class &lt;fx-surface&gt; that carries the shared agent-state grammar.</span>' +
    '</div>';

  const card = document.createElement('fx-card');
  card.setAttribute('elevation', '1');
  card.setAttribute('padding', 'md');
  card.innerHTML =
    '<strong slot="header" style="font-size:0.9rem;">Draft response</strong>' +
    '<p style="margin:0;font-size:0.8125rem;color:var(--fx-ink-muted);">' +
    'The agent is composing a summary of this quarter across every surface.</p>';

  const stat = document.createElement('fx-stat-card');
  stat.setAttribute('label', 'Tokens / sec');
  stat.setAttribute('value', '148');
  stat.setAttribute('suffix', 'k');
  stat.setAttribute('trend', 'up');
  stat.setAttribute('delta', '+12%');
  stat.setAttribute('sparkline', '4,7,6,9,8,12,11,15');

  const table = document.createElement('fx-data-table');
  table.setAttribute('columns', JSON.stringify(TABLE_COLUMNS));
  table.setAttribute('rows', JSON.stringify(TABLE_ROWS));
  table.setAttribute('density', 'compact');
  table.setAttribute('selectable', '');

  const chart = document.createElement('fx-chart');
  chart.setAttribute('type', 'area');
  chart.setAttribute('title', 'Live throughput');
  chart.setAttribute('series', JSON.stringify(SERIES()));
  chart.setAttribute('height', '150');
  chart.setAttribute('show-legend', 'false');

  grid.append(surface, card, stat, table, chart);
  return { containers: { surface, card, stat, table, chart }, grid };
};

const allContainers = (c: Containers): HTMLElement[] => [
  c.surface,
  c.card,
  c.stat,
  c.table,
  c.chart,
];

/* ------------------------------------------------------------------ *
 * Story body
 * ------------------------------------------------------------------ */

const buildShowcase = (): HTMLElement => {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:20px;width:100%;';

  /* ---- Section 1: agent-state toolbar ------------------------------- */
  const { containers, grid } = buildContainers();
  const targets = allContainers(containers);

  const stateLog = document.createElement('p');
  stateLog.style.cssText =
    'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';
  stateLog.textContent = 'fx-agent-state-change: —';

  // Track the last fired transition at the surface container for the log.
  containers.surface.addEventListener('fx-agent-state-change', (event) => {
    const detail = (event as CustomEvent<{ state: AgentState; previous: AgentState }>).detail;
    stateLog.textContent = `fx-agent-state-change: { state: "${detail.state}", previous: "${detail.previous}" }`;
  });

  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%;';

  const stateButtons = new Map<AgentState, HTMLButtonElement>();
  const setState = (state: AgentState): void => {
    for (const el of targets) el.setAttribute('agent-state', state);
    for (const [value, button] of stateButtons) {
      const active = value === state;
      button.style.borderColor = active ? 'var(--fx-accent)' : 'var(--fx-border-strong)';
      button.style.color = active ? 'var(--fx-accent)' : 'var(--fx-ink)';
      button.style.background = active ? 'var(--fx-accent-subtle)' : 'var(--fx-surface-elevated)';
    }
  };

  for (const state of AGENT_STATES) {
    const button = baseButton(state);
    button.dataset.state = state;
    button.addEventListener('click', () => setState(state));
    stateButtons.set(state, button);
    toolbar.append(button);
  }

  setState('idle');

  const run = baseButton('Simulate Agent Run');
  run.dataset.action = 'simulate';
  run.style.fontWeight = '600';
  toolbar.append(run);

  /* The sequencer: thinking → streaming (live stat/chart updates) → updated. */
  let statValue = 148;
  let seriesSeed = 0;
  let running = false;

  const bumpStat = (): void => {
    statValue += Math.round(4 + Math.random() * 12);
    containers.stat.setAttribute('value', String(statValue));
  };

  const bumpChart = (): void => {
    seriesSeed += 1;
    const series = SERIES().map((entry) => ({
      ...entry,
      data: entry.data.map((point, i) => ({
        ...point,
        value: point.value + Math.round(Math.sin((i + seriesSeed) / 1.6) * 6),
      })),
    }));
    containers.chart.setAttribute('series', JSON.stringify(series));
  };

  const wait = (ms: number): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, ms));

  run.addEventListener('click', async () => {
    if (running) return;
    running = true;
    run.setAttribute('aria-busy', 'true');

    setState('thinking');
    await wait(700);

    setState('streaming');
    for (let i = 0; i < 4; i += 1) {
      await wait(280);
      bumpStat();
      bumpChart();
    }

    // The final settlement runs inside a native view transition for a
    // compositor-level morph from "streaming" to "updated".
    await fxTransition(() => {
      setState('updated');
    });

    await wait(900);
    run.removeAttribute('aria-busy');
    running = false;
  });

  const stateSection = document.createElement('section');
  stateSection.style.cssText = 'display:flex;flex-direction:column;gap:12px;width:100%;';
  stateSection.append(
    caption('agent-state · toolbar drives all 5 core containers · aria-busy on thinking / streaming'),
    toolbar,
    stateLog,
    grid,
  );

  /* ---- Section 2: interruptible spring bench ------------------------ */
  const bench = document.createElement('section');
  bench.style.cssText = 'display:flex;flex-direction:column;gap:14px;width:100%;';

  // Tabs bench (rapid interruption) + quick 1 → 4 → 2 burst.
  const tabs = document.createElement('fx-tabs');
  tabs.setAttribute('items', JSON.stringify(TABS_ITEMS));
  tabs.setAttribute('value', 'overview');

  const tabBurst = baseButton('Burst 1 → 4 → 2');
  tabBurst.addEventListener('click', async () => {
    const order = ['overview', 'billing', 'activity'];
    for (const value of order) {
      tabs.setAttribute('value', value);
      await wait(90);
    }
  });

  // Pagination dots bench.
  const pagination = document.createElement('fx-pagination');
  pagination.setAttribute('variant', 'dots');
  pagination.setAttribute('total', '6');
  pagination.setAttribute('page', '1');

  const pageBurst = baseButton('Jump 1 → 4 → 2');
  pageBurst.addEventListener('click', async () => {
    const order = [1, 4, 2];
    for (const page of order) {
      pagination.setAttribute('page', String(page));
      await wait(90);
    }
  });

  // Chart bench (magnetic Spring2D crosshair).
  const chart = document.createElement('fx-chart');
  chart.setAttribute('type', 'line');
  chart.setAttribute('title', 'Scrub the crosshair');
  chart.setAttribute('series', JSON.stringify(SERIES()));
  chart.setAttribute('height', '180');
  chart.setAttribute('show-legend', 'false');

  const tabsLine = row('12px');
  tabsLine.append(tabs, tabBurst);

  const pageLine = row('12px');
  pageLine.append(pagination, pageBurst);

  bench.append(
    caption('interruptible springs · rapid mid-flight retargets preserve velocity'),
    tabsLine,
    pageLine,
    chart,
  );

  root.append(stateSection, bench);
  return root;
};

const meta = {
  title: 'Organisms/Agentic & Kinetic Showcase',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = 'none';
    wrapper.style.padding = '24px';
    wrapper.append(
      caption(
        'Phase 6B · agent-state · SpringValue / Spring2D retrofits · native view transitions',
      ),
      themeMatrix(() => buildShowcase()),
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const AgenticShowcase: Story = {};
