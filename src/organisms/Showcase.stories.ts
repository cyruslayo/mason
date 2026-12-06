import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { caption, themeMatrix } from '../atoms/story-utils';

/**
 * Cross-batch Phase 4 organism composition.
 *
 * Batch 4A (application chrome & navigation), 4B (data & dashboard
 * powerhouses) and 4C (workflows, feeds & AI chat) were each built in a
 * separate parallel worktree. They compose here purely through the public
 * attribute API, named slots and composed events — no shared module and no
 * cross-organism imports — into one live SaaS + AI dashboard shell.
 *
 *   <fx-navbar>  (⌘K → <fx-command-palette>)
 *   ├─ <fx-sidebar>
 *   └─ <fx-page-header>
 *      └─ <fx-split-pane>
 *         ├─ start  Dashboard   4B — section header, bento grid (chart + gauge),
 *         │                     filter bar, selectable data table
 *         └─ end    Workflows   4C — stepper, chat thread, activity feed, CTA
 */

/* ------------------------------------------------------------------ *
 * Fixtures
 * ------------------------------------------------------------------ */

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', href: '#overview', active: true },
  { id: 'customers', label: 'Customers', href: '#customers' },
  { id: 'billing', label: 'Billing', href: '#billing', badge: '3' },
  { id: 'settings', label: 'Settings', href: '#settings' },
];

const SIDEBAR_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home', href: '#home', active: true },
  {
    id: 'workspace',
    label: 'Workspace',
    icon: 'users',
    children: [
      { id: 'members', label: 'Members', href: '#members' },
      { id: 'roles', label: 'Roles & permissions', href: '#roles' },
    ],
  },
  { id: 'analytics', label: 'Analytics', icon: 'sparkles', href: '#analytics' },
  { id: 'billing-nav', label: 'Billing', icon: 'folder', href: '#billing' },
  { id: 'settings-nav', label: 'Settings', icon: 'settings', href: '#settings' },
];

const PALETTE_ITEMS = [
  { id: 'new-doc', label: 'New document', group: 'Create', icon: 'plus', shortcut: '⌘N' },
  { id: 'search', label: 'Search everything', group: 'Navigate', icon: 'search', shortcut: '⌘F' },
  { id: 'invite', label: 'Invite teammate', group: 'Collaborate', icon: 'users' },
  { id: 'theme', label: 'Toggle theme', group: 'Preferences', icon: 'moon', shortcut: '⌘⇧L' },
];

const TABLE_COLUMNS = [
  { key: 'name', label: 'Customer', sortable: true, width: '34%' },
  { key: 'plan', label: 'Plan', sortable: true },
  { key: 'mrr', label: 'MRR', sortable: true, numeric: true, align: 'right', width: '110px' },
  { key: 'status', label: 'Status', sortable: false },
];

const TABLE_ROWS = [
  { id: 'c1', name: 'Acme Corp', plan: 'Enterprise', mrr: 18400, status: 'Active' },
  { id: 'c2', name: 'Globex', plan: 'Growth', mrr: 4800, status: 'Active' },
  { id: 'c3', name: 'Initech', plan: 'Team', mrr: 960, status: 'Trial' },
  { id: 'c4', name: 'Umbrella Health', plan: 'Enterprise', mrr: 32500, status: 'Active' },
  { id: 'c5', name: 'Hooli', plan: 'Growth', mrr: 8900, status: 'Past due' },
];

const FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'trial', label: 'Trial' },
      { value: 'past_due', label: 'Past due' },
    ],
  },
  {
    key: 'plan',
    label: 'Plan',
    options: [
      { value: 'enterprise', label: 'Enterprise' },
      { value: 'growth', label: 'Growth' },
      { value: 'team', label: 'Team' },
    ],
  },
];

const CHART_SERIES = [
  {
    name: 'Revenue',
    data: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].map((label, i) => ({
      label,
      value: 42 + Math.round(Math.sin(i / 2) * 18 + i * 3),
    })),
  },
];

