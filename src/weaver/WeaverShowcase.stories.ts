import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerAll } from '../index';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

import {
  createA2UIV091Producer,
  createBasicCatalogV091Registration,
  createWeaverRuntime,
  createWeaverTraceRecorder,
  parseWeaverTrace,
  replayWeaverTrace,
  type A2UIComponent,
  type A2UIServerMessage,
  type JsonValue,
} from '@cylayo/weaver-core';

import {
  MASON_CATALOGS,
  MASON_CORE_CATALOG_ID,
  MASON_DASHBOARD_CATALOG_ID,
  createMasonWebRuntime,
} from '../weaver';

/**
 * Organisms/Weaver A2UI Showcase
 *
 * Proves the `mason/weaver` bridge end-to-end against real Weaver 0.3.1:
 *
 *  1. Mounts live `masonDashboardCatalog` and `masonCoreCatalog` surfaces atomically
 *     from A2UI JSONL streams (createSurface → updateComponents → updateDataModel).
 *  2. Streams live KPI / chart / table data via `runtime.process(...)`.
 *  3. Cycles `agentState` (thinking → streaming → updated → needs-approval) through
 *     A2UI `updateComponents`.
 *  4. Clicks an A2UI `Button` in a `List` template `Card` and shows the outbound
 *     A2UI action envelope.
 *  5. Records & replays the whole session with `createWeaverTraceRecorder()` +
 *     `replayWeaverTrace()`.
 */

const producer = createA2UIV091Producer();

registerAll();

const baseButton = (label: string): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.style.cssText =
    'display:inline-flex;align-items:center;height:32px;padding:0 12px;border-radius:8px;' +
    'border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);' +
    'color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;' +
    'transition:background-color 140ms ease;';
  button.addEventListener('pointerenter', () => {
    button.style.background = 'var(--fx-surface-hover)';
  });
  button.addEventListener('pointerleave', () => {
    button.style.background = 'var(--fx-surface-elevated)';
  });
  return button;
};

const logLine = (label: string): HTMLPreElement => {
  const node = document.createElement('pre');
  node.dataset.role = label;
  node.style.cssText =
    'margin:0;padding:10px 12px;border-radius:8px;border:1px solid var(--fx-border);' +
    'background:var(--fx-surface);color:var(--fx-ink-muted);font-family:var(--fx-font-mono);' +
    'font-size:0.6875rem;line-height:1.5;white-space:pre-wrap;word-break:break-word;max-height:180px;overflow:auto;';
  node.textContent = '—';
  return node;
};

const dashboardComponents = (agentState: string): A2UIComponent[] => [
  { id: 'root', component: 'Column', children: ['header', 'kpis', 'chart-card', 'table-card', 'services'] },
  { id: 'header', component: 'Text', text: 'Operations overview', variant: 'h2' },
  { id: 'kpis', component: 'Row', children: ['revenue', 'uptime'] },
  {
    id: 'revenue',
    component: 'StatCard',
    label: 'Revenue',
    value: { path: '/kpi/revenue' },
    prefix: '$',
    trend: 'up',
    delta: '+12%',
    sparkline: '12,14,13,17,16,20,19',
    agentState,
  },
  {
    id: 'uptime',
    component: 'StatCard',
    label: 'Uptime',
    value: 99.98,
    suffix: '%',
    trend: 'neutral',
    agentState,
  },
  { id: 'chart-card', component: 'Card', child: 'trend-chart', agentState },
  { id: 'trend-chart', component: 'Chart', type: 'area', title: 'Requests', series: { path: '/series' }, agentState },
  {
    id: 'table-card',
    component: 'Card',
    child: 'requests-table',
    agentState,
  },
  {
    id: 'requests-table',
    component: 'DataTable',
    columns: [
      { key: 'route', label: 'Route', sortable: true },
      { key: 'requests', label: 'Requests', numeric: true, align: 'right' },
      { key: 'p95', label: 'p95', numeric: true, align: 'right' },
    ],
    rows: { path: '/requests' },
    density: 'compact',
    agentState,
  },
  { id: 'services', component: 'List', children: { componentId: 'service-card', path: '/services' } },
  { id: 'service-card', component: 'Card', child: 'service-body' },
  { id: 'service-body', component: 'Column', children: ['service-title', 'service-status', 'service-action'] },
  { id: 'service-title', component: 'Text', text: { path: 'title' }, variant: 'h4' },
  { id: 'service-status', component: 'Badge', text: { path: 'status' }, variant: 'accent' },
  {
    id: 'service-action',
    component: 'Button',
    variant: 'ghost',
    child: 'service-action-label',
    action: { event: { name: 'inspect_service', context: { name: { path: 'title' } } } },
  },
  { id: 'service-action-label', component: 'Text', text: 'Inspect', variant: 'caption' },
];

