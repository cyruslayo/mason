import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { caption, themeMatrix } from '../atoms/story-utils';

/**
 * Cross-batch Phase 3 composition.
 *
 * Batch 3X (groups & identity), 3Y (pickers & multi-select) and 3Z (rich media
 * & utilities) were built in three independent worktrees. This surface proves
 * they compose purely through the public attribute API, named slots and
 * composed events — no shared module, no cross-batch glue.
 *
 * Layout: a workspace/billing panel whose header is a 3X cluster, whose plan
 * selector (3Y) drives a 3Z payment card + QR checkout, whose filters row
 * mixes 3Y pickers, and which is wrapped in a 3Z context menu.
 */

const PLANS = [
  {
    value: 'starter',
    title: 'Starter',
    description: 'For side projects and prototypes.',
    price: '$0',
    icon: 'sparkles',
  },
  {
    value: 'growth',
    title: 'Growth',
    description: 'For teams shipping to production.',
    price: '$49',
    badge: 'Popular',
    icon: 'star',
  },
  {
    value: 'scale',
    title: 'Scale',
    description: 'SLA, SSO, and dedicated support.',
    price: '$199',
    icon: 'users',
  },
] as const;

const ALIGN_ITEMS = [
  { value: 'overview', label: 'Overview', icon: 'home' },
  { value: 'billing', label: 'Billing', icon: 'credit-card' },
  { value: 'usage', label: 'Usage', icon: 'chart' },
];

const AVATARS = [
  { name: 'Mara Vance' },
  { name: 'Theo Ito' },
  { name: 'Priya Raman' },
  { name: 'Dahlia Okoro' },
  { name: 'Kenji Sato' },
];

const FILTER_OPTIONS = [
  { value: 'analytics', label: 'Analytics' },
  { value: 'billing', label: 'Billing' },
  { value: 'automation', label: 'Automation' },
  { value: 'security', label: 'Security' },
  { value: 'exports', label: 'Exports' },
];

const CONTEXT_ITEMS = [
  { id: 'copy', label: 'Copy summary', icon: 'copy', shortcut: '⌘C' },
  { id: 'export', label: 'Export invoice…', icon: 'download', shortcut: '⌘E' },
  { divider: true, id: 'd1' },
  { id: 'reset', label: 'Reset panel', icon: 'refresh', danger: true },
];

const column = (gap: string): HTMLDivElement => {
  const node = document.createElement('div');
  node.style.display = 'flex';
  node.style.flexDirection = 'column';
  node.style.gap = gap;
  node.style.minWidth = '0';
  return node;
};

const sectionLabel = (text: string): HTMLParagraphElement => {
  const node = caption(text);
  node.style.marginBottom = '2px';
  return node;
};

const buildHeader = (): HTMLElement => {
  const header = document.createElement('div');
  header.style.display = 'flex';
  header.style.flexWrap = 'wrap';
  header.style.alignItems = 'center';
  header.style.gap = '14px';
  header.style.width = '100%';
  header.style.paddingBottom = '16px';
  header.style.borderBottom = '1px solid var(--fx-border)';

  const featured = document.createElement('fx-featured-icon');
  featured.setAttribute('name', 'lucide:sparkles');
  featured.setAttribute('variant', 'modern');
  featured.setAttribute('size', 'md');
  featured.setAttribute('data-testid', 'showcase-featured-icon');

  const heading = column('6px');
  heading.style.flex = '1 1 200px';

  const title = document.createElement('h3');
  title.style.margin = '0';
  title.style.fontSize = '1.0625rem';
  title.style.letterSpacing = 'var(--fx-tracking-tight)';
  title.textContent = 'Billing workspace';

  const badge = document.createElement('fx-badge-group');
  badge.setAttribute('badge', 'v0.3');
  badge.setAttribute('message', '16 new controls');
  badge.setAttribute('variant', 'accent');
  badge.setAttribute('dot', '');
  badge.setAttribute('data-testid', 'showcase-badge-group');

  heading.append(title, badge);

  const avatars = document.createElement('fx-avatar-group');
  avatars.setAttribute('max', '3');
  avatars.setAttribute('size', 'sm');
  avatars.setAttribute('items', JSON.stringify(AVATARS));
  avatars.setAttribute('data-testid', 'showcase-avatar-group');

  const tabs = document.createElement('fx-button-group');
  tabs.setAttribute('selection', 'single');
  tabs.setAttribute('value', 'billing');
  tabs.setAttribute('size', 'sm');
  tabs.setAttribute('items', JSON.stringify(ALIGN_ITEMS));
  tabs.setAttribute('data-testid', 'showcase-button-group');

  header.append(featured, heading, avatars, tabs);
  return header;
};