const GAUGE_RINGS = [
  { id: 'health', label: 'Health', value: 78, max: 100, color: 'var(--fx-accent)' },
  { id: 'usage', label: 'Seat usage', value: 64, max: 100, color: '#34d399' },
  { id: 'budget', label: 'Budget', value: 42, max: 100, color: '#f5a623' },
];

const STEPS = [
  { id: 'intake', label: 'Intake', description: 'Capture request' },
  { id: 'review', label: 'Review', description: 'Triage & assign' },
  { id: 'build', label: 'Build', description: 'Ship change' },
  { id: 'launch', label: 'Launch', description: 'Roll out' },
];

const CHAT_MESSAGES = [
  {
    role: 'assistant',
    author: 'Mason',
    text: 'Workspace is synced. I can summarise this quarter, draft a migration plan, or triage the open incidents.',
    timestamp: new Date(Date.now() - 90_000).toISOString(),
  },
  {
    role: 'user',
    author: 'You',
    text: 'Summarise MRR growth and flag anything at risk.',
    timestamp: new Date(Date.now() - 60_000).toISOString(),
    status: 'read',
  },
];

const hoursAgo = (hours: number): string => new Date(Date.now() - hours * 3_600_000).toISOString();

const FEED_ITEMS = [
  {
    id: 'deploy',
    actor: 'Mara Vasquez',
    action: 'deployed',
    target: 'web@2.14.0',
    detail: 'Production rollout complete across 3 regions in 42s.',
    timestamp: hoursAgo(0.3),
    badge: 'Production',
    badgeVariant: 'success',
  },
  {
    id: 'comment',
    actor: 'Devon Park',
    action: 'commented on',
    target: 'PR #482',
    detail: 'Left 3 suggestions on the new autoscroll logic.',
    timestamp: hoursAgo(1.2),
    badge: 'Review',
    badgeVariant: 'accent',
  },
  {
    id: 'incident',
    actor: 'on-call bot',
    action: 'flagged',
    target: 'p99 latency',
    detail: 'Checkout p99 crossed 800ms for 6 minutes.',
    timestamp: hoursAgo(3),
    badge: 'Incident',
    badgeVariant: 'warning',
    icon: 'alert',
  },
];

/* ------------------------------------------------------------------ *
 * Layout helpers
 * ------------------------------------------------------------------ */

const column = (gap: string): HTMLDivElement => {
  const node = document.createElement('div');
  node.style.display = 'flex';
  node.style.flexDirection = 'column';
  node.style.gap = gap;
  node.style.minWidth = '0';
  return node;
};

const brandSlot = (): HTMLElement => {
  const brand = document.createElement('span');
  brand.slot = 'brand';
  brand.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:var(--fx-text-md);';
  const mark = document.createElement('fx-icon');
  mark.setAttribute('name', 'sparkles');
  mark.setAttribute('size', 'md');
  brand.append(mark, document.createTextNode('Mason'));
  return brand;
};

const cmdKTrigger = (palette: HTMLElement): HTMLElement => {
  const actions = document.createElement('div');
  actions.slot = 'actions';
  actions.style.cssText = 'display:flex;align-items:center;gap:8px;';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.dataset.cmdk = '';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-label', 'Open command palette');
  trigger.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 10px 0 12px;' +
    'border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);' +
    'background:var(--fx-surface);color:var(--fx-ink-muted);font:inherit;' +
    'font-size:var(--fx-text-sm);cursor:pointer;';
  const label = document.createElement('span');
  label.textContent = 'Search';
  const kbd = document.createElement('fx-kbd');
  kbd.textContent = '⌘K';
  trigger.append(label, kbd);
  trigger.addEventListener('click', () => (palette as HTMLElement & { show(): void }).show());

  const avatar = document.createElement('fx-avatar');
  avatar.setAttribute('name', 'Ada Lovelace');
  avatar.setAttribute('size', 'sm');

  actions.append(trigger, avatar);
  return actions;
};

const sidebarHeader = (): HTMLElement => {
  const header = document.createElement('div');
  header.slot = 'header';
  header.style.cssText =
    'display:flex;align-items:center;gap:8px;font-weight:600;font-size:var(--fx-text-sm);white-space:nowrap;overflow:hidden;';
  const mark = document.createElement('fx-icon');
  mark.setAttribute('name', 'terminal');
  mark.setAttribute('size', 'md');
  header.append(mark, document.createTextNode('Acme Inc.'));
  return header;
};