const requestsRows = (scale: number): JsonValue => [
  { id: 'r1', route: '/v1/chat', requests: 18240 + scale * 40, p95: 220 },
  { id: 'r2', route: '/v1/embed', requests: 9120 + scale * 25, p95: 140 },
  { id: 'r3', route: '/v1/stream', requests: 4310 + scale * 12, p95: 380 },
];

const services = (scale: number): JsonValue => [
  { title: 'API gateway', status: 'Healthy' },
  { title: 'Streaming worker', status: scale % 2 === 0 ? 'Degraded' : 'Healthy' },
  { title: 'Vector index', status: 'Healthy' },
];

const series = (scale: number): JsonValue => [
  {
    name: 'Requests',
    data: [
      { label: 'Mon', value: 120 + scale * 6 },
      { label: 'Tue', value: 180 + scale * 9 },
      { label: 'Wed', value: 150 + scale * 4 },
      { label: 'Thu', value: 210 + scale * 7 },
    ],
  },
];

const buildShowcase = (): HTMLElement => {
  const root = document.createElement('div');
  root.style.cssText = 'display:flex;flex-direction:column;gap:18px;width:100%;';

  const recorder = createWeaverTraceRecorder();

  const surfaceEvents: string[] = [];
  const agentLog = logLine('agent');
  const actionLog = logLine('action');
  const traceLog = logLine('trace');

  let mason: ReturnType<typeof createMasonWebRuntime>;
  try {
    mason = createMasonWebRuntime({
      observer: recorder.observer,
      onServerEvent: (event) => {
        surfaceEvents.push(JSON.stringify(event.message, null, 2));
        actionLog.textContent = surfaceEvents.join('\n\n');
      },
    });
  } catch (error) {
    const failure = document.createElement('p');
    failure.textContent = `Weaver runtime failed: ${String(error)}`;
    root.appendChild(failure);
    return root;
  }
  const runtime = mason.runtime;

  /* ---- Dashboard surface ------------------------------------------- */
  const dashHost = document.createElement('div');
  dashHost.style.cssText =
    'padding:16px;border-radius:12px;border:1px solid var(--fx-border);background:var(--fx-surface);';

  const coreHost = document.createElement('div');
  coreHost.style.cssText = dashHost.style.cssText;

  /* ---- Controls ---------------------------------------------------- */
  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%;';

  let scale = 1;
  let agentState = 'thinking';

  const process = (message: A2UIServerMessage): boolean => {
    const result = runtime.process(message);
    if (!result.ok) {
      const err = document.createElement('pre');
      err.textContent = `process failed: ${JSON.stringify(result.error, null, 2)}`;
      dashHost.appendChild(err);
      return false;
    }
    return true;
  };

  const streamData = (): void => {
    scale += 1;
    process(producer.updateDataModel({ surfaceId: 'dash', path: '/kpi/revenue', value: 42000 + scale * 900 }));
    process(producer.updateDataModel({ surfaceId: 'dash', path: '/series', value: series(scale) }));
    process(producer.updateDataModel({ surfaceId: 'dash', path: '/requests', value: requestsRows(scale) }));
    process(producer.updateDataModel({ surfaceId: 'dash', path: '/services', value: services(scale) }));
  };

  const setAgentState = (next: string): void => {
    agentState = next;
    process(
      producer.updateComponents({
        surfaceId: 'dash',
        components: dashboardComponents(next),
      }),
    );
    agentLog.textContent = `agentState → ${next}`;
  };

  const mountDashboard = (): void => {
    const created = runtime.process(
      producer.createSurface({ surfaceId: 'dash', catalogId: MASON_DASHBOARD_CATALOG_ID }),
    );
    if (!created.ok) return;
    process(producer.updateDataModel({ surfaceId: 'dash', path: '/kpi/revenue', value: 42000 + scale * 900 }));
    process(producer.updateDataModel({ surfaceId: 'dash', path: '/series', value: series(scale) }));
    process(producer.updateDataModel({ surfaceId: 'dash', path: '/requests', value: requestsRows(scale) }));
    process(producer.updateDataModel({ surfaceId: 'dash', path: '/services', value: services(scale) }));
    process(producer.updateComponents({ surfaceId: 'dash', components: dashboardComponents(agentState) }));
    try {
      mason.mount({ surfaceId: 'dash', target: dashHost });
    } catch (error) {
      dashHost.textContent = `mount failed: ${String(error)}`;
    }
  };

  const mountCore = (): void => {
    const created = runtime.process(
      producer.createSurface({ surfaceId: 'settings', catalogId: MASON_CORE_CATALOG_ID }),
    );
    if (!created.ok) return;
    process(producer.updateDataModel({ surfaceId: 'settings', path: '/form/email', value: '' }));
    process(
      producer.updateComponents({
        surfaceId: 'settings',
        components: [
          { id: 'root', component: 'Column', children: ['title', 'email-field', 'save'] },
          { id: 'title', component: 'Text', text: 'Notification settings', variant: 'h3' },
          {
            id: 'email-field',
            component: 'TextField',
            label: 'Email address',
            placeholder: 'you@example.com',
            value: { path: '/form/email' },
          },
          {
            id: 'save',
            component: 'Button',
            variant: 'primary',
            child: 'save-label',
            action: { event: { name: 'save_settings', context: { email: { path: '/form/email' } } } },
          },
          { id: 'save-label', component: 'Text', text: 'Save changes' },
        ],
      }),
    );
    try {
      mason.mount({ surfaceId: 'settings', target: coreHost });
    } catch (error) {
      coreHost.textContent = `mount failed: ${String(error)}`;
    }
  };

  mountDashboard();
  mountCore();

  toolbar.appendChild(
    (() => {
      const button = baseButton('Stream live data');
      button.dataset.action = 'stream';
      button.addEventListener('click', streamData);
      return button;
    })(),
  );

  const agentButton = baseButton('agentState → streaming');
  agentButton.dataset.action = 'agent-state';
  agentButton.addEventListener('click', () => {
    const order = ['thinking', 'streaming', 'updated', 'needs-approval'];
    const next = order[(order.indexOf(agentState) + 1) % order.length] ?? 'thinking';
    setAgentState(next);
    agentButton.textContent = `agentState → ${order[(order.indexOf(next) + 1) % order.length]}`;
  });
  toolbar.appendChild(agentButton);

  toolbar.appendChild(
    (() => {
      const button = baseButton('Record & replay session');
      button.dataset.action = 'replay';
      button.addEventListener('click', () => {
        const trace = recorder.getTrace();
        const parsed = parseWeaverTrace(trace);
        if (!parsed.ok) {
          traceLog.textContent = `trace parse failed: ${JSON.stringify(parsed.error)}`;
          return;
        }
        const replayRuntime = createWeaverRuntime({
          catalogs: [createBasicCatalogV091Registration(), ...MASON_CATALOGS],
          safety: { maxResolvedInstances: 4000 },
        });
        if (!replayRuntime.ok) return;
        const replay = replayWeaverTrace(parsed.value, { runtime: replayRuntime.value });
        const diverged = replay.steps.filter((step) => step.diverged).length;
        traceLog.textContent =
          `recorded ${parsed.value.entries.length} entries · replayed ${replay.steps.length} steps · ` +
          `${diverged} divergence(s)`;
      });
      return button;
    })(),
  );

  const section = document.createElement('section');
  section.style.cssText = 'display:flex;flex-direction:column;gap:12px;width:100%;';
  section.append(
    caption('weaver a2ui v0.9.1 · real weaver-core + weaver-web JSONL streams · live fx-* render'),
    toolbar,
    dashHost,
    caption('mason core catalog · bound TextField + action Button'),
    coreHost,
    caption('agent state · outbound action · trace'),
    agentLog,
    actionLog,
    traceLog,
  );

  root.appendChild(section);
  return root;
};

const meta = {
  title: 'Organisms/Weaver A2UI Showcase',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = 'none';
    wrapper.style.padding = '24px';
    wrapper.append(
      caption('mason/weaver · A2UI v0.9.1 bridge · dashboard + core catalogs · themeMatrix'),
      themeMatrix(() => buildShowcase()),
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const WeaverShowcase: Story = {};