const buildPaymentColumn = (state: { plan: string }): HTMLElement => {
  const wrap = column('10px');
  wrap.style.flex = '1 1 320px';
  wrap.style.maxWidth = '380px';

  const card = document.createElement('fx-payment-card');
  card.setAttribute('number', '4242 4242 4242 4242');
  card.setAttribute('holder', 'Alex Rivera');
  card.setAttribute('expiry', '08/29');
  card.setAttribute('cvc', '424');
  card.setAttribute('brand', 'auto');
  card.setAttribute('variant', 'obsidian-accent');
  card.setAttribute('data-testid', 'showcase-payment');
  card.style.width = '100%';

  const flip = document.createElement('fx-button');
  flip.setAttribute('variant', 'secondary');
  flip.setAttribute('size', 'sm');
  flip.textContent = 'Flip card';
  flip.setAttribute('data-testid', 'showcase-payment-flip');
  flip.addEventListener('click', () => card.toggleAttribute('flipped'));

  const note = caption(`billing plan · ${state.plan}`);
  note.setAttribute('data-testid', 'showcase-plan-note');

  wrap.append(card, flip, note);
  return wrap;
};

const buildQrColumn = (state: { plan: string }): HTMLElement => {
  const wrap = column('10px');
  wrap.style.flex = '0 0 auto';
  wrap.style.alignItems = 'center';

  const qr = document.createElement('fx-qr-code');
  qr.setAttribute('value', `https://mason.design/checkout?plan=${state.plan}`);
  qr.setAttribute('size', '148');
  qr.setAttribute('variant', 'rounded');
  qr.setAttribute('level', 'M');
  qr.setAttribute('label', 'Scan to check out');
  qr.setAttribute('data-testid', 'showcase-qr');

  wrap.append(qr, caption('scan to check out'));
  return wrap;
};

const buildBilling = (state: { plan: string }): HTMLElement => {
  const section = column('14px');
  section.style.width = '100%';

  const group = document.createElement('fx-radio-card-group');
  group.setAttribute('name', 'plan');
  group.setAttribute('value', state.plan);
  group.setAttribute('columns', '3');
  group.setAttribute('label', 'Choose a plan');
  group.setAttribute('data-testid', 'showcase-radio-group');
  group.style.width = '100%';

  for (const plan of PLANS) {
    const card = document.createElement('fx-radio-card');
    card.setAttribute('value', plan.value);
    card.setAttribute('title', plan.title);
    card.setAttribute('description', plan.description);
    card.setAttribute('price', plan.price);
    card.setAttribute('icon', plan.icon);
    if ('badge' in plan && plan.badge) card.setAttribute('badge', plan.badge);
    group.append(card);
  }

  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.flexWrap = 'wrap';
  row.style.alignItems = 'flex-start';
  row.style.gap = '18px';
  row.style.width = '100%';

  const qrColumn = buildQrColumn(state);
  const paymentColumn = buildPaymentColumn(state);
  row.append(paymentColumn, qrColumn);

  // 3Y plan selection drives the 3Z QR payload — cross-batch event wiring.
  group.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    state.plan = detail.value;
    const qr = qrColumn.querySelector('fx-qr-code');
    qr?.setAttribute('value', `https://mason.design/checkout?plan=${detail.value}`);
    const note = paymentColumn.querySelector('[data-testid="showcase-plan-note"]');
    if (note) note.textContent = `billing plan · ${detail.value}`;
  });

  section.append(sectionLabel('Plan & billing'), group, row);
  return section;
};

