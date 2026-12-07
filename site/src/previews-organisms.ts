import type { FxTreeView } from 'mason';
import type { ComponentSpec } from './catalog-types';
import { DEMO_AVATAR_A, DEMO_AVATAR_B } from './demo-assets';

export const ORGANISM_SPECS: ComponentSpec[] = [
  {
    tag: 'fx-activity-feed',
    title: 'ActivityFeed',
    tier: 'Organisms',
    category: 'Telemetry & Streams',
    summary: 'Chronological timeline of events with status icons, timestamps, and connectors.',
    subpath: 'mason/organisms',
    storybookId: 'organisms-activityfeed--default',
    htmlSnippet: '<fx-activity-feed show-connectors></fx-activity-feed>',
    mount(stage) {
      const feed = document.createElement('fx-activity-feed');
      feed.setAttribute('show-connectors', '');
      feed.setAttribute(
        'items',
        JSON.stringify([
          { id: '1', title: 'Pages bundle assembled', actor: 'build-pages.mjs', time: '2m ago', icon: 'lucide:package', status: 'success' },
          { id: '2', title: 'Lucide resolver updated', actor: 'src/icons/lucide.ts', time: '8m ago', icon: 'lucide:sparkles', status: 'accent' },
          { id: '3', title: 'Subpath exports published', actor: 'v1.1.0', time: '1h ago', icon: 'lucide:check-circle', status: 'neutral' },
        ]),
      );
      feed.style.width = '100%';
      feed.style.maxWidth = '480px';
      stage.append(feed);
    },
  },
  {
    tag: 'fx-activity-gauge',
    title: 'Activity Gauge',
    tier: 'Organisms',
    category: 'Data Visualization',
    summary: 'Concentric SVG ring gauge with spring sweep and center KPI readout.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-activity-gauge--default',
    htmlSnippet: '<fx-activity-gauge center-label="Coverage" center-value="96" center-suffix="%" show-legend></fx-activity-gauge>',
    mount(stage) {
      const gauge = document.createElement('fx-activity-gauge');
      gauge.setAttribute('center-label', 'Coverage');
      gauge.setAttribute('center-value', '96');
      gauge.setAttribute('center-suffix', '%');
      gauge.setAttribute('show-legend', '');
      gauge.setAttribute(
        'rings',
        JSON.stringify([
          { id: 'atoms', label: 'Atoms', value: 37, max: 37 },
          { id: 'molecules', label: 'Molecules', value: 37, max: 37 },
          { id: 'organisms', label: 'Organisms', value: 17, max: 17 },
          { id: 'sections', label: 'Sections', value: 17, max: 17 },
        ]),
      );
      stage.append(gauge);
    },
  },
  {
    tag: 'fx-bento-grid',
    title: 'Bento Grid',
    tier: 'Organisms',
    category: 'Layout',
    summary: 'Asymmetric CSS grid with optional pointer spotlight tracking across tiles.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-bento-grid--default',
    htmlSnippet: '<fx-bento-grid columns="3" spotlight><fx-bento-tile title="Atoms"></fx-bento-tile></fx-bento-grid>',
    mount(stage) {
      const grid = document.createElement('fx-bento-grid');
      grid.setAttribute('columns', '3');
      grid.setAttribute('spotlight', '');
      grid.style.width = '100%';

      const t1 = document.createElement('fx-bento-tile');
      t1.setAttribute('col-span', '2');
      t1.setAttribute('eyebrow', 'Tier 1');
      t1.setAttribute('title', '37 Atoms');
      t1.setAttribute('description', 'Buttons, inputs, badges, and shader surfaces.');
      t1.setAttribute('interactive', '');

      const t2 = document.createElement('fx-bento-tile');
      t2.setAttribute('eyebrow', 'Tier 2');
      t2.setAttribute('title', '37 Molecules');
      t2.setAttribute('description', 'Pickers, dialogs, tabs, and code blocks.');
      t2.setAttribute('interactive', '');

      grid.append(t1, t2);
      stage.append(grid);
    },
  },
  {
    tag: 'fx-bento-tile',
    title: 'Bento Tile',
    tier: 'Organisms',
    category: 'Layout',
    summary: 'Individual spotlight-reactive card tile for `<fx-bento-grid>`.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-bento-grid--default',
    htmlSnippet: '<fx-bento-tile eyebrow="A2UI" title="Agent State" description="Live semantic status." interactive></fx-bento-tile>',
    mount(stage) {
      const tile = document.createElement('fx-bento-tile');
      tile.setAttribute('eyebrow', 'Subpath');
      tile.setAttribute('title', 'mason/dashboard');
      tile.setAttribute('description', '22 curated SaaS components at 110 kB gzipped.');
      tile.setAttribute('interactive', '');
      tile.style.width = 'min(320px, 100%)';
      stage.append(tile);
    },
  },
  {
    tag: 'fx-chart',
    title: 'Chart',
    tier: 'Organisms',
    category: 'Data Visualization',
    summary: 'Interactive SVG area, line, bar, and donut chart with spring crosshair and A2UI `agent-state`.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-chart--area',
    hasAgentState: true,
    htmlSnippet: '<fx-chart type="area" title="Requests / min" show-grid interactive></fx-chart>',
    mount(stage) {
      const chart = document.createElement('fx-chart');
      chart.setAttribute('type', 'area');
      chart.setAttribute('title', 'Explorer Throughput');
      chart.setAttribute('height', '220');
      chart.setAttribute('show-grid', '');
      chart.setAttribute('show-legend', '');
      chart.setAttribute('interactive', '');
      chart.setAttribute('value-suffix', 'k');
      chart.setAttribute(
        'series',
        JSON.stringify([
          {
            name: 'Subpath Hits',
            data: [
              { label: 'Mon', value: 42 },
              { label: 'Tue', value: 58 },
              { label: 'Wed', value: 74 },
              { label: 'Thu', value: 69 },
              { label: 'Fri', value: 94 },
              { label: 'Sat', value: 108 },
            ],
          },
        ]),
      );
      chart.style.width = '100%';
      stage.append(chart);
    },
  },
  {
    tag: 'fx-chat-thread',
    title: 'ChatThread',
    tier: 'Organisms',
    category: 'Agentic & AI',
    summary: 'Conversational message stream with composer, streaming indicator, and bubble roles.',
    subpath: 'mason/organisms',
    storybookId: 'organisms-chatthread--default',
    htmlSnippet: '<fx-chat-thread show-composer placeholder="Ask Mason..."></fx-chat-thread>',
    mount(stage) {
      const thread = document.createElement('fx-chat-thread');
      thread.setAttribute('show-composer', '');
      thread.setAttribute('placeholder', 'Ask about any <fx-*> token...');
      thread.setAttribute(
        'messages',
        JSON.stringify([
          { id: '1', role: 'user', author: 'Cyrus', avatar: DEMO_AVATAR_A, content: 'How does Lucide resolve under /mason/?', timestamp: '11:54' },
          { id: '2', role: 'assistant', author: 'Mason AI', avatar: DEMO_AVATAR_B, content: 'Via document.baseURI so ./icons/lucide/ works on any subpath.', timestamp: '11:54' },
        ]),
      );
      thread.style.width = '100%';
      thread.style.maxWidth = '560px';
      stage.append(thread);
    },
  },
  {
    tag: 'fx-command-palette',
    title: 'Command Palette',
    tier: 'Organisms',
    category: 'Navigation',
    summary: 'Fuzzy-ranked `⌘K` launcher with keyboard navigation and grouped commands.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-command-palette--default',
    htmlSnippet: '<fx-command-palette hotkey="k" placeholder="Jump to component..."></fx-command-palette>',
    mount(stage) {
      const cp = document.createElement('fx-command-palette');
      cp.setAttribute('placeholder', 'Search sample commands...');
      cp.setAttribute(
        'items',
        JSON.stringify([
          { id: 'overview', label: 'Go to Overview', group: 'Routes', icon: 'home' },
          { id: 'icons', label: 'Browse 2,590 Icons', group: 'Routes', icon: 'sparkles' },
          { id: 'chart', label: 'Inspect <fx-chart>', group: 'Organisms', icon: 'bar-chart-2' },
        ]),
      );

      const trigger = document.createElement('fx-button');
      trigger.setAttribute('variant', 'secondary');
      trigger.textContent = 'Open Sample Command Palette';
      trigger.addEventListener('click', () => cp.setAttribute('open', ''));

      stage.append(trigger, cp);
    },
  },
  {
    tag: 'fx-data-table',
    title: 'Data Table',
    tier: 'Organisms',
    category: 'Data Visualization',
    summary: 'Sortable, selectable, paginated data grid with density toggle and A2UI `agent-state`.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-data-table--default',
    hasAgentState: true,
    htmlSnippet: '<fx-data-table selectable page-size="5"></fx-data-table>',
    mount(stage) {
      const dt = document.createElement('fx-data-table');
      dt.setAttribute('selectable', '');
      dt.setAttribute('page-size', '4');
      dt.setAttribute('column-toggle', '');
      dt.setAttribute(
        'columns',
        JSON.stringify([
          { key: 'subpath', label: 'Subpath', sortable: true },
          { key: 'tags', label: 'Tags', sortable: true, align: 'right', numeric: true },
          { key: 'gzip', label: 'Gzip (kB)', sortable: true, align: 'right', numeric: true },
        ]),
      );
      dt.setAttribute(
        'rows',
        JSON.stringify([
          { id: '1', subpath: 'mason/atoms', tags: 37, gzip: '77.6' },
          { id: '2', subpath: 'mason/dashboard', tags: 40, gzip: '109.9' },
          { id: '3', subpath: 'mason/molecules', tags: 51, gzip: '125.7' },
          { id: '4', subpath: 'mason/organisms', tags: 42, gzip: '104.1' },
          { id: '5', subpath: 'mason/sections', tags: 47, gzip: '96.7' },
        ]),
      );
      dt.style.width = '100%';
      stage.append(dt);
    },
  },
  {
    tag: 'fx-filter-bar',
    title: 'Filter Bar',
    tier: 'Organisms',
    category: 'Data Visualization',
    summary: 'Toolbar combining search input, multi-select facets, and result counter.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-filter-bar--default',
    htmlSnippet: '<fx-filter-bar search-placeholder="Filter records..." result-count="108"></fx-filter-bar>',
    mount(stage) {
      const fb = document.createElement('fx-filter-bar');
      fb.setAttribute('search-placeholder', 'Filter components...');
      fb.setAttribute('result-count', '108');
      fb.setAttribute(
        'filters',
        JSON.stringify([
          {
            key: 'tier',
            label: 'Tier',
            options: [
              { value: 'atoms', label: 'Atoms' },
              { value: 'molecules', label: 'Molecules' },
              { value: 'organisms', label: 'Organisms' },
              { value: 'sections', label: 'Sections' },
            ],
          },
        ]),
      );
      fb.style.width = '100%';
      stage.append(fb);
    },
  },
  {
    tag: 'fx-inline-cta',
    title: 'InlineCta',
    tier: 'Organisms',
    category: 'Marketing & Conversion',
    summary: 'Compact inline callout banner with icon, copy, and action slot.',
    subpath: 'mason/organisms',
    storybookId: 'organisms-inlinecta--default',
    htmlSnippet: '<fx-inline-cta title="Explore Storybook" description="732 stories ready." icon="lucide:book-open"></fx-inline-cta>',
    mount(stage) {
      const cta = document.createElement('fx-inline-cta');
      cta.setAttribute('title', 'Open full Storybook');
      cta.setAttribute('description', 'Inspect all 732 story variants and accessibility checks.');
      cta.setAttribute('icon', 'lucide:sparkles');
      cta.setAttribute('variant', 'accent');
      const btn = document.createElement('fx-button');
      btn.setAttribute('variant', 'primary');
      btn.setAttribute('size', 'sm');
      btn.textContent = 'Launch ↗';
      cta.append(btn);
      cta.style.width = '100%';
      stage.append(cta);
    },
  },
  {
    tag: 'fx-message-bubble',
    title: 'Message Bubble',
    tier: 'Organisms',
    category: 'Agentic & AI',
    summary: 'Single chat message bubble with role alignment, avatar, timestamp, and copy button.',
    subpath: 'mason/organisms',
    storybookId: 'organisms-chatthread--default',
    htmlSnippet: '<fx-message-bubble role="assistant" author="Mason" copyable>Ready for Pages.</fx-message-bubble>',
    mount(stage) {
      const mb = document.createElement('fx-message-bubble');
      mb.setAttribute('role', 'assistant');
      mb.setAttribute('author', 'Mason Agent');
      mb.setAttribute('avatar', DEMO_AVATAR_B);
      mb.setAttribute('timestamp', '12:00');
      mb.setAttribute('copyable', '');
      mb.textContent = 'All 108 custom elements verified with zero HTML sinks.';
      mb.style.width = '100%';
      mb.style.maxWidth = '480px';
      stage.append(mb);
    },
  },
  {
    tag: 'fx-navbar',
    title: 'Navbar',
    tier: 'Organisms',
    category: 'Navigation',
    summary: 'Glassmorphic top navigation bar with brand, links, actions slot, and mobile drawer.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-navbar--default',
    htmlSnippet: '<fx-navbar brand-label="Mason" bordered></fx-navbar>',
    mount(stage) {
      const nav = document.createElement('fx-navbar');
      nav.setAttribute('brand-label', 'Mason');
      nav.setAttribute('bordered', '');
      nav.setAttribute(
        'items',
        JSON.stringify([
          { id: 'overview', label: 'Overview', active: true },
          { id: 'icons', label: 'Icons' },
          { id: 'storybook', label: 'Storybook' },
        ]),
      );
      const badge = document.createElement('fx-badge');
      badge.slot = 'actions';
      badge.setAttribute('variant', 'accent');
      badge.textContent = 'v1.1.0';
      nav.append(badge);
      nav.style.width = '100%';
      stage.append(nav);
    },
  },
  {
    tag: 'fx-page-header',
    title: 'Page Header',
    tier: 'Organisms',
    category: 'Navigation',
    summary: 'Top-of-view header with breadcrumbs, title, status badge, and action slot.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-page-header--default',
    htmlSnippet: '<fx-page-header title="Component Explorer" badge="v1.1.0" bordered></fx-page-header>',
    mount(stage) {
      const ph = document.createElement('fx-page-header');
      ph.setAttribute('title', 'Component Explorer');
      ph.setAttribute('description', 'Browse all 108 Web Components with live previews.');
      ph.setAttribute('badge', 'v1.1.0');
      ph.setAttribute('badge-variant', 'accent');
      ph.setAttribute('bordered', '');
      ph.setAttribute(
        'breadcrumbs',
        JSON.stringify([{ label: 'Mason', href: '#/overview' }, { label: 'Organisms' }]),
      );
      ph.style.width = '100%';
      stage.append(ph);
    },
  },
  {
    tag: 'fx-section-header',
    title: 'Section Header',
    tier: 'Organisms',
    category: 'Navigation',
    summary: 'Sub-section heading with eyebrow, badge, and trailing action slot.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-section-header--default',
    htmlSnippet: '<fx-section-header eyebrow="Tier 3" title="Organisms" badge="17"></fx-section-header>',
    mount(stage) {
      const sh = document.createElement('fx-section-header');
      sh.setAttribute('eyebrow', 'Architecture');
      sh.setAttribute('title', 'Subpath Bundles');
      sh.setAttribute('description', 'Import only the slice your application needs.');
      sh.setAttribute('badge', '9 exports');
      sh.setAttribute('bordered', '');
      sh.style.width = '100%';
      stage.append(sh);
    },
  },
  {
    tag: 'fx-sidebar',
    title: 'Sidebar',
    tier: 'Organisms',
    category: 'Navigation',
    summary: 'Collapsible hierarchical navigation rail with nested groups and badges.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-sidebar--default',
    htmlSnippet: '<fx-sidebar collapsible active="atoms"></fx-sidebar>',
    mount(stage) {
      const sb = document.createElement('fx-sidebar');
      sb.setAttribute('collapsible', '');
      sb.setAttribute('active', 'overview');
      sb.setAttribute(
        'items',
        JSON.stringify([
          { id: 'overview', label: 'Overview', icon: 'home' },
          { id: 'icons', label: 'Icon Library', icon: 'sparkles', badge: '2,590' },
          {
            id: 'atoms',
            label: 'Atoms',
            icon: 'layers',
            children: [
              { id: 'fx-button', label: 'Button' },
              { id: 'fx-icon', label: 'Icon' },
            ],
          },
        ]),
      );
      sb.style.height = '260px';
      stage.append(sb);
    },
  },
  {
    tag: 'fx-split-pane',
    title: 'SplitPane',
    tier: 'Organisms',
    category: 'Layout',
    summary: 'Draggable horizontal or vertical split view with min/max constraints.',
    subpath: 'mason/organisms',
    storybookId: 'organisms-splitpane--horizontal',
    htmlSnippet: '<fx-split-pane orientation="horizontal" position="45"></fx-split-pane>',
    mount(stage) {
      const sp = document.createElement('fx-split-pane');
      sp.setAttribute('orientation', 'horizontal');
      sp.setAttribute('position', '45');
      sp.style.width = '100%';
      sp.style.height = '180px';
      sp.style.border = '1px solid var(--fx-border)';
      sp.style.borderRadius = 'var(--fx-radius-md)';

      const left = document.createElement('div');
      left.style.padding = '16px';
      left.textContent = 'Left Pane (Preview)';

      const right = document.createElement('div');
      right.style.padding = '16px';
      right.textContent = 'Right Pane (Inspector)';

      sp.append(left, right);
      stage.append(sp);
    },
  },
  {
    tag: 'fx-stepper',
    title: 'Stepper',
    tier: 'Organisms',
    category: 'Navigation',
    summary: 'Multi-step progress indicator supporting clickable or linear workflows.',
    subpath: 'mason/organisms',
    storybookId: 'organisms-stepper--horizontal',
    htmlSnippet: '<fx-stepper active="1" clickable></fx-stepper>',
    mount(stage) {
      const st = document.createElement('fx-stepper');
      st.setAttribute('active', '1');
      st.setAttribute('clickable', '');
      st.setAttribute(
        'steps',
        JSON.stringify([
          { id: 'build', label: 'Build Explorer', description: 'dist-site/' },
          { id: 'storybook', label: 'Build Storybook', description: 'storybook-static/' },
          { id: 'pages', label: 'Publish Pages', description: 'dist-pages/' },
        ]),
      );
      st.style.width = '100%';
      stage.append(st);
    },
  },
  {
    tag: 'fx-app-shell',
    title: 'App Shell',
    tier: 'Organisms',
    category: 'Mobile & Navigation',
    summary: 'Adaptive desktop sidebar + mobile bottom-nav shell with responsive breakpoint.',
    subpath: 'mason/mobile',
    storybookId: 'organisms-app-shell--adaptive-theme-matrix',
    hasAgentState: true,
    htmlSnippet: '<fx-app-shell show-bottom-nav="mobile"><fx-navbar slot="header" page-title="App"></fx-navbar></fx-app-shell>',
    mount(stage) {
      const frame = document.createElement('div');
      frame.style.cssText =
        'position:relative;width:100%;height:320px;border:1px solid var(--fx-border);border-radius:var(--fx-radius-md);overflow:hidden;';

      const shell = document.createElement('fx-app-shell');
      shell.setAttribute('show-bottom-nav', 'always');
      shell.style.height = '100%';

      const nav = document.createElement('fx-navbar');
      nav.setAttribute('slot', 'header');
      nav.setAttribute('page-title', 'Mason Mobile');
      nav.setAttribute('back-button', '');
      nav.setAttribute('bordered', '');

      const body = document.createElement('div');
      body.style.padding = '16px';
      body.textContent = 'Adaptive App Shell viewport';

      const bn = document.createElement('fx-bottom-nav');
      bn.setAttribute('slot', 'bottom-nav');
      bn.setAttribute('value', 'home');
      bn.setAttribute(
        'items',
        JSON.stringify([
          { id: 'home', label: 'Home', icon: 'home' },
          { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 2 },
          { id: 'settings', label: 'Settings', icon: 'settings' },
        ]),
      );

      shell.append(nav, body, bn);
      frame.append(shell);
      stage.append(frame);
    },
  },
  {
    tag: 'fx-bottom-nav',
    title: 'Bottom Nav',
    tier: 'Organisms',
    category: 'Mobile & Navigation',
    summary: 'Thumb-zone bottom navigation bar with tactile indicator pill, badges, and floating mode.',
    subpath: 'mason/mobile',
    storybookId: 'organisms-bottom-nav--default',
    htmlSnippet: '<fx-bottom-nav value="home" variant="floating"></fx-bottom-nav>',
    mount(stage) {
      const frame = document.createElement('div');
      frame.style.cssText = 'width:min(420px, 100%);';
      const bn = document.createElement('fx-bottom-nav');
      bn.setAttribute('value', 'inbox');
      bn.setAttribute('variant', 'floating');
      bn.setAttribute(
        'items',
        JSON.stringify([
          { id: 'home', label: 'Home', icon: 'home' },
          { id: 'search', label: 'Explore', icon: 'search' },
          { id: 'inbox', label: 'Inbox', icon: 'mail', badge: 4 },
          { id: 'alerts', label: 'Alerts', icon: 'bell', dot: true },
        ]),
      );
      frame.append(bn);
      stage.append(frame);
    },
  },
  {
    tag: 'fx-carousel',
    title: 'Carousel',
    tier: 'Organisms',
    category: 'Media & Layout',
    summary: 'Touch scroll-snap carousel with multi-per-view support, arrows, and pagination dots.',
    subpath: 'mason/mobile',
    storybookId: 'organisms-carousel--onboarding-deck',
    htmlSnippet: '<fx-carousel per-view="1" show-arrows show-dots></fx-carousel>',
    mount(stage) {
      const car = document.createElement('fx-carousel');
      car.setAttribute('per-view', '1');
      car.setAttribute('gap', '12');
      car.setAttribute('show-arrows', '');
      car.setAttribute('show-dots', '');
      car.style.width = 'min(440px, 100%)';

      for (const [title, desc] of [
        ['Adaptive App Shell', 'Switches smoothly between sidebar and bottom bar.'],
        ['Touch Gestures', 'Swipe rows, pull-to-refresh, and multi-detent sheets.'],
        ['Tree-Shakeable', 'Import mason-design-system/mobile directly.'],
      ]) {
        const card = document.createElement('fx-card');
        card.setAttribute('padding', 'lg');
        const h = document.createElement('strong');
        h.textContent = title;
        const p = document.createElement('p');
        p.style.cssText = 'margin:6px 0 0;color:var(--fx-ink-muted);';
        p.textContent = desc;
        card.append(h, p);
        car.append(card);
      }
      stage.append(car);
    },
  },
  {
    tag: 'fx-tree-view',
    title: 'Tree View',
    tier: 'Organisms',
    category: 'Navigation & Data',
    summary: 'Hierarchical WAI-ARIA tree with keyboard navigation, multi-select, filter highlight, and lazy loading.',
    subpath: 'mason/dashboard',
    storybookId: 'organisms-treeview--default',
    htmlSnippet: '<fx-tree-view label="Files" selection-mode="single"></fx-tree-view>',
    mount(stage) {
      const tree = document.createElement('fx-tree-view') as FxTreeView;
      tree.setAttribute('label', 'Project Explorer');
      tree.style.width = 'min(420px, 100%)';
      tree.nodes = [
        {
          id: 'src',
          label: 'src',
          icon: 'folder',
          badge: '3',
          children: [
            { id: 'atoms', label: 'atoms (38)', icon: 'atom' },
            { id: 'molecules', label: 'molecules (47)', icon: 'boxes' },
            { id: 'organisms', label: 'organisms (21)', icon: 'layout' },
          ],
        },
        { id: 'readme', label: 'README.md', icon: 'file-text' },
      ];
      tree.expandedIds = ['src'];
      tree.selectedIds = ['molecules'];
      stage.append(tree);
    },
  },
];
