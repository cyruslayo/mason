import {
  confirmDialog,
  toast,
  type FxBulkBar,
  type FxDrawer,
  type FxSelect,
  type FxTreeView,
} from 'mason';

export type TemplateSlug =
  | 'saas-app-shell'
  | 'mobile-pwa'
  | 'workspace-settings'
  | 'auth-onboarding'
  | 'ai-workspace';

export interface PageTemplateMeta {
  slug: TemplateSlug;
  title: string;
  category: string;
  summary: string;
  tags: readonly string[];
  subpath: string;
  storybookId: string;
  htmlSnippet: string;
  esmSnippet: string;
  mount: (stage: HTMLElement) => void;
}

export const PAGE_TEMPLATES: readonly PageTemplateMeta[] = [
  {
    slug: 'saas-app-shell',
    title: 'SaaS App Shell',
    category: 'Dashboard & Ops',
    summary:
      'Full adaptive dashboard shell with Popover notifications, ⌘K Command Palette, Date Range Picker, 4 KPI Stat Cards, Area Chart, and selectable Data Table wired to Bulk Bar + Confirm Dialog.',
    tags: [
      'fx-app-shell',
      'fx-navbar',
      'fx-popover',
      'fx-sidebar',
      'fx-bottom-nav',
      'fx-date-picker',
      'fx-stat-card',
      'fx-chart',
      'fx-data-table',
      'fx-bulk-bar',
      'fx-confirm-dialog',
    ],
    subpath: 'mason-design-system/dashboard',
    storybookId: 'templates-page-templates--saas-app-shell',
    htmlSnippet: `<fx-app-shell mode="auto" show-bottom-nav="mobile">
  <fx-navbar slot="navbar" bordered>
    <span slot="brand">Acme Cloud</span>
    <fx-popover slot="actions" heading="Notifications" arrow>
      <fx-icon-button slot="trigger" label="Notifications"></fx-icon-button>
      <fx-list variant="plain"></fx-list>
    </fx-popover>
  </fx-navbar>
  <fx-sidebar slot="sidebar"></fx-sidebar>
  <main>
    <fx-page-header title="Production Overview">
      <fx-date-picker slot="actions" mode="range" presets></fx-date-picker>
    </fx-page-header>
    <fx-data-table selectable></fx-data-table>
    <fx-bulk-bar position="inline" count="1"></fx-bulk-bar>
  </main>
  <fx-bottom-nav slot="bottom-nav"></fx-bottom-nav>
</fx-app-shell>`,
    esmSnippet: `import 'mason-design-system/tokens.css';
import { confirmDialog, toast } from 'mason-design-system/dashboard';

const table = document.querySelector('fx-data-table');
const bulkBar = document.querySelector('fx-bulk-bar');

table?.addEventListener('fx-selection-change', (ev) => {
  bulkBar.count = ev.detail.selectedIds.length;
});

bulkBar?.addEventListener('fx-action', async (ev) => {
  if (ev.detail.actionId === 'drain') {
    const ok = await confirmDialog({
      heading: 'Drain selected services?',
      variant: 'danger',
      confirmLabel: 'Drain nodes',
    });
    if (ok) toast.show({ title: 'Drain initiated', variant: 'info' });
  }
});`,
    mount(stage) {
      const wrap = document.createElement('div');
      wrap.className = 'template-stage';

      const shell = document.createElement('fx-app-shell');
      shell.setAttribute('mode', 'auto');
      shell.setAttribute('show-bottom-nav', 'mobile');
      shell.setAttribute('sidebar-width', '200px');
      shell.style.width = '100%';

      const navbar = document.createElement('fx-navbar');
      navbar.setAttribute('slot', 'navbar');
      navbar.setAttribute('bordered', '');
      const brand = document.createElement('span');
      brand.slot = 'brand';
      brand.style.fontWeight = '600';
      brand.textContent = 'Acme Cloud';

      const navActions = document.createElement('div');
      navActions.slot = 'actions';
      navActions.style.cssText = 'display:inline-flex;align-items:center;gap:8px;';
      const pop = document.createElement('fx-popover');
      pop.setAttribute('heading', 'Notifications');
      pop.setAttribute('placement', 'bottom-end');
      pop.setAttribute('arrow', '');
      const bell = document.createElement('fx-icon-button');
      bell.setAttribute('slot', 'trigger');
      bell.setAttribute('variant', 'secondary');
      bell.setAttribute('size', 'sm');
      bell.setAttribute('label', 'Notifications');
      const bellIcon = document.createElement('fx-icon');
      bellIcon.setAttribute('name', 'lucide:bell');
      bellIcon.setAttribute('size', 'sm');
      bell.append(bellIcon);
      const nList = document.createElement('fx-list');
      nList.setAttribute('variant', 'plain');
      const li = document.createElement('fx-list-item');
      li.setAttribute('heading', 'Cluster scaled');
      li.setAttribute('description', 'eu-central-1 · 2m ago');
      li.setAttribute('icon', 'check');
      nList.append(li);
      pop.append(bell, nList);
      navActions.append(pop);
      navbar.append(brand, navActions);

      const sidebar = document.createElement('fx-sidebar');
      sidebar.setAttribute('slot', 'sidebar');
      sidebar.setAttribute('active', 'overview');
      sidebar.setAttribute(
        'items',
        JSON.stringify([
          { id: 'overview', label: 'Overview', icon: 'home' },
          { id: 'deploys', label: 'Deployments', icon: 'rocket', badge: '4' },
          { id: 'usage', label: 'Usage', icon: 'activity' },
        ]),
      );

      const bottomNav = document.createElement('fx-bottom-nav');
      bottomNav.setAttribute('slot', 'bottom-nav');
      bottomNav.setAttribute('active', 'overview');
      bottomNav.setAttribute(
        'items',
        JSON.stringify([
          { id: 'overview', label: 'Home', icon: 'home' },
          { id: 'deploys', label: 'Deploys', icon: 'rocket', badge: '4' },
          { id: 'usage', label: 'Usage', icon: 'activity' },
        ]),
      );

      const main = document.createElement('div');
      main.style.cssText =
        'box-sizing:border-box;display:flex;flex-direction:column;gap:14px;padding:14px;min-width:0;max-width:100%;';

      const header = document.createElement('fx-page-header');
      header.setAttribute('eyebrow', 'Operations');
      header.setAttribute('title', 'Production Overview');
      header.setAttribute('bordered', '');
      const picker = document.createElement('fx-date-picker');
      picker.setAttribute('slot', 'actions');
      picker.setAttribute('mode', 'range');
      picker.setAttribute('presets', '');
      picker.setAttribute('start', '2026-12-01');
      picker.setAttribute('end', '2026-12-07');
      header.append(picker);

      const kpis = document.createElement('div');
      kpis.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:10px;min-width:0;';
      for (const [l, v, d] of [
        ['MRR', '$142.8k', '+14.2%'],
        ['Clusters', '28', '+3'],
        ['P95', '38ms', '-6ms'],
        ['Errors', '0.02%', '-0.01%'],
      ]) {
        const sc = document.createElement('fx-stat-card');
        sc.setAttribute('label', l);
        sc.setAttribute('value', v);
        sc.setAttribute('delta', d);
        sc.setAttribute('trend', 'up');
        kpis.append(sc);
      }

      const chart = document.createElement('fx-chart');
      chart.setAttribute('type', 'area');
      chart.setAttribute('height', '160');
      chart.setAttribute('show-grid', '');
      chart.setAttribute(
        'series',
        JSON.stringify([
          {
            name: 'Traffic',
            data: [
              { label: 'Mon', value: 120 },
              { label: 'Tue', value: 148 },
              { label: 'Wed', value: 142 },
              { label: 'Thu', value: 184 },
              { label: 'Fri', value: 210 },
            ],
          },
        ]),
      );

      const table = document.createElement('fx-data-table');
      table.setAttribute('selectable', '');
      table.setAttribute(
        'columns',
        JSON.stringify([
          { key: 'service', label: 'Service', sortable: true },
          { key: 'region', label: 'Region' },
          { key: 'status', label: 'Status' },
        ]),
      );
      table.setAttribute(
        'rows',
        JSON.stringify([
          { id: 'dep-1', service: 'api-gateway', region: 'us-east-1', status: 'Healthy' },
          { id: 'dep-2', service: 'auth-worker', region: 'eu-central-1', status: 'Healthy' },
        ]),
      );
      table.setAttribute('selected-ids', JSON.stringify(['dep-1']));

      const bar = document.createElement('fx-bulk-bar') as FxBulkBar;
      bar.position = 'inline';
      bar.count = 1;
      bar.actions = [
        { id: 'restart', label: 'Restart', icon: 'refresh-cw', variant: 'accent' },
        { id: 'drain', label: 'Drain', icon: 'trash', variant: 'danger' },
      ];

      table.addEventListener('fx-selection-change', (ev) => {
        const ids = (ev as CustomEvent<{ selectedIds: string[] }>).detail?.selectedIds ?? [];
        bar.count = ids.length;
      });
      bar.addEventListener('fx-clear', () => {
        table.setAttribute('selected-ids', '[]');
        bar.count = 0;
      });
      bar.addEventListener('fx-action', async (ev) => {
        const id = (ev as CustomEvent<{ actionId?: string }>).detail?.actionId;
        if (id === 'drain') {
          const ok = await confirmDialog({
            heading: 'Drain selected services?',
            variant: 'danger',
            confirmLabel: 'Drain',
          });
          if (ok) toast.show({ title: 'Drain initiated', variant: 'info' });
        } else {
          toast.show({ title: 'Restart queued', variant: 'success' });
        }
      });

      main.append(header, kpis, chart, table, bar);
      shell.append(navbar, sidebar, bottomNav, main);
      wrap.append(shell);
      stage.append(wrap);
    },
  },
  {
    slug: 'mobile-pwa',
    title: 'Mobile PWA',
    category: 'Mobile & Touch',
    summary:
      '390px mobile-first app shell combining Pull-to-Refresh, Carousel, Swipe Row inbox actions, Select bottom sheet, Bottom Nav, FAB, Action Sheet, and multi-detent Drawer.',
    tags: [
      'fx-app-shell',
      'fx-navbar',
      'fx-pull-to-refresh',
      'fx-carousel',
      'fx-swipe-row',
      'fx-select',
      'fx-bottom-nav',
      'fx-fab',
      'fx-action-sheet',
      'fx-drawer',
    ],
    subpath: 'mason-design-system/mobile',
    storybookId: 'templates-page-templates--mobile-pwa',
    htmlSnippet: `<fx-app-shell mode="mobile" show-bottom-nav="always">
  <fx-navbar slot="navbar" back-button page-title="Inbox" safe-area></fx-navbar>
  <fx-pull-to-refresh>
    <fx-carousel show-dots snap="mandatory"></fx-carousel>
    <fx-select label="Mailbox" mobile-sheet="always"></fx-select>
    <fx-list variant="inset">
      <fx-swipe-row><fx-list-item heading="Design Review" chevron></fx-list-item></fx-swipe-row>
    </fx-list>
  </fx-pull-to-refresh>
  <fx-bottom-nav slot="bottom-nav"></fx-bottom-nav>
</fx-app-shell>`,
    esmSnippet: `import 'mason-design-system/tokens.css';
import 'mason-design-system/mobile';
import 'mason-design-system/dashboard';

const ptr = document.querySelector('fx-pull-to-refresh');
ptr?.addEventListener('fx-refresh', () => {
  setTimeout(() => ptr.complete(), 600);
});`,
    mount(stage) {
      const wrap = document.createElement('div');
      wrap.className = 'template-stage';
      wrap.style.cssText = 'display:flex;justify-content:center;width:100%;';

      const phone = document.createElement('div');
      phone.style.cssText =
        'box-sizing:border-box;position:relative;width:min(390px,100%);min-height:560px;border:1px solid var(--fx-border-strong);border-radius:var(--fx-radius-lg);overflow:hidden;background:var(--fx-surface);';

      const shell = document.createElement('fx-app-shell');
      shell.setAttribute('mode', 'mobile');
      shell.setAttribute('show-bottom-nav', 'always');
      shell.style.minHeight = '560px';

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
      const dBody = document.createElement('p');
      dBody.style.cssText = 'margin:0;color:var(--fx-ink-muted);font-size:var(--fx-text-sm);';
      dBody.textContent = 'Swipe up to expand to 80% detent or down to dismiss.';
      drawer.append(dBody);

      const sheet = document.createElement('fx-action-sheet');
      sheet.setAttribute('heading', 'Message Actions');
      sheet.setAttribute(
        'actions',
        JSON.stringify([
          { id: 'reply', label: 'Reply', icon: 'mail' },
          { id: 'delete', label: 'Delete thread', icon: 'trash', destructive: true },
        ]),
      );

      const ptr = document.createElement('fx-pull-to-refresh');
      ptr.style.padding = '12px';
      ptr.addEventListener('fx-refresh', () => setTimeout(() => ptr.complete(), 600));

      const carousel = document.createElement('fx-carousel');
      carousel.setAttribute('show-dots', '');
      carousel.style.marginBottom = '10px';
      for (const [k, v] of [
        ['Unread', '12 threads'],
        ['Mentions', '4 direct'],
      ]) {
        const c = document.createElement('fx-card');
        c.style.minWidth = '180px';
        const t = document.createElement('strong');
        t.textContent = k;
        const d = document.createElement('p');
        d.style.cssText = 'margin:4px 0 0;color:var(--fx-ink-muted);font-size:var(--fx-text-xs);';
        d.textContent = v;
        c.append(t, d);
        carousel.append(c);
      }

      const sel = document.createElement('fx-select') as FxSelect;
      sel.setAttribute('label', 'Mailbox');
      sel.setAttribute('mobile-sheet', 'always');
      sel.setAttribute('value', 'all');
      sel.style.marginBottom = '10px';
      sel.options = [
        { value: 'all', label: 'All Inboxes', icon: 'inbox' },
        { value: 'priority', label: 'Priority', icon: 'sparkles' },
      ];

      const list = document.createElement('fx-list');
      list.setAttribute('variant', 'inset');
      const sr = document.createElement('fx-swipe-row');
      sr.setAttribute('trailing', JSON.stringify([{ id: 'archive', label: 'Archive', icon: 'folder', variant: 'accent' }]));
      const li = document.createElement('fx-list-item');
      li.setAttribute('heading', 'Design System v1.3.0');
      li.setAttribute('description', 'Tap row to open detent drawer');
      li.setAttribute('icon', 'mail');
      li.setAttribute('chevron', '');
      li.setAttribute('interactive', '');
      li.addEventListener('click', () => drawer.setAttribute('open', ''));
      sr.append(li);
      list.append(sr);

      const fab = document.createElement('fx-fab');
      fab.setAttribute('icon', 'plus');
      fab.setAttribute('label', 'Actions');
      fab.style.cssText = 'position:absolute;right:14px;bottom:74px;z-index:20;';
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

      ptr.append(carousel, sel, list);
      shell.append(navbar, ptr, bottomNav);
      phone.append(shell, fab, sheet, drawer);
      wrap.append(phone);
      stage.append(wrap);
    },
  },
  {
    slug: 'workspace-settings',
    title: 'Workspace Settings',
    category: 'Forms & Admin',
    summary:
      'Tabbed workspace settings with FormField + Select + Toggle, Description List with copyable API keys, and a Danger Zone triggering type-to-confirm deletion.',
    tags: [
      'fx-app-shell',
      'fx-page-header',
      'fx-tabs',
      'fx-form-field',
      'fx-input',
      'fx-select',
      'fx-toggle',
      'fx-description-list',
      'fx-confirm-dialog',
    ],
    subpath: 'mason-design-system/dashboard',
    storybookId: 'templates-page-templates--workspace-settings',
    htmlSnippet: `<fx-page-header title="Workspace Settings" bordered></fx-page-header>
<fx-tabs variant="segmented" value="general"></fx-tabs>
<fx-form-field label="Workspace Name">
  <fx-input value="Mason Engineering"></fx-input>
</fx-form-field>
<fx-select label="Primary Region"></fx-select>
<fx-description-list bordered columns="2"></fx-description-list>`,
    esmSnippet: `import 'mason-design-system/tokens.css';
import { confirmDialog, toast } from 'mason-design-system/dashboard';

const ok = await confirmDialog({
  heading: 'Delete workspace',
  variant: 'danger',
  confirmText: 'DELETE',
  confirmLabel: 'Delete permanently',
});
if (ok) toast.show({ title: 'Workspace deleted', variant: 'danger' });`,
    mount(stage) {
      const wrap = document.createElement('div');
      wrap.className = 'template-stage';
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:14px;width:100%;max-width:760px;min-width:0;';

      const header = document.createElement('fx-page-header');
      header.setAttribute('eyebrow', 'Organization');
      header.setAttribute('title', 'Workspace Settings');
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

      const generalCard = document.createElement('fx-card');
      const gBody = document.createElement('div');
      gBody.style.cssText = 'display:flex;flex-direction:column;gap:12px;width:100%;';
      const ff = document.createElement('fx-form-field');
      ff.setAttribute('label', 'Workspace Name');
      const inp = document.createElement('fx-input');
      inp.setAttribute('value', 'Mason Engineering');
      ff.append(inp);

      const sel = document.createElement('fx-select') as FxSelect;
      sel.setAttribute('label', 'Primary Region');
      sel.setAttribute('value', 'eu-central');
      sel.options = [
        { value: 'us-east', label: 'US East', description: 'us-east-1' },
        { value: 'eu-central', label: 'EU Central', description: 'eu-central-1' },
      ];

      const tog = document.createElement('fx-toggle');
      tog.setAttribute('label', 'Require hardware passkeys');
      tog.setAttribute('checked', '');
      gBody.append(ff, sel, tog);
      generalCard.append(gBody);

      const dl = document.createElement('fx-description-list');
      dl.setAttribute('bordered', '');
      dl.setAttribute('columns', '2');
      dl.setAttribute(
        'items',
        JSON.stringify([
          { term: 'Plan', value: 'Enterprise', badge: 'Active', badgeVariant: 'success' },
          { term: 'API Key', value: 'msn_live_98a4f2c1e0b7', mono: true, copyable: true },
        ]),
      );
      dl.hidden = true;

      const dangerCard = document.createElement('fx-card');
      dangerCard.hidden = true;
      const dRow = document.createElement('div');
      dRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;width:100%;';
      const dLabel = document.createElement('strong');
      dLabel.textContent = 'Delete Workspace';
      const dBtn = document.createElement('fx-button');
      dBtn.setAttribute('variant', 'danger');
      dBtn.textContent = 'Delete workspace';
      dBtn.addEventListener('click', async () => {
        const ok = await confirmDialog({
          heading: 'Delete workspace',
          message: 'Type DELETE to confirm permanent removal.',
          variant: 'danger',
          confirmText: 'DELETE',
          confirmLabel: 'Delete permanently',
        });
        if (ok) toast.show({ title: 'Workspace scheduled for deletion', variant: 'danger' });
      });
      dRow.append(dLabel, dBtn);
      dangerCard.append(dRow);

      tabs.addEventListener('fx-change', (ev) => {
        const val = (ev as CustomEvent<{ value?: string }>).detail?.value;
        generalCard.hidden = val !== 'general';
        dl.hidden = val !== 'billing';
        dangerCard.hidden = val !== 'danger';
      });

      wrap.append(header, tabs, generalCard, dl, dangerCard);
      stage.append(wrap);
    },
  },
  {
    slug: 'auth-onboarding',
    title: 'Auth & Onboarding',
    category: 'Identity & Flow',
    summary:
      'Responsive Precision Darkroom split layout pairing an Aurora Pulse Shader Surface & Stepper with an interactive Sign In / Sign Up / Verify OTP card.',
    tags: [
      'fx-shader-surface',
      'fx-card',
      'fx-tabs',
      'fx-social-button',
      'fx-input',
      'fx-password-input',
      'fx-otp-input',
      'fx-stepper',
    ],
    subpath: 'mason-design-system',
    storybookId: 'templates-page-templates--auth-onboarding',
    htmlSnippet: `<fx-shader-surface variant="aurora-pulse" scrim="auto" radius="lg">
  <fx-stepper active="1"></fx-stepper>
</fx-shader-surface>
<fx-card>
  <fx-tabs variant="segmented" value="signin"></fx-tabs>
  <fx-social-button provider="github">GitHub</fx-social-button>
  <fx-input label="Work Email" type="email"></fx-input>
  <fx-password-input label="Password"></fx-password-input>
  <fx-otp-input length="6"></fx-otp-input>
</fx-card>`,
    esmSnippet: `import 'mason-design-system/tokens.css';
import 'mason-design-system';`,
    mount(stage) {
      const grid = document.createElement('div');
      grid.className = 'template-stage';
      grid.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:16px;width:100%;min-width:0;';

      const shader = document.createElement('fx-shader-surface');
      shader.setAttribute('variant', 'aurora-pulse');
      shader.setAttribute('scrim', 'auto');
      shader.setAttribute('radius', 'lg');
      shader.style.minHeight = '240px';
      const sInner = document.createElement('div');
      sInner.style.cssText = 'padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:16px;';
      const h = document.createElement('h3');
      h.style.margin = '0';
      h.textContent = 'Ship kinetic interfaces in minutes.';
      const stepper = document.createElement('fx-stepper');
      stepper.setAttribute('active', '1');
      stepper.setAttribute(
        'steps',
        JSON.stringify([
          { label: 'Create account', description: 'SSO or email' },
          { label: 'Verify OTP', description: '6-digit code' },
        ]),
      );
      sInner.append(h, stepper);
      shader.append(sInner);

      const card = document.createElement('fx-card');
      const body = document.createElement('div');
      body.style.cssText = 'display:flex;flex-direction:column;gap:12px;width:100%;';
      const tabs = document.createElement('fx-tabs');
      tabs.setAttribute('variant', 'segmented');
      tabs.setAttribute('value', 'signin');
      tabs.setAttribute(
        'items',
        JSON.stringify([
          { value: 'signin', label: 'Sign In' },
          { value: 'otp', label: 'Verify OTP' },
        ]),
      );

      const gh = document.createElement('fx-social-button');
      gh.setAttribute('provider', 'github');
      gh.textContent = 'Continue with GitHub';

      const creds = document.createElement('div');
      creds.style.cssText = 'display:flex;flex-direction:column;gap:10px;';
      const email = document.createElement('fx-input');
      email.setAttribute('label', 'Work Email');
      email.setAttribute('placeholder', 'ada@mason.dev');
      const pw = document.createElement('fx-password-input');
      pw.setAttribute('label', 'Password');
      creds.append(email, pw);

      const otpWrap = document.createElement('div');
      otpWrap.hidden = true;
      const otp = document.createElement('fx-otp-input');
      otp.setAttribute('length', '6');
      otpWrap.append(otp);

      tabs.addEventListener('fx-change', (ev) => {
        const isOtp = (ev as CustomEvent<{ value?: string }>).detail?.value === 'otp';
        creds.hidden = isOtp;
        otpWrap.hidden = !isOtp;
      });

      body.append(tabs, gh, creds, otpWrap);
      card.append(body);
      grid.append(shader, card);
      stage.append(grid);
    },
  },
  {
    slug: 'ai-workspace',
    title: 'AI Agent Workspace',
    category: 'AI & A2UI',
    summary:
      'Agentic IDE combining a Tree View file explorer, Split Pane with Chat Thread and live A2UI agent-state artifact stage, Description List metadata, Code Block, and Popover model picker.',
    tags: [
      'fx-app-shell',
      'fx-tree-view',
      'fx-split-pane',
      'fx-chat-thread',
      'fx-card',
      'fx-description-list',
      'fx-code-block',
      'fx-popover',
      'fx-command-palette',
    ],
    subpath: 'mason-design-system/dashboard',
    storybookId: 'templates-page-templates--ai-workspace',
    htmlSnippet: `<fx-app-shell mode="auto" show-bottom-nav="never">
  <fx-tree-view slot="sidebar" label="Workspace Files"></fx-tree-view>
  <fx-split-pane ratio="50">
    <fx-chat-thread slot="start"></fx-chat-thread>
    <fx-card slot="end" agent-state="updated">
      <fx-description-list layout="horizontal"></fx-description-list>
      <fx-code-block language="ts"></fx-code-block>
    </fx-card>
  </fx-split-pane>
</fx-app-shell>`,
    esmSnippet: `import 'mason-design-system/tokens.css';
import 'mason-design-system/dashboard';
import { FxChatThread, FxSplitPane } from 'mason-design-system/organisms';`,
    mount(stage) {
      const wrap = document.createElement('div');
      wrap.className = 'template-stage';

      const shell = document.createElement('fx-app-shell');
      shell.setAttribute('mode', 'auto');
      shell.setAttribute('show-bottom-nav', 'never');
      shell.setAttribute('sidebar-width', '210px');
      shell.style.width = '100%';

      const navbar = document.createElement('fx-navbar');
      navbar.setAttribute('slot', 'navbar');
      navbar.setAttribute('bordered', '');
      const brand = document.createElement('span');
      brand.slot = 'brand';
      brand.style.fontWeight = '600';
      brand.textContent = 'Agent Studio';

      const pop = document.createElement('fx-popover');
      pop.setAttribute('slot', 'actions');
      pop.setAttribute('heading', 'Model Picker');
      pop.setAttribute('placement', 'bottom-end');
      const trig = document.createElement('fx-button');
      trig.setAttribute('slot', 'trigger');
      trig.setAttribute('variant', 'secondary');
      trig.setAttribute('size', 'sm');
      trig.textContent = 'Gemini Pro';
      const slider = document.createElement('fx-slider');
      slider.setAttribute('label', 'Temperature');
      slider.setAttribute('min', '0');
      slider.setAttribute('max', '1');
      slider.setAttribute('step', '0.1');
      slider.setAttribute('value', '0.3');
      pop.append(trig, slider);
      navbar.append(brand, pop);

      const treeWrap = document.createElement('div');
      treeWrap.setAttribute('slot', 'sidebar');
      treeWrap.style.cssText = 'box-sizing:border-box;padding:10px;width:100%;';
      const tree = document.createElement('fx-tree-view') as FxTreeView;
      tree.setAttribute('label', 'Files');
      tree.nodes = [
        {
          id: 'src',
          label: 'src',
          icon: 'folder',
          children: [
            { id: 'motion', label: 'motion.ts', icon: 'file-code', badge: 'TS' },
            { id: 'catalogs', label: 'catalogs.ts', icon: 'file-code', badge: 'A2UI' },
          ],
        },
      ];
      tree.expandedIds = ['src'];
      tree.selectedIds = ['catalogs'];
      treeWrap.append(tree);

      const split = document.createElement('fx-split-pane');
      split.setAttribute('ratio', '50');
      split.style.cssText = 'width:100%;min-height:420px;';

      const chat = document.createElement('fx-chat-thread');
      chat.setAttribute('slot', 'start');
      chat.setAttribute(
        'messages',
        JSON.stringify([
          { id: '1', role: 'user', text: 'Verify dashboard bundle closure.' },
          { id: '2', role: 'assistant', text: '28 curated + 21 transitive deps verified.' },
        ]),
      );

      const endPane = document.createElement('div');
      endPane.setAttribute('slot', 'end');
      endPane.style.cssText = 'box-sizing:border-box;padding:12px;display:flex;flex-direction:column;gap:10px;min-width:0;';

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

      const card = document.createElement('fx-card');
      card.setAttribute('agent-state', 'updated');
      const cardInner = document.createElement('div');
      cardInner.style.cssText = 'display:flex;flex-direction:column;gap:10px;width:100%;';
      const dl = document.createElement('fx-description-list');
      dl.setAttribute('layout', 'horizontal');
      dl.setAttribute(
        'items',
        JSON.stringify([
          { term: 'Catalog', value: 'masonDashboardCatalog', mono: true },
          { term: 'Status', value: 'Verified', badge: 'Pass', badgeVariant: 'success' },
        ]),
      );
      const code = document.createElement('fx-code-block');
      code.setAttribute('language', 'ts');
      code.setAttribute('code', "await confirmDialog({ heading: 'Deploy v1.3.0' });");
      cardInner.append(dl, code);
      card.append(cardInner);

      stateGroup.addEventListener('fx-change', (ev) => {
        const val = (ev as CustomEvent<{ value?: string }>).detail?.value;
        if (val) card.setAttribute('agent-state', val);
      });

      endPane.append(stateGroup, card);
      split.append(chat, endPane);
      shell.append(navbar, treeWrap, split);
      wrap.append(shell);
      stage.append(wrap);
    },
  },
];

export const TEMPLATE_BY_SLUG: ReadonlyMap<string, PageTemplateMeta> = new Map(
  PAGE_TEMPLATES.map((t) => [t.slug, t]),
);