/* ------------------------------------------------------------------ *
 * Dashboard (start pane) — Batch 4B
 * ------------------------------------------------------------------ */

const bentoTile = (options: {
  col?: string;
  eyebrow: string;
  title: string;
  body: Node;
}): HTMLElement => {
  const tile = document.createElement('fx-bento-tile');
  if (options.col) tile.setAttribute('col-span', options.col);
  tile.setAttribute('eyebrow', options.eyebrow);
  tile.setAttribute('title', options.title);
  tile.setAttribute('interactive', '');
  tile.append(options.body);
  return tile;
};

const buildDashboard = (): HTMLElement => {
  const pane = column('16px');

  const header = document.createElement('fx-section-header');
  header.setAttribute('title', 'Revenue overview');
  header.setAttribute('description', 'Live workspace telemetry across every product surface.');
  header.setAttribute('eyebrow', 'Dashboard');
  header.setAttribute('badge', 'Live');
  header.style.width = '100%';

  const chart = document.createElement('fx-chart');
  chart.setAttribute('type', 'area');
  chart.setAttribute('title', 'Monthly revenue');
  chart.setAttribute('series', JSON.stringify(CHART_SERIES));
  chart.setAttribute('height', '190');
  chart.setAttribute('show-legend', 'false');
  chart.style.width = '100%';

  const gauge = document.createElement('fx-activity-gauge');
  gauge.setAttribute('rings', JSON.stringify(GAUGE_RINGS));
  gauge.setAttribute('size', '170');
  gauge.setAttribute('center-label', 'Health');
  gauge.setAttribute('center-value', '78');
  gauge.setAttribute('show-legend', 'true');
  gauge.style.margin = '0 auto';

  const grid = document.createElement('fx-bento-grid');
  grid.setAttribute('columns', '2');
  grid.setAttribute('gap', '12px');
  grid.append(
    bentoTile({ col: '2', eyebrow: 'Trend', title: 'Monthly revenue', body: chart }),
    bentoTile({ eyebrow: 'Health', title: 'Workspace score', body: gauge }),
  );

  const filter = document.createElement('fx-filter-bar');
  filter.setAttribute('filters', JSON.stringify(FILTERS));
  filter.setAttribute('search-placeholder', 'Filter customers…');
  filter.setAttribute('result-count', String(TABLE_ROWS.length));
  filter.setAttribute('date-range', '');
  filter.style.width = '100%';

  const table = document.createElement('fx-data-table');
  table.setAttribute('columns', JSON.stringify(TABLE_COLUMNS));
  table.setAttribute('rows', JSON.stringify(TABLE_ROWS));
  table.setAttribute('selectable', '');
  table.setAttribute('density', 'compact');
  table.style.width = '100%';

  pane.append(header, grid, filter, table);
  return pane;
};

/* ------------------------------------------------------------------ *
 * Workflows & AI (end pane) — Batch 4C
 * ------------------------------------------------------------------ */

const buildWorkflows = (): HTMLElement => {
  const pane = column('16px');

  const stepper = document.createElement('fx-stepper');
  stepper.setAttribute('steps', JSON.stringify(STEPS));
  stepper.setAttribute('active', '1');
  stepper.setAttribute('clickable', '');
  stepper.style.width = '100%';

  const chat = document.createElement('fx-chat-thread');
  chat.setAttribute('messages', JSON.stringify(CHAT_MESSAGES));
  chat.setAttribute('placeholder', 'Ask Mason anything…');
  chat.style.width = '100%';
  chat.style.height = '320px';

  // Cross-batch wiring: the composer's native `fx-send` makes the 4C thread
  // append a user <fx-message-bubble> via its public `appendMessage()` API,
  // proving the chat + bubble pair composes live inside the shell.
  const feed = document.createElement('fx-activity-feed');
  feed.setAttribute('items', JSON.stringify(FEED_ITEMS));
  feed.setAttribute('density', 'compact');
  feed.style.width = '100%';

  const cta = document.createElement('fx-inline-cta');
  cta.setAttribute('title', 'Unlock AI workloads');
  cta.setAttribute('description', 'Add the assistant to every workspace with one upgrade.');
  cta.setAttribute('icon', 'sparkles');
  cta.setAttribute('variant', 'accent');
  cta.setAttribute('dismissible', '');
  cta.style.width = '100%';
  const upgrade = document.createElement('fx-button');
  upgrade.setAttribute('variant', 'primary');
  upgrade.setAttribute('size', 'sm');
  upgrade.textContent = 'Upgrade';
  upgrade.slot = 'actions';
  cta.append(upgrade);

  pane.append(stepper, chat, feed, cta);
  return pane;
};

