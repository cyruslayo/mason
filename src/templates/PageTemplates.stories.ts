import type { Meta, StoryObj } from '@storybook/html-vite';

import '../tokens/tokens.css';
import {
  confirmDialog,
  registerAll,
  toast,
  type FxBulkBar,
  type FxConfirmDialog,
  type FxDrawer,
  type FxSelect,
  type FxTreeView,
} from '../index';

registerAll();

const wrapTemplate = (
  title: string,
  subtitle: string,
  build: (root: HTMLElement) => void,
): HTMLElement => {
  const host = document.createElement('div');
  host.setAttribute('data-theme', 'dark');
  host.style.cssText =
    'box-sizing:border-box;width:100%;min-height:100vh;background:var(--fx-surface);color:var(--fx-ink);font-family:var(--fx-font-sans);overflow-x:clip;';

  const bar = document.createElement('div');
  bar.style.cssText =
    'box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:10px 16px;border-bottom:1px solid var(--fx-border);background:var(--fx-surface-elevated);';

  const metaWrap = document.createElement('div');
  metaWrap.style.cssText = 'display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap;';
  const badge = document.createElement('fx-badge');
  badge.setAttribute('variant', 'accent');
  badge.textContent = 'Template';
  const nameEl = document.createElement('strong');
  nameEl.style.fontSize = 'var(--fx-text-sm)';
  nameEl.textContent = title;
  const subEl = document.createElement('span');
  subEl.style.cssText = 'font-size:var(--fx-text-xs);color:var(--fx-ink-muted);';
  subEl.textContent = subtitle;
  metaWrap.append(badge, nameEl, subEl);

  const themeGroup = document.createElement('fx-button-group');
  themeGroup.setAttribute('selection', 'single');
  themeGroup.setAttribute('size', 'sm');
  themeGroup.setAttribute('value', 'dark');
  themeGroup.setAttribute(
    'items',
    JSON.stringify([
      { value: 'dark', label: 'Dark' },
      { value: 'light', label: 'Light' },
    ]),
  );
  themeGroup.addEventListener('fx-change', (ev) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value;
    if (val === 'dark' || val === 'light') {
      host.setAttribute('data-theme', val);
    }
  });

  bar.append(metaWrap, themeGroup);

  const body = document.createElement('div');
  body.style.cssText = 'box-sizing:border-box;width:100%;min-width:0;';
  build(body);

  host.append(bar, body);
  return host;
};

/* ================================================================== *
 * 1. SaaS App Shell
 * ================================================================== */