const buildFilters = (): HTMLElement => {
  const section = column('12px');
  section.style.width = '100%';

  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.flexWrap = 'wrap';
  row.style.alignItems = 'flex-start';
  row.style.gap = '16px';
  row.style.width = '100%';

  const multi = document.createElement('fx-multi-select');
  multi.setAttribute('label', 'Modules');
  multi.setAttribute('placeholder', 'Select modules…');
  multi.setAttribute('options', JSON.stringify(FILTER_OPTIONS));
  multi.setAttribute('values', JSON.stringify(['analytics', 'billing']));
  multi.setAttribute('data-testid', 'showcase-multi-select');
  multi.style.flex = '1 1 260px';
  multi.style.maxWidth = '340px';

  const dates = document.createElement('fx-date-picker');
  dates.setAttribute('label', 'Reporting range');
  dates.setAttribute('mode', 'range');
  dates.setAttribute('presets', '');
  dates.setAttribute('placeholder', 'Pick a range…');
  dates.setAttribute('data-testid', 'showcase-date-picker');
  dates.style.flex = '1 1 260px';
  dates.style.maxWidth = '320px';

  const color = document.createElement('fx-color-picker');
  color.setAttribute('value', '#5e6ad2');
  color.setAttribute('format', 'hex');
  color.setAttribute('data-testid', 'showcase-color-picker');
  color.style.flex = '0 1 260px';

  row.append(multi, dates, color);
  section.append(sectionLabel('Filters & scheduling'), row);
  return section;
};

const buildFooter = (): HTMLElement => {
  const footer = document.createElement('div');
  footer.style.display = 'flex';
  footer.style.flexWrap = 'wrap';
  footer.style.alignItems = 'center';
  footer.style.justifyContent = 'space-between';
  footer.style.gap = '12px';
  footer.style.width = '100%';
  footer.style.paddingTop = '16px';
  footer.style.borderTop = '1px solid var(--fx-border)';

  const hint = caption('right-click the panel for copy · export · reset');

  const social = document.createElement('fx-social-button');
  social.setAttribute('provider', 'github');
  social.setAttribute('label', 'Continue with GitHub');
  social.setAttribute('data-testid', 'showcase-social');

  footer.append(hint, social);
  return footer;
};

const buildShowcase = (): HTMLElement => {
  const state = { plan: 'growth' };

  const panel = column('18px');
  panel.style.width = '100%';
  panel.style.minWidth = '0';
  panel.style.padding = '24px';
  panel.style.borderRadius = '16px';
  panel.style.border = '1px solid var(--fx-border)';
  panel.style.background = 'var(--fx-surface)';
  panel.style.color = 'var(--fx-ink)';

  panel.append(
    buildHeader(),
    buildBilling(state),
    buildFilters(),
    buildFooter(),
  );

  // Action wrapper — 3Z context menu hosts the whole panel as its target.
  const menu = document.createElement('fx-context-menu');
  menu.setAttribute('items', JSON.stringify(CONTEXT_ITEMS));
  menu.setAttribute('data-testid', 'showcase-context-menu');
  menu.style.width = '100%';
  menu.append(panel);

  const shell = document.createElement('div');
  shell.style.width = '100%';
  shell.setAttribute('data-testid', 'showcase-root');
  shell.append(menu);
  return shell;
};

const meta = {
  title: 'Molecules/Controls Showcase',
  tags: ['autodocs'],
  render: () => themeMatrix(() => buildShowcase()),
  parameters: {
    docs: {
      description: {
        component:
          'Cross-batch Phase 3 surface proving 3X, 3Y and 3Z compose: a 3X ' +
          'header (featured-icon + badge-group + avatar-group + button-group), a ' +
          '3Y radio-card-group driving a 3Z payment-card and QR checkout, a 3Y ' +
          'multi-select + date-picker + color-picker filters row, and a 3Z ' +
          'context-menu + social-button wrapping the panel.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Showcase: Story = {};