/* ------------------------------------------------------------------ *
 * Shell
 * ------------------------------------------------------------------ */

const buildWorkspace = (): HTMLElement => {
  const shell = document.createElement('div');
  shell.style.cssText =
    'display:flex;flex-direction:column;gap:0;width:100%;min-width:0;' +
    'border:1px solid var(--fx-border);border-radius:16px;overflow:hidden;' +
    'background:var(--fx-canvas, var(--fx-surface));';

  const palette = document.createElement('fx-command-palette');
  palette.setAttribute('items', JSON.stringify(PALETTE_ITEMS));
  palette.setAttribute('hotkey', 'false');

  const navbar = document.createElement('fx-navbar');
  navbar.setAttribute('items', JSON.stringify(NAV_ITEMS));
  navbar.setAttribute('bordered', '');
  navbar.setAttribute('sticky', 'false');
  navbar.append(brandSlot(), cmdKTrigger(palette));

  const body = document.createElement('div');
  body.style.cssText = 'display:flex;align-items:stretch;min-height:640px;min-width:0;';

  const sidebar = document.createElement('fx-sidebar');
  sidebar.setAttribute('items', JSON.stringify(SIDEBAR_ITEMS));
  sidebar.setAttribute('width', '248px');
  sidebar.setAttribute('collapsed-width', '64px');
  sidebar.setAttribute('active', 'home');
  sidebar.style.flex = 'none';
  sidebar.append(sidebarHeader());

  const main = column('14px');
  main.style.flex = '1 1 auto';
  main.style.padding = '18px';

  const pageHeader = document.createElement('fx-page-header');
  pageHeader.setAttribute('title', 'Workspace');
  pageHeader.setAttribute('description', 'Revenue, customers, workflows and the AI assistant in one shell.');
  pageHeader.setAttribute('badge', 'v0.4.0');
  pageHeader.setAttribute(
    'breadcrumbs',
    JSON.stringify([{ label: 'Mason' }, { label: 'Acme Inc.' }, { label: 'Workspace' }]),
  );
  pageHeader.style.width = '100%';

  const split = document.createElement('fx-split-pane');
  split.setAttribute('orientation', 'horizontal');
  split.setAttribute('position', '56');
  split.setAttribute('min', '35');
  split.setAttribute('max', '75');

  const start = document.createElement('div');
  start.slot = 'start';
  start.style.cssText = 'min-width:0;height:100%;overflow:auto;';
  start.append(buildDashboard());

  const end = document.createElement('div');
  end.slot = 'end';
  end.style.cssText = 'min-width:0;height:100%;overflow:auto;';
  end.append(buildWorkflows());

  split.append(start, end);

  main.append(pageHeader, split);
  body.append(sidebar, main);
  shell.append(palette, navbar, body);
  return shell;
};

/* ------------------------------------------------------------------ *
 * Story
 * ------------------------------------------------------------------ */

const meta = {
  title: 'Organisms/Workspace Showcase',
  tags: ['autodocs'],
  render: () => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display:flex;flex-direction:column;gap:14px;width:100%;';
    wrapper.append(
      caption(
        'Phase 4 4A + 4B + 4C · ⌘K opens the palette · sidebar collapses · selectable table · live chat',
      ),
      themeMatrix(() => buildWorkspace()),
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const WorkspaceShowcase: Story = {};