const buildSaasAppShell = (root: HTMLElement): void => {
  const shell = document.createElement('fx-app-shell');
  shell.setAttribute('mode', 'auto');
  shell.setAttribute('show-bottom-nav', 'mobile');
  shell.setAttribute('sidebar-width', '228px');
  shell.style.minHeight = '760px';

  // Command palette
  const palette = document.createElement('fx-command-palette');
  palette.setAttribute('hotkey', 'k');
  palette.setAttribute(
    'items',
    JSON.stringify([
      { id: 'overview', label: 'Revenue Overview', group: 'Pages', icon: 'bar-chart-2' },
      { id: 'deployments', label: 'Production Deployments', group: 'Pages', icon: 'rocket' },
      { id: 'billing', label: 'Billing & Invoices', group: 'Settings', icon: 'credit-card' },
    ]),
  );

  // Navbar
  const navbar = document.createElement('fx-navbar');
  navbar.setAttribute('slot', 'navbar');
  navbar.setAttribute('bordered', '');

  const brand = document.createElement('span');
  brand.slot = 'brand';
  brand.style.cssText = 'display:inline-flex;align-items:center;gap:8px;font-weight:600;';
  const brandIcon = document.createElement('fx-icon');
  brandIcon.setAttribute('name', 'lucide:layers');
  brandIcon.setAttribute('size', 'md');
  brand.append(brandIcon, 'Acme Cloud');

  const navActions = document.createElement('div');
  navActions.slot = 'actions';
  navActions.style.cssText = 'display:inline-flex;align-items:center;gap:8px;';

  const cmdBtn = document.createElement('fx-button');
  cmdBtn.setAttribute('variant', 'secondary');
  cmdBtn.setAttribute('size', 'sm');
  cmdBtn.textContent = 'Search ⌘K';
  cmdBtn.addEventListener('click', () => palette.setAttribute('open', ''));

  const notifPop = document.createElement('fx-popover');
  notifPop.setAttribute('heading', 'Notifications');
  notifPop.setAttribute('placement', 'bottom-end');
  notifPop.setAttribute('arrow', '');
  const bellBtn = document.createElement('fx-icon-button');
  bellBtn.setAttribute('slot', 'trigger');
  bellBtn.setAttribute('variant', 'secondary');
  bellBtn.setAttribute('size', 'sm');
  bellBtn.setAttribute('label', 'Notifications');
  const bellIcon = document.createElement('fx-icon');
  bellIcon.setAttribute('name', 'lucide:bell');
  bellIcon.setAttribute('size', 'sm');
  bellBtn.append(bellIcon);
  const notifList = document.createElement('fx-list');
  notifList.setAttribute('variant', 'plain');
  for (const [h, d] of [
    ['Edge cluster scaled', 'eu-central-1 · 2m ago'],
    ['Invoice #4092 paid', '$2,480.00 · 1h ago'],
  ]) {
    const li = document.createElement('fx-list-item');
    li.setAttribute('heading', h);
    li.setAttribute('description', d);
    li.setAttribute('icon', 'check');
    notifList.append(li);
  }
  notifPop.append(bellBtn, notifList);

  navActions.append(cmdBtn, notifPop);
  navbar.append(brand, navActions);

  // Sidebar
  const sidebar = document.createElement('fx-sidebar');
  sidebar.setAttribute('slot', 'sidebar');
  sidebar.setAttribute('active', 'overview');
  sidebar.setAttribute(
    'items',
    JSON.stringify([
      { id: 'overview', label: 'Overview', icon: 'home' },
      { id: 'deployments', label: 'Deployments', icon: 'rocket', badge: '4' },
      { id: 'usage', label: 'Usage & Quotas', icon: 'activity' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ]),
  );

  // Bottom nav (mobile)
  const bottomNav = document.createElement('fx-bottom-nav');
  bottomNav.setAttribute('slot', 'bottom-nav');
  bottomNav.setAttribute('active', 'overview');
  bottomNav.setAttribute(
    'items',
    JSON.stringify([
      { id: 'overview', label: 'Home', icon: 'home' },
      { id: 'deployments', label: 'Deploys', icon: 'rocket', badge: '4' },
      { id: 'usage', label: 'Usage', icon: 'activity' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ]),
  );

  // Main content
  const main = document.createElement('div');
  main.style.cssText =
    'box-sizing:border-box;display:flex;flex-direction:column;gap:18px;padding:18px;min-width:0;max-width:100%;';

  const header = document.createElement('fx-page-header');
  header.setAttribute('eyebrow', 'Operations');
  header.setAttribute('title', 'Production Overview');
  header.setAttribute('description', 'Real-time cluster telemetry, revenue, and deployment queue.');
  header.setAttribute('bordered', '');

  const rangePicker = document.createElement('fx-date-picker');
  rangePicker.setAttribute('slot', 'actions');
  rangePicker.setAttribute('mode', 'range');
  rangePicker.setAttribute('presets', '');
  rangePicker.setAttribute('start', '2026-12-01');
  rangePicker.setAttribute('end', '2026-12-07');
  header.append(rangePicker);

  const kpiGrid = document.createElement('div');
  kpiGrid.style.cssText =
    'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:12px;min-width:0;';
  for (const [label, value, delta, trend] of [
    ['Monthly Revenue', '$142,800', '+14.2%', 'up'],
    ['Active Clusters', '28', '+3', 'up'],
    ['P95 Latency', '38ms', '-6ms', 'up'],
    ['Error Rate', '0.02%', '-0.01%', 'up'],
  ]) {
    const card = document.createElement('fx-stat-card');
    card.setAttribute('label', label);
    card.setAttribute('value', value);
    card.setAttribute('delta', delta);
    card.setAttribute('trend', trend);
    kpiGrid.append(card);
  }

  const chart = document.createElement('fx-chart');
  chart.setAttribute('type', 'area');
  chart.setAttribute('height', '220');
  chart.setAttribute('show-grid', '');
  chart.setAttribute(
    'series',
    JSON.stringify([
      {
        name: 'Requests (k)',
        data: [
          { label: 'Mon', value: 120 },
          { label: 'Tue', value: 148 },
          { label: 'Wed', value: 142 },
          { label: 'Thu', value: 176 },
          { label: 'Fri', value: 194 },
          { label: 'Sat', value: 168 },
          { label: 'Sun', value: 210 },
        ],
      },
    ]),
  );

  const tableRows = [
    { id: 'dep-1', service: 'api-gateway', region: 'us-east-1', status: 'Healthy', latency: '24ms' },
    { id: 'dep-2', service: 'auth-worker', region: 'eu-central-1', status: 'Healthy', latency: '31ms' },
    { id: 'dep-3', service: 'inference-v2', region: 'us-west-2', status: 'Scaling', latency: '52ms' },
  ];

  const table = document.createElement('fx-data-table');
  table.setAttribute('selectable', '');
  table.setAttribute(
    'columns',
    JSON.stringify([
      { key: 'service', label: 'Service', sortable: true },
      { key: 'region', label: 'Region', sortable: true },
      { key: 'status', label: 'Status' },
      { key: 'latency', label: 'P95', align: 'right' },
    ]),
  );
  table.setAttribute('rows', JSON.stringify(tableRows));
  table.setAttribute('selected-ids', JSON.stringify(['dep-1']));

  const bulkBar = document.createElement('fx-bulk-bar') as FxBulkBar;
  bulkBar.position = 'inline';
  bulkBar.count = 1;
  bulkBar.actions = [
    { id: 'restart', label: 'Restart', icon: 'refresh-cw', variant: 'accent' },
    { id: 'drain', label: 'Drain', icon: 'trash', variant: 'danger' },
  ];

  table.addEventListener('fx-selection-change', (ev) => {
    const ids = (ev as CustomEvent<{ selectedIds: string[] }>).detail?.selectedIds ?? [];
    bulkBar.count = ids.length;
  });

  bulkBar.addEventListener('fx-clear', () => {
    table.setAttribute('selected-ids', '[]');
    bulkBar.count = 0;
  });

  bulkBar.addEventListener('fx-action', async (ev) => {
    const actionId = (ev as CustomEvent<{ actionId?: string }>).detail?.actionId;
    if (actionId === 'drain') {
      const ok = await confirmDialog({
        heading: 'Drain selected services?',
        message: 'Traffic will shift to healthy standby nodes immediately.',
        confirmLabel: 'Drain nodes',
        variant: 'danger',
      });
      if (ok) {
        toast.show({ title: 'Drain initiated', variant: 'info' });
        table.setAttribute('selected-ids', '[]');
        bulkBar.count = 0;
      }
    } else {
      toast.show({ title: 'Restart queued', variant: 'success' });
    }
  });

  main.append(header, kpiGrid, chart, table, bulkBar);
  shell.append(navbar, sidebar, bottomNav, main);
  root.append(shell, palette);
};

/* ================================================================== *
 * 2. Mobile PWA
 * ================================================================== */

const buildMobilePwa = (root: HTMLElement): void => {
  const outer = document.createElement('div');
  outer.style.cssText =
    'box-sizing:border-box;display:flex;justify-content:center;padding:16px 12px;width:100%;';

  const phone = document.createElement('div');
  phone.style.cssText =
    'box-sizing:border-box;position:relative;width:min(390px,100%);min-height:680px;border:1px solid var(--fx-border-strong);border-radius:var(--fx-radius-lg);overflow:hidden;background:var(--fx-surface);box-shadow:var(--fx-shadow-md);';

  const shell = document.createElement('fx-app-shell');
  shell.setAttribute('mode', 'mobile');
  shell.setAttribute('show-bottom-nav', 'always');
  shell.style.minHeight = '680px';

  const navbar = document.createElement('fx-navbar');
  navbar.setAttribute('slot', 'navbar');
  navbar.setAttribute('back-button', '');
  navbar.setAttribute('page-title', 'Inbox');
  navbar.setAttribute('safe-area', '');
  navbar.setAttribute('bordered', '');

  const drawer = document.createElement('fx-drawer') as FxDrawer;
  drawer.setAttribute('side', 'bottom');
  drawer.setAttribute('heading', 'Thread Details');
  drawer.setAttribute('detents', '0.4,0.8');
  drawer.setAttribute('detent', '0.4');
  const drawerBody = document.createElement('p');
  drawerBody.style.cssText = 'margin:0;color:var(--fx-ink-muted);font-size:var(--fx-text-sm);';
  drawerBody.textContent = 'Drag handle up to expand to 80% detent or down to dismiss.';
  drawer.append(drawerBody);

  const sheet = document.createElement('fx-action-sheet');
  sheet.setAttribute('heading', 'Message Actions');
  sheet.setAttribute(
    'actions',
    JSON.stringify([
      { id: 'reply', label: 'Reply', icon: 'mail' },
      { id: 'snooze', label: 'Snooze until tomorrow', icon: 'clock' },
      { id: 'delete', label: 'Delete thread', icon: 'trash', destructive: true },
    ]),
  );

  const ptr = document.createElement('fx-pull-to-refresh');
  ptr.style.padding = '12px';
  ptr.addEventListener('fx-refresh', () => {
    setTimeout(() => ptr.complete(), 600);
  });

  const carousel = document.createElement('fx-carousel');
  carousel.setAttribute('show-dots', '');
  carousel.setAttribute('snap', 'mandatory');
  carousel.style.marginBottom = '12px';
  for (const [k, v] of [
    ['Unread', '12 threads'],
    ['Mentions', '4 direct'],
    ['Releases', 'v1.3.0 ready'],
  ]) {
    const c = document.createElement('fx-card');
    c.style.minWidth = '210px';
    const t = document.createElement('strong');
    t.textContent = k;
    const d = document.createElement('p');
    d.style.cssText = 'margin:4px 0 0;color:var(--fx-ink-muted);font-size:var(--fx-text-xs);';
    d.textContent = v;
    c.append(t, d);
    carousel.append(c);
  }

  const filterSelect = document.createElement('fx-select') as FxSelect;
  filterSelect.setAttribute('label', 'Mailbox');
  filterSelect.setAttribute('mobile-sheet', 'always');
  filterSelect.setAttribute('value', 'all');
  filterSelect.style.marginBottom = '12px';
  filterSelect.options = [
    { value: 'all', label: 'All Inboxes', icon: 'inbox' },
    { value: 'priority', label: 'Priority', icon: 'sparkles' },
    { value: 'archived', label: 'Archived', icon: 'folder' },
  ];

  const list = document.createElement('fx-list');
  list.setAttribute('variant', 'inset');
  list.setAttribute('header', 'Swipe rows for actions');
  for (const [heading, desc] of [
    ['Design System v1.3.0', '5 templates ready for review'],
    ['Security Audit Passed', 'Zero HTML sinks across dist/'],
  ]) {
    const sr = document.createElement('fx-swipe-row');
    sr.setAttribute('trailing', JSON.stringify([{ id: 'archive', label: 'Archive', icon: 'folder', variant: 'accent' }]));
    const item = document.createElement('fx-list-item');
    item.setAttribute('heading', heading);
    item.setAttribute('description', desc);
    item.setAttribute('icon', 'mail');
    item.setAttribute('chevron', '');
    item.setAttribute('interactive', '');
    item.addEventListener('click', () => drawer.setAttribute('open', ''));
    sr.append(item);
    list.append(sr);
  }

  const fab = document.createElement('fx-fab');
  fab.setAttribute('icon', 'plus');
  fab.setAttribute('label', 'Actions');
  fab.style.cssText = 'position:absolute;right:16px;bottom:76px;z-index:20;';
  fab.addEventListener('click', () => sheet.setAttribute('open', ''));

  const bottomNav = document.createElement('fx-bottom-nav');
  bottomNav.setAttribute('slot', 'bottom-nav');
  bottomNav.setAttribute('active', 'inbox');
  bottomNav.setAttribute(
    'items',
    JSON.stringify([
      { id: 'inbox', label: 'Inbox', icon: 'mail', badge: '2' },
      { id: 'feed', label: 'Feed', icon: 'activity' },
      { id: 'profile', label: 'Profile', icon: 'user' },
    ]),
  );

  ptr.append(carousel, filterSelect, list);
  shell.append(navbar, ptr, bottomNav);
  phone.append(shell, fab, sheet, drawer);
  outer.append(phone);
  root.append(outer);
};

/* ================================================================== *
 * 3. Workspace Settings
 * ================================================================== */

const buildWorkspaceSettings = (root: HTMLElement): void => {
  const shell = document.createElement('fx-app-shell');
  shell.setAttribute('mode', 'desktop');
  shell.setAttribute('show-bottom-nav', 'never');
  shell.style.minHeight = '640px';

  const main = document.createElement('div');
  main.style.cssText =
    'box-sizing:border-box;max-width:860px;width:100%;margin:0 auto;padding:24px 18px;display:flex;flex-direction:column;gap:20px;min-width:0;';

  const header = document.createElement('fx-page-header');
  header.setAttribute('eyebrow', 'Organization');
  header.setAttribute('title', 'Workspace Settings');
  header.setAttribute('description', 'Configure general preferences, billing metadata, and destructive controls.');
  header.setAttribute('bordered', '');

  const tabs = document.createElement('fx-tabs');
  tabs.setAttribute('variant', 'segmented');
  tabs.setAttribute('value', 'general');
  tabs.setAttribute(
    'items',
    JSON.stringify([
      { value: 'general', label: 'General' },
      { value: 'billing', label: 'Billing & Usage' },
      { value: 'danger', label: 'API & Danger Zone' },
    ]),
  );

  const generalPanel = document.createElement('fx-card');
  generalPanel.style.display = 'flex';
  const generalBody = document.createElement('div');
  generalBody.style.cssText = 'display:flex;flex-direction:column;gap:14px;width:100%;';

  const nameField = document.createElement('fx-form-field');
  nameField.setAttribute('label', 'Workspace Name');
  nameField.setAttribute('hint', 'Shown in audit logs and invoices.');
  const nameInput = document.createElement('fx-input');
  nameInput.setAttribute('value', 'Mason Engineering');
  nameField.append(nameInput);

  const regionSelect = document.createElement('fx-select') as FxSelect;
  regionSelect.setAttribute('label', 'Primary Region');
  regionSelect.setAttribute('value', 'eu-central');
  regionSelect.options = [
    { value: 'us-east', label: 'US East (Virginia)', description: 'us-east-1' },
    { value: 'eu-central', label: 'EU Central (Frankfurt)', description: 'eu-central-1' },
    { value: 'ap-northeast', label: 'Asia Pacific (Tokyo)', description: 'ap-northeast-1' },
  ];

  const mfaToggle = document.createElement('fx-toggle');
  mfaToggle.setAttribute('label', 'Require hardware passkeys for all members');
  mfaToggle.setAttribute('checked', '');

  generalBody.append(nameField, regionSelect, mfaToggle);
  generalPanel.append(generalBody);

  const billingList = document.createElement('fx-description-list');
  billingList.setAttribute('bordered', '');
  billingList.setAttribute('columns', '2');
  billingList.setAttribute(
    'items',
    JSON.stringify([
      { term: 'Plan', value: 'Enterprise', badge: 'Active', badgeVariant: 'success' },
      { term: 'API Key', value: 'msn_live_98a4f2c1e0b7', mono: true, copyable: true },
      { term: 'Monthly Seats', value: '24 / 30 seats' },
      { term: 'Renewal Date', value: 'Jan 1, 2027' },
    ]),
  );
  billingList.hidden = true;

  const dangerCard = document.createElement('fx-card');
  dangerCard.hidden = true;
  const dangerWrap = document.createElement('div');
  dangerWrap.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;width:100%;';
  const dangerText = document.createElement('div');
  const dangerTitle = document.createElement('strong');
  dangerTitle.textContent = 'Delete Workspace';
  const dangerDesc = document.createElement('p');
  dangerDesc.style.cssText = 'margin:4px 0 0;color:var(--fx-ink-muted);font-size:var(--fx-text-sm);';
  dangerDesc.textContent = 'Permanently remove all deployments, tokens, and audit trails.';
  dangerText.append(dangerTitle, dangerDesc);

  const deleteBtn = document.createElement('fx-button');
  deleteBtn.setAttribute('variant', 'danger');
  deleteBtn.textContent = 'Delete workspace';
  deleteBtn.addEventListener('click', async () => {
    const confirmed = await confirmDialog({
      heading: 'Delete workspace',
      message: 'This action cannot be undone. Type DELETE to confirm.',
      variant: 'danger',
      confirmText: 'DELETE',
      confirmLabel: 'Delete permanently',
    });
    if (confirmed) {
      toast.show({ title: 'Workspace scheduled for deletion', variant: 'danger' });
    }
  });
  dangerWrap.append(dangerText, deleteBtn);
  dangerCard.append(dangerWrap);

  tabs.addEventListener('fx-change', (ev) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value;
    generalPanel.hidden = val !== 'general';
    billingList.hidden = val !== 'billing';
    dangerCard.hidden = val !== 'danger';
  });

  main.append(header, tabs, generalPanel, billingList, dangerCard);
  shell.append(main);
  root.append(shell);
};

/* ================================================================== *
 * 4. Auth & Onboarding
 * ================================================================== */

const buildAuthOnboarding = (root: HTMLElement): void => {
  const layout = document.createElement('div');
  layout.style.cssText =
    'box-sizing:border-box;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:20px;padding:24px 18px;max-width:1120px;margin:0 auto;align-items:stretch;';

  const showcase = document.createElement('fx-shader-surface');
  showcase.setAttribute('variant', 'aurora-pulse');
  showcase.setAttribute('scrim', 'auto');
  showcase.setAttribute('radius', 'lg');
  showcase.style.minHeight = '320px';

  const showcaseInner = document.createElement('div');
  showcaseInner.style.cssText =
    'box-sizing:border-box;padding:28px;display:flex;flex-direction:column;justify-content:space-between;gap:24px;height:100%;';
  const brandBadge = document.createElement('fx-badge');
  brandBadge.setAttribute('variant', 'accent');
  brandBadge.textContent = 'Precision Darkroom';

  const headline = document.createElement('h2');
  headline.style.cssText = 'margin:0;font-size:var(--fx-text-2xl);letter-spacing:var(--fx-tracking-tight);';
  headline.textContent = 'Ship kinetic interfaces in minutes.';

  const stepper = document.createElement('fx-stepper');
  stepper.setAttribute('active', '1');
  stepper.setAttribute(
    'steps',
    JSON.stringify([
      { label: 'Create account', description: 'SSO or email' },
      { label: 'Verify device', description: '6-digit OTP' },
      { label: 'Deploy workspace', description: 'Ready in 10s' },
    ]),
  );
  showcaseInner.append(brandBadge, headline, stepper);
  showcase.append(showcaseInner);

  const authCard = document.createElement('fx-card');
  const cardBody = document.createElement('div');
  cardBody.style.cssText = 'display:flex;flex-direction:column;gap:14px;width:100%;';

  const authTabs = document.createElement('fx-tabs');
  authTabs.setAttribute('variant', 'segmented');
  authTabs.setAttribute('value', 'signin');
  authTabs.setAttribute(
    'items',
    JSON.stringify([
      { value: 'signin', label: 'Sign In' },
      { value: 'signup', label: 'Sign Up' },
      { value: 'otp', label: 'Verify OTP' },
    ]),
  );

  const socialRow = document.createElement('div');
  socialRow.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;';
  const ghBtn = document.createElement('fx-social-button');
  ghBtn.setAttribute('provider', 'github');
  ghBtn.textContent = 'GitHub';
  const gBtn = document.createElement('fx-social-button');
  gBtn.setAttribute('provider', 'google');
  gBtn.textContent = 'Google';
  socialRow.append(ghBtn, gBtn);

  const credsWrap = document.createElement('div');
  credsWrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
  const emailInput = document.createElement('fx-input');
  emailInput.setAttribute('label', 'Work Email');
  emailInput.setAttribute('type', 'email');
  emailInput.setAttribute('placeholder', 'ada@mason.dev');
  const pwInput = document.createElement('fx-password-input');
  pwInput.setAttribute('label', 'Password');
  pwInput.setAttribute('placeholder', 'Enter password');
  const submitBtn = document.createElement('fx-button');
  submitBtn.setAttribute('variant', 'primary');
  submitBtn.textContent = 'Continue';
  credsWrap.append(emailInput, pwInput, submitBtn);

  const otpWrap = document.createElement('div');
  otpWrap.hidden = true;
  otpWrap.style.cssText = 'display:flex;flex-direction:column;gap:12px;';
  const otpLabel = document.createElement('span');
  otpLabel.style.cssText = 'font-size:var(--fx-text-sm);color:var(--fx-ink-muted);';
  otpLabel.textContent = 'Enter the 6-digit verification code sent to ada@mason.dev';
  const otpInput = document.createElement('fx-otp-input');
  otpInput.setAttribute('length', '6');
  otpWrap.append(otpLabel, otpInput);

  authTabs.addEventListener('fx-change', (ev) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value;
    const isOtp = val === 'otp';
    credsWrap.hidden = isOtp;
    otpWrap.hidden = !isOtp;
    stepper.setAttribute('active', isOtp ? '1' : '0');
  });

  cardBody.append(authTabs, socialRow, credsWrap, otpWrap);
  authCard.append(cardBody);

  layout.append(showcase, authCard);
  root.append(layout);
};

/* ================================================================== *
 * 5. AI Agent Workspace
 * ================================================================== */

const buildAiWorkspace = (root: HTMLElement): void => {
  const shell = document.createElement('fx-app-shell');
  shell.setAttribute('mode', 'auto');
  shell.setAttribute('show-bottom-nav', 'never');
  shell.setAttribute('sidebar-width', '240px');
  shell.style.minHeight = '700px';

  const palette = document.createElement('fx-command-palette');
  palette.setAttribute('hotkey', 'k');
  palette.setAttribute(
    'items',
    JSON.stringify([
      { id: 'run', label: 'Re-run synthesis', group: 'Agent', icon: 'play' },
      { id: 'export', label: 'Export A2UI JSON', group: 'Artifact', icon: 'download' },
    ]),
  );

  const navbar = document.createElement('fx-navbar');
  navbar.setAttribute('slot', 'navbar');
  navbar.setAttribute('bordered', '');

  const brand = document.createElement('span');
  brand.slot = 'brand';
  brand.style.cssText = 'display:inline-flex;align-items:center;gap:8px;font-weight:600;';
  const bIcon = document.createElement('fx-icon');
  bIcon.setAttribute('name', 'lucide:sparkles');
  bIcon.setAttribute('size', 'md');
  brand.append(bIcon, 'Agent Studio');

  const navActions = document.createElement('div');
  navActions.slot = 'actions';
  navActions.style.cssText = 'display:inline-flex;align-items:center;gap:8px;';

  const modelPop = document.createElement('fx-popover');
  modelPop.setAttribute('heading', 'Model & Temperature');
  modelPop.setAttribute('placement', 'bottom-end');
  const modelTrigger = document.createElement('fx-button');
  modelTrigger.setAttribute('slot', 'trigger');
  modelTrigger.setAttribute('variant', 'secondary');
  modelTrigger.setAttribute('size', 'sm');
  modelTrigger.textContent = 'Model: Gemini Pro';
  const tempSlider = document.createElement('fx-slider');
  tempSlider.setAttribute('label', 'Temperature');
  tempSlider.setAttribute('min', '0');
  tempSlider.setAttribute('max', '1');
  tempSlider.setAttribute('step', '0.1');
  tempSlider.setAttribute('value', '0.3');
  modelPop.append(modelTrigger, tempSlider);

  const cmdBtn = document.createElement('fx-button');
  cmdBtn.setAttribute('variant', 'ghost');
  cmdBtn.setAttribute('size', 'sm');
  cmdBtn.textContent = '⌘K';
  cmdBtn.addEventListener('click', () => palette.setAttribute('open', ''));

  navActions.append(modelPop, cmdBtn);
  navbar.append(brand, navActions);

  // Left tree sidebar
  const sidebarWrap = document.createElement('div');
  sidebarWrap.setAttribute('slot', 'sidebar');
  sidebarWrap.style.cssText = 'box-sizing:border-box;padding:12px;width:100%;';
  const tree = document.createElement('fx-tree-view') as FxTreeView;
  tree.setAttribute('label', 'Workspace Files');
  tree.nodes = [
    {
      id: 'src',
      label: 'src',
      icon: 'folder',
      children: [
        { id: 'tokens', label: 'tokens/motion.ts', icon: 'file-code', badge: 'TS' },
        { id: 'catalog', label: 'weaver/catalogs.ts', icon: 'file-code', badge: 'A2UI' },
      ],
    },
    { id: 'readme', label: 'README.md', icon: 'file-text' },
  ];
  tree.expandedIds = ['src'];
  tree.selectedIds = ['catalog'];
  sidebarWrap.append(tree);

  // Split pane: chat thread + artifact stage
  const split = document.createElement('fx-split-pane');
  split.setAttribute('ratio', '50');
  split.style.cssText = 'width:100%;min-height:620px;';

  const chat = document.createElement('fx-chat-thread');
  chat.setAttribute('slot', 'start');
  chat.setAttribute('placeholder', 'Ask the agent to inspect or modify...');
  chat.setAttribute(
    'messages',
    JSON.stringify([
      { id: 'm1', role: 'user', text: 'Verify the v1.3.0 dashboard bundle closure.' },
      {
        id: 'm2',
        role: 'assistant',
        text: 'Confirmed: 28 curated components and 21 transitive dependencies, zero unrelated heavy tags.',
      },
    ]),
  );

  const stageWrap = document.createElement('div');
  stageWrap.setAttribute('slot', 'end');
  stageWrap.style.cssText =
    'box-sizing:border-box;padding:16px;display:flex;flex-direction:column;gap:14px;min-width:0;';

  const stateGroup = document.createElement('fx-button-group');
  stateGroup.setAttribute('selection', 'single');
  stateGroup.setAttribute('size', 'sm');
  stateGroup.setAttribute('value', 'updated');
  stateGroup.setAttribute(
    'items',
    JSON.stringify([
      { value: 'thinking', label: 'thinking' },
      { value: 'streaming', label: 'streaming' },
      { value: 'updated', label: 'updated' },
    ]),
  );

  const artifactCard = document.createElement('fx-card');
  artifactCard.setAttribute('agent-state', 'updated');
  const cardContent = document.createElement('div');
  cardContent.style.cssText = 'display:flex;flex-direction:column;gap:12px;width:100%;';

  const runMeta = document.createElement('fx-description-list');
  runMeta.setAttribute('layout', 'horizontal');
  runMeta.setAttribute(
    'items',
    JSON.stringify([
      { term: 'Catalog', value: 'masonDashboardCatalog', mono: true },
      { term: 'Status', value: 'Verified', badge: 'Pass', badgeVariant: 'success' },
      { term: 'Latency', value: '412ms', mono: true },
    ]),
  );

  const code = document.createElement('fx-code-block');
  code.setAttribute('language', 'ts');
  code.setAttribute('filename', 'dashboard-check.ts');
  code.setAttribute('line-numbers', '');
  code.setAttribute(
    'code',
    "import { confirmDialog } from 'mason-design-system/dashboard';\nawait confirmDialog({ heading: 'Deploy v1.3.0', variant: 'default' });",
  );

  stateGroup.addEventListener('fx-change', (ev) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value;
    if (val) artifactCard.setAttribute('agent-state', val);
  });

  cardContent.append(runMeta, code);
  artifactCard.append(cardContent);
  stageWrap.append(stateGroup, artifactCard);
  split.append(chat, stageWrap);

  shell.append(navbar, sidebarWrap, split);
  root.append(shell, palette);
};

/* ================================================================== *
 * Storybook Meta & Exports
 * ================================================================== */

const meta: Meta = {
  title: 'Templates/Page Templates',
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj;

export const SaasAppShell: Story = {
  name: 'SaaS App Shell',
  render: () =>
    wrapTemplate('SaaS App Shell', 'AppShell + Popover + DateRange + BulkBar + ConfirmDialog', buildSaasAppShell),
};

export const MobilePwa: Story = {
  name: 'Mobile PWA',
  render: () =>
    wrapTemplate('Mobile PWA', '390px AppShell + PullToRefresh + SwipeRow + Select Sheet + ActionSheet + Drawer', buildMobilePwa),
};

export const WorkspaceSettings: Story = {
  name: 'Workspace Settings',
  render: () =>
    wrapTemplate('Workspace Settings', 'Tabs + FormField + Select + DescriptionList + Danger ConfirmDialog', buildWorkspaceSettings),
};

export const AuthOnboarding: Story = {
  name: 'Auth & Onboarding',
  render: () =>
    wrapTemplate('Auth & Onboarding', 'ShaderSurface + Stepper + Tabs + SocialButton + Password + OTP', buildAuthOnboarding),
};

export const AiWorkspace: Story = {
  name: 'AI Agent Workspace',
  render: () =>
    wrapTemplate('AI Agent Workspace', 'AppShell + TreeView + SplitPane + ChatThread + A2UI Card + Popover', buildAiWorkspace),
};

// Keep FxConfirmDialog type referenced for strict TS check if needed
export type { FxConfirmDialog };
