import { confirmDialog, toast, type FxBulkBar, type FxSelect } from 'mason';
import type { ComponentSpec } from './catalog-types';
import { DEMO_AVATAR_A, DEMO_AVATAR_B, DEMO_AVATAR_C, DEMO_POSTER } from './demo-assets';

const row = (...children: HTMLElement[]): HTMLDivElement => {
  const wrap = document.createElement('div');
  wrap.className = 'preview-row';
  wrap.append(...children);
  return wrap;
};

export const MOLECULE_SPECS: ComponentSpec[] = [
  {
    tag: 'fx-accordion-item',
    title: 'Accordion Item',
    tier: 'Molecules & Controls',
    category: 'Disclosure',
    summary: 'Single collapsible disclosure row used standalone or inside `<fx-accordion>`.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-accordion--single',
    htmlSnippet: '<fx-accordion-item heading="Subpath exports" open>Tree-shakeable ESM entries.</fx-accordion-item>',
    mount(stage) {
      const item = document.createElement('fx-accordion-item');
      item.setAttribute('heading', 'Zero external runtime dependencies');
      item.setAttribute('open', '');
      item.textContent = 'Every custom element ships with Shadow DOM encapsulation and OKLCH tokens.';
      item.style.width = '100%';
      item.style.maxWidth = '480px';
      stage.append(item);
    },
  },
  {
    tag: 'fx-accordion',
    title: 'Accordion',
    tier: 'Molecules & Controls',
    category: 'Disclosure',
    summary: 'Coordinated disclosure group with single or multiple open panels.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-accordion--single',
    htmlSnippet: '<fx-accordion><fx-accordion-item heading="Tokens" open>OKLCH palette</fx-accordion-item></fx-accordion>',
    mount(stage) {
      const acc = document.createElement('fx-accordion');
      acc.style.width = '100%';
      acc.style.maxWidth = '500px';
      const items = [
        ['Precision Darkroom', 'Deep #08090a canvas with hairline borders and optical glow.', true],
        ['Kinetic Motion', 'Interruptible GSAP springs honoring prefers-reduced-motion.', false],
        ['A2UI Agent Grammar', 'Declarative agent-state attributes for AI-driven interfaces.', false],
      ] as const;
      for (const [heading, body, open] of items) {
        const it = document.createElement('fx-accordion-item');
        it.setAttribute('heading', heading);
        if (open) it.setAttribute('open', '');
        it.textContent = body;
        acc.append(it);
      }
      stage.append(acc);
    },
  },
  {
    tag: 'fx-alert',
    title: 'Alert',
    tier: 'Molecules & Controls',
    category: 'Feedback',
    summary: 'Inline status callout with semantic icon, title, and optional dismiss control.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-alert--info',
    htmlSnippet: '<fx-alert variant="info" heading="Subpath Ready">All 2,506 Lucide icons resolve locally.</fx-alert>',
    mount(stage) {
      const alert = document.createElement('fx-alert');
      alert.setAttribute('variant', 'info');
      alert.setAttribute('heading', 'Subpath-safe asset resolution');
      alert.setAttribute('dismissible', '');
      alert.textContent = 'Explorer and Storybook both resolve Lucide SVGs relative to document.baseURI.';
      alert.style.width = '100%';
      alert.style.maxWidth = '520px';
      stage.append(alert);
    },
  },
  {
    tag: 'fx-avatar-group',
    title: 'Avatar Group',
    tier: 'Molecules & Controls',
    category: 'Identity & Grouping',
    summary: 'Stacked contributor avatars with overflow count pill.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-avatar-group--default',
    htmlSnippet: '<fx-avatar-group max="3"></fx-avatar-group>',
    mount(stage) {
      const group = document.createElement('fx-avatar-group');
      group.setAttribute('max', '3');
      group.setAttribute('interactive', '');
      group.setAttribute(
        'items',
        JSON.stringify([
          { name: 'Cyrus Layo', src: DEMO_AVATAR_A },
          { name: 'Alex Kim', src: DEMO_AVATAR_B },
          { name: 'Maya Rao', src: DEMO_AVATAR_C },
          { name: 'Sam Chen' },
          { name: 'Elena Vance' },
        ]),
      );
      stage.append(group);
    },
  },
  {
    tag: 'fx-badge-group',
    title: 'Badge Group',
    tier: 'Molecules & Controls',
    category: 'Identity & Grouping',
    summary: 'Announcement pill pairing a highlighted badge with a message and optional link.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-badge-group--default',
    htmlSnippet: '<fx-badge-group badge="v1.1.0" message="Tree-shakeable subpath exports" dot></fx-badge-group>',
    mount(stage) {
      const bg = document.createElement('fx-badge-group');
      bg.setAttribute('badge', 'v1.1.0');
      bg.setAttribute('message', '9 subpath entry points now live');
      bg.setAttribute('dot', '');
      bg.setAttribute('href', '#/overview');
      stage.append(bg);
    },
  },
  {
    tag: 'fx-breadcrumb',
    title: 'Breadcrumb',
    tier: 'Molecules & Controls',
    category: 'Navigation',
    summary: 'Hierarchical path trail with chevron or slash separators.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-breadcrumb--chevron',
    htmlSnippet: '<fx-breadcrumb separator="chevron"></fx-breadcrumb>',
    mount(stage) {
      const bc = document.createElement('fx-breadcrumb');
      bc.setAttribute('separator', 'chevron');
      bc.setAttribute(
        'items',
        JSON.stringify([
          { label: 'Mason', href: '#/overview' },
          { label: 'Molecules', href: '#/fx-tabs' },
          { label: 'Breadcrumb' },
        ]),
      );
      stage.append(bc);
    },
  },
  {
    tag: 'fx-button-group',
    title: 'Button Group',
    tier: 'Molecules & Controls',
    category: 'Actions & Selection',
    summary: 'Segmented control supporting single, multiple, or action-only button clusters.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-button-group--single-select',
    htmlSnippet: '<fx-button-group selection="single" value="desktop"></fx-button-group>',
    mount(stage) {
      const bg = document.createElement('fx-button-group');
      bg.setAttribute('selection', 'single');
      bg.setAttribute('value', 'desktop');
      bg.setAttribute(
        'items',
        JSON.stringify([
          { value: 'desktop', label: 'Desktop' },
          { value: 'tablet', label: 'Tablet' },
          { value: 'mobile', label: 'Mobile' },
        ]),
      );
      stage.append(bg);
    },
  },
  {
    tag: 'fx-calendar',
    title: 'Calendar',
    tier: 'Molecules & Controls',
    category: 'Pickers',
    summary: 'Keyboard-navigable month calendar supporting single date and range selection.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-calendar--default',
    htmlSnippet: '<fx-calendar value="2026-12-07"></fx-calendar>',
    mount(stage) {
      const cal = document.createElement('fx-calendar');
      cal.setAttribute('value', '2026-12-07');
      stage.append(cal);
    },
  },
  {
    tag: 'fx-card',
    title: 'Card',
    tier: 'Molecules & Controls',
    category: 'Surfaces',
    summary: 'Structured content card with header, body, footer slots, and A2UI `agent-state`.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-card--default',
    hasAgentState: true,
    htmlSnippet: '<fx-card elevation="1" interactive>Card content</fx-card>',
    mount(stage) {
      const card = document.createElement('fx-card');
      card.setAttribute('elevation', '2');
      card.setAttribute('interactive', '');
      card.style.width = '100%';
      card.style.maxWidth = '380px';

      const header = document.createElement('div');
      header.slot = 'header';
      header.style.fontWeight = '600';
      header.textContent = 'Deployment Summary';

      const body = document.createElement('p');
      body.style.margin = '0';
      body.style.color = 'var(--fx-ink-muted)';
      body.textContent = '108 custom elements compiled into 9 subpath exports with zero runtime CSS-in-JS.';

      const footer = document.createElement('div');
      footer.slot = 'footer';
      const badge = document.createElement('fx-badge');
      badge.setAttribute('variant', 'success');
      badge.setAttribute('dot', '');
      badge.textContent = 'Ready';
      footer.append(badge);

      card.append(header, body, footer);
      stage.append(card);
    },
  },
  {
    tag: 'fx-code-block',
    title: 'Code Block',
    tier: 'Molecules & Controls',
    category: 'Typography & Docs',
    summary: 'Framed code viewer with filename header, language badge, line numbers, and copy button.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-code-block--default',
    htmlSnippet: '<fx-code-block language="ts" filename="app.ts" line-numbers code="import \'mason-design-system\';"></fx-code-block>',
    mount(stage) {
      const cb = document.createElement('fx-code-block');
      cb.setAttribute('language', 'ts');
      cb.setAttribute('filename', 'explorer.ts');
      cb.setAttribute('line-numbers', '');
      cb.setAttribute(
        'code',
        "import 'mason-design-system/tokens.css';\nimport { registerLucideLibrary } from 'mason-design-system';\n\nregisterLucideLibrary();",
      );
      cb.style.width = '100%';
      cb.style.maxWidth = '540px';
      stage.append(cb);
    },
  },
  {
    tag: 'fx-color-picker',
    title: 'Color Picker',
    tier: 'Molecules & Controls',
    category: 'Pickers',
    summary: 'Interactive OKLCH/hex color picker with preset swatches and alpha slider.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-color-picker--default',
    htmlSnippet: '<fx-color-picker value="#6366f1"></fx-color-picker>',
    mount(stage) {
      const cp = document.createElement('fx-color-picker');
      cp.setAttribute('value', '#6366f1');
      cp.setAttribute('presets', JSON.stringify(['#6366f1', '#10b981', '#ef4444', '#f59e0b', '#06b6d4']));
      stage.append(cp);
    },
  },
  {
    tag: 'fx-combobox',
    title: 'Combobox',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Searchable single-select dropdown with keyboard filtering and clearable trigger.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-combobox--default',
    htmlSnippet: '<fx-combobox label="Runtime" placeholder="Select runtime..."></fx-combobox>',
    mount(stage) {
      const cb = document.createElement('fx-combobox');
      cb.setAttribute('label', 'Target export');
      cb.setAttribute('placeholder', 'Filter subpaths...');
      cb.setAttribute('value', 'dashboard');
      cb.setAttribute('clearable', '');
      cb.setAttribute(
        'options',
        JSON.stringify([
          { value: 'atoms', label: 'mason/atoms (37)' },
          { value: 'molecules', label: 'mason/molecules (37)' },
          { value: 'dashboard', label: 'mason/dashboard (22)' },
          { value: 'organisms', label: 'mason/organisms (17)' },
          { value: 'sections', label: 'mason/sections (17)' },
        ]),
      );
      cb.style.width = 'min(300px, 100%)';
      stage.append(cb);
    },
  },
  {
    tag: 'fx-context-menu',
    title: 'Context Menu',
    tier: 'Molecules & Controls',
    category: 'Overlays',
    summary: 'Right-click top-layer menu anchored to pointer coordinates.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-context-menu--default',
    htmlSnippet: '<fx-context-menu><fx-surface padding="lg" bordered>Right-click here</fx-surface></fx-context-menu>',
    mount(stage) {
      const cm = document.createElement('fx-context-menu');
      cm.setAttribute(
        'items',
        JSON.stringify([
          { id: 'copy', label: 'Copy Tag', icon: 'copy' },
          { id: 'story', label: 'Open Storybook', icon: 'external-link' },
          { id: 'inspect', label: 'Inspect Tokens', icon: 'sliders' },
        ]),
      );
      const box = document.createElement('fx-surface');
      box.setAttribute('padding', 'lg');
      box.setAttribute('radius', 'md');
      box.setAttribute('bordered', '');
      box.textContent = 'Right-click inside this surface to open <fx-context-menu>.';
      cm.append(box);
      stage.append(cm);
    },
  },
  {
    tag: 'fx-date-picker',
    title: 'Date Picker',
    tier: 'Molecules & Controls',
    category: 'Pickers',
    summary: 'Popover date and range picker with presets and optional time input.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-date-picker--default',
    htmlSnippet: '<fx-date-picker label="Release date" value="2026-12-07"></fx-date-picker>',
    mount(stage) {
      const dp = document.createElement('fx-date-picker');
      dp.setAttribute('label', 'Release window');
      dp.setAttribute('value', '2026-12-07');
      dp.setAttribute('clearable', '');
      dp.style.width = '280px';
      stage.append(dp);
    },
  },
  {
    tag: 'fx-dialog',
    title: 'Dialog',
    tier: 'Molecules & Controls',
    category: 'Overlays',
    summary: 'Top-layer modal dialog with spring entrance and backdrop blur.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-dialog--default',
    htmlSnippet: '<fx-dialog heading="Publish Pages" description="Deploy Explorer + Storybook."></fx-dialog>',
    mount(stage) {
      const dlg = document.createElement('fx-dialog');
      dlg.setAttribute('heading', 'Deploy to GitHub Pages');
      dlg.setAttribute('description', 'Publishes dist-site/ and storybook-static/ into dist-pages/.');
      dlg.setAttribute('dismissible', '');

      const body = document.createElement('p');
      body.style.margin = '0';
      body.textContent = 'All 108 components and 2,506 Lucide SVGs are bundled offline.';
      const closeBtn = document.createElement('fx-button');
      closeBtn.setAttribute('variant', 'primary');
      closeBtn.slot = 'footer';
      closeBtn.textContent = 'Done';
      closeBtn.addEventListener('click', () => dlg.removeAttribute('open'));
      dlg.append(body, closeBtn);

      const trigger = document.createElement('fx-button');
      trigger.setAttribute('variant', 'primary');
      trigger.textContent = 'Open Dialog';
      trigger.addEventListener('click', () => dlg.setAttribute('open', ''));

      stage.append(trigger, dlg);
    },
  },
  {
    tag: 'fx-drawer',
    title: 'Drawer',
    tier: 'Molecules & Controls',
    category: 'Overlays',
    summary: 'Edge-anchored slide-over panel with spring physics and focus trapping.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-drawer--right',
    htmlSnippet: '<fx-drawer side="right" heading="Inspector"></fx-drawer>',
    mount(stage) {
      const drw = document.createElement('fx-drawer');
      drw.setAttribute('side', 'right');
      drw.setAttribute('heading', 'Token Inspector');
      drw.setAttribute('dismissible', '');
      const p = document.createElement('p');
      p.style.margin = '0';
      p.textContent = 'Slide-over drawer anchored to the viewport edge.';
      drw.append(p);

      const trigger = document.createElement('fx-button');
      trigger.setAttribute('variant', 'secondary');
      trigger.textContent = 'Open Right Drawer';
      trigger.addEventListener('click', () => drw.setAttribute('open', ''));

      stage.append(trigger, drw);
    },
  },
  {
    tag: 'fx-dropdown',
    title: 'Dropdown',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Accessible select trigger with top-layer listbox and keyboard navigation.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-dropdown--default',
    htmlSnippet: '<fx-dropdown label="Tier" value="atoms"></fx-dropdown>',
    mount(stage) {
      const dd = document.createElement('fx-dropdown');
      dd.setAttribute('label', 'Component tier');
      dd.setAttribute('value', 'organisms');
      dd.setAttribute(
        'options',
        JSON.stringify([
          { value: 'atoms', label: 'Atoms (37)' },
          { value: 'molecules', label: 'Molecules (37)' },
          { value: 'organisms', label: 'Organisms (17)' },
          { value: 'sections', label: 'Sections (17)' },
        ]),
      );
      dd.style.width = '260px';
      stage.append(dd);
    },
  },
  {
    tag: 'fx-empty-state',
    title: 'Empty State',
    tier: 'Molecules & Controls',
    category: 'Feedback',
    summary: 'Centered empty/zero-results placeholder with icon, copy, and action slot.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-empty-state--default',
    htmlSnippet: '<fx-empty-state icon="search" heading="No matches" description="Try another query."></fx-empty-state>',
    mount(stage) {
      const es = document.createElement('fx-empty-state');
      es.setAttribute('icon', 'lucide:sparkles');
      es.setAttribute('heading', 'No matching filters');
      es.setAttribute('description', 'Clear your active filters or search across all 108 components.');
      const btn = document.createElement('fx-button');
      btn.setAttribute('size', 'sm');
      btn.setAttribute('variant', 'secondary');
      btn.textContent = 'Reset filters';
      es.append(btn);
      stage.append(es);
    },
  },
  {
    tag: 'fx-featured-icon',
    title: 'Featured Icon',
    tier: 'Molecules & Controls',
    category: 'Identity & Grouping',
    summary: 'Framed icon badge with tonal glow for feature cards and callouts.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-featured-icon--default',
    htmlSnippet: '<fx-featured-icon name="lucide:zap" variant="glow" size="lg"></fx-featured-icon>',
    mount(stage) {
      const variants = ['subtle', 'solid', 'outline', 'glow'] as const;
      stage.append(
        row(
          ...variants.map((v) => {
            const fi = document.createElement('fx-featured-icon');
            fi.setAttribute('name', 'lucide:sparkles');
            fi.setAttribute('variant', v);
            fi.setAttribute('size', 'lg');
            return fi;
          }),
        ),
      );
    },
  },
  {
    tag: 'fx-form-field',
    title: 'FormField',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Label, helper, and validation wrapper aligning slotted form controls.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-formfield--default',
    htmlSnippet: '<fx-form-field label="Base path" required helper="Relative or root subpath."><fx-input value="./"></fx-input></fx-form-field>',
    mount(stage) {
      const ff = document.createElement('fx-form-field');
      ff.setAttribute('label', 'Deployment base path');
      ff.setAttribute('required', '');
      ff.setAttribute('helper', 'Supports /mason/ or root / deployments.');
      const inp = document.createElement('fx-input');
      inp.setAttribute('value', '/mason/');
      ff.append(inp);
      ff.style.width = 'min(340px, 100%)';
      stage.append(ff);
    },
  },
  {
    tag: 'fx-media-pill',
    title: 'Media Pill',
    tier: 'Molecules & Controls',
    category: 'Media',
    summary: 'Compact audio/media transport capsule with play toggle and scrub bar.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-media-pill--default',
    htmlSnippet: '<fx-media-pill title="Darkroom Ambience" artist="Mason Audio" duration="142"></fx-media-pill>',
    mount(stage) {
      const mp = document.createElement('fx-media-pill');
      mp.setAttribute('title', 'Precision Darkroom');
      mp.setAttribute('artist', 'Mason Procedural Synth');
      mp.setAttribute('duration', '148');
      mp.setAttribute('current-time', '42');
      stage.append(mp);
    },
  },
  {
    tag: 'fx-menu',
    title: 'Menu',
    tier: 'Molecules & Controls',
    category: 'Overlays',
    summary: 'Keyboard-navigable dropdown action menu anchored to a slotted trigger.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-menu--default',
    htmlSnippet: '<fx-menu><fx-button>Actions</fx-button></fx-menu>',
    mount(stage) {
      const menu = document.createElement('fx-menu');
      menu.setAttribute(
        'items',
        JSON.stringify([
          { id: 'story', label: 'Open in Storybook', icon: 'external-link' },
          { id: 'copy', label: 'Copy ESM Import', icon: 'copy' },
          { id: 'tokens', label: 'Inspect OKLCH Tokens', icon: 'sliders' },
        ]),
      );
      const btn = document.createElement('fx-button');
      btn.setAttribute('variant', 'secondary');
      btn.textContent = 'Open Menu';
      menu.append(btn);
      stage.append(menu);
    },
  },
  {
    tag: 'fx-multi-select',
    title: 'Multi Select',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Searchable multi-option picker displaying selected items as removable chips.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-multi-select--default',
    htmlSnippet: '<fx-multi-select label="Subpaths" searchable></fx-multi-select>',
    mount(stage) {
      const ms = document.createElement('fx-multi-select');
      ms.setAttribute('label', 'Enabled packs');
      ms.setAttribute('searchable', '');
      ms.setAttribute('values', JSON.stringify(['atoms', 'dashboard']));
      ms.setAttribute(
        'options',
        JSON.stringify([
          { value: 'atoms', label: 'Atoms' },
          { value: 'dashboard', label: 'Dashboard' },
          { value: 'molecules', label: 'Molecules' },
          { value: 'organisms', label: 'Organisms' },
          { value: 'sections', label: 'Sections' },
        ]),
      );
      ms.style.width = 'min(340px, 100%)';
      stage.append(ms);
    },
  },
  {
    tag: 'fx-pagination',
    title: 'Pagination',
    tier: 'Molecules & Controls',
    category: 'Navigation',
    summary: 'Interruptible spring-indicator pagination bar for tables and feeds.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-pagination--numbered',
    htmlSnippet: '<fx-pagination total="12" page="3"></fx-pagination>',
    mount(stage) {
      const pg = document.createElement('fx-pagination');
      pg.setAttribute('total', '12');
      pg.setAttribute('page', '3');
      pg.setAttribute('variant', 'numbered');
      stage.append(pg);
    },
  },
  {
    tag: 'fx-payment-card',
    title: 'Payment Card',
    tier: 'Molecules & Controls',
    category: 'Media',
    summary: 'Interactive 3D-tilting payment card with masked PAN and CVC flip.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-payment-card--default',
    htmlSnippet: '<fx-payment-card holder="CYRUS LAYO" number="4242 •••• •••• 4242" expiry="12/29" interactive></fx-payment-card>',
    mount(stage) {
      const pc = document.createElement('fx-payment-card');
      pc.setAttribute('holder', 'CYRUS LAYO');
      pc.setAttribute('number', '4242 8810 2026 4242');
      pc.setAttribute('expiry', '12/29');
      pc.setAttribute('brand', 'visa');
      pc.setAttribute('masked', '');
      pc.setAttribute('interactive', '');
      stage.append(pc);
    },
  },
  {
    tag: 'fx-qr-code',
    title: 'QR Code',
    tier: 'Molecules & Controls',
    category: 'Media',
    summary: 'Deterministic SVG QR matrix generator with error correction levels.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-qr-code--default',
    htmlSnippet: '<fx-qr-code value="https://github.com/cyruslayo/mason" size="148"></fx-qr-code>',
    mount(stage) {
      const qr = document.createElement('fx-qr-code');
      qr.setAttribute('value', 'https://github.com/cyruslayo/mason');
      qr.setAttribute('size', '156');
      qr.setAttribute('level', 'M');
      qr.setAttribute('label', 'Mason Repository QR');
      stage.append(qr);
    },
  },
  {
    tag: 'fx-radio-card-group',
    title: 'Radio Card Group',
    tier: 'Molecules & Controls',
    category: 'Actions & Selection',
    summary: 'Grid of rich selectable option cards with keyboard arrow navigation.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-radio-card-group--default',
    htmlSnippet: '<fx-radio-card-group value="pro" columns="2"></fx-radio-card-group>',
    mount(stage) {
      const grp = document.createElement('fx-radio-card-group');
      grp.setAttribute('value', 'dashboard');
      grp.setAttribute('columns', '2');
      grp.style.width = '100%';
      grp.style.maxWidth = '540px';

      const c1 = document.createElement('fx-radio-card');
      c1.setAttribute('value', 'dashboard');
      c1.setAttribute('title', 'Dashboard Slice');
      c1.setAttribute('description', '22 curated SaaS & analytics elements.');
      c1.setAttribute('badge', '110 kB gz');

      const c2 = document.createElement('fx-radio-card');
      c2.setAttribute('value', 'full');
      c2.setAttribute('title', 'Full Library');
      c2.setAttribute('description', 'All 108 components across 4 atomic tiers.');
      c2.setAttribute('badge', '256 kB gz');

      grp.append(c1, c2);
      stage.append(grp);
    },
  },
  {
    tag: 'fx-radio-card',
    title: 'Radio Card',
    tier: 'Molecules & Controls',
    category: 'Actions & Selection',
    summary: 'Selectable feature card with title, price/badge, and icon.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-radio-card-group--default',
    htmlSnippet: '<fx-radio-card value="pro" title="Pro" price="$24/mo" checked></fx-radio-card>',
    mount(stage) {
      const grp = document.createElement('fx-radio-card-group');
      grp.setAttribute('value', 'pro');
      const card = document.createElement('fx-radio-card');
      card.setAttribute('value', 'pro');
      card.setAttribute('title', 'Mason Pro');
      card.setAttribute('description', 'Full component suite + OKLCH theming.');
      card.setAttribute('price', 'MIT');
      card.setAttribute('badge', 'Recommended');
      card.setAttribute('checked', '');
      grp.append(card);
      grp.style.width = 'min(320px, 100%)';
      stage.append(grp);
    },
  },
  {
    tag: 'fx-rating',
    title: 'Rating',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Interactive star rating control with keyboard and hover preview.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-rating--default',
    htmlSnippet: '<fx-rating value="4" max="5" label="DX score"></fx-rating>',
    mount(stage) {
      const rt = document.createElement('fx-rating');
      rt.setAttribute('value', '4');
      rt.setAttribute('max', '5');
      rt.setAttribute('size', 'lg');
      rt.setAttribute('label', 'Developer experience');
      stage.append(rt);
    },
  },
  {
    tag: 'fx-rich-text-editor',
    title: 'Rich Text Editor',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Toolbar-equipped content editor with formatting actions and character counter.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-rich-text-editor--default',
    htmlSnippet: '<fx-rich-text-editor label="Notes" placeholder="Write release summary..."></fx-rich-text-editor>',
    mount(stage) {
      const rte = document.createElement('fx-rich-text-editor');
      rte.setAttribute('label', 'Release summary');
      rte.setAttribute('placeholder', 'Write formatted release notes...');
      rte.setAttribute('min-height', '120px');
      rte.style.width = '100%';
      rte.style.maxWidth = '540px';
      stage.append(rte);
    },
  },
  {
    tag: 'fx-search-input',
    title: 'SearchInput',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Search field with shortcut keycap hint, clear button, and loading state.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-searchinput--default',
    htmlSnippet: '<fx-search-input placeholder="Search components..." shortcut="⌘K" clearable></fx-search-input>',
    mount(stage) {
      const si = document.createElement('fx-search-input');
      si.setAttribute('placeholder', 'Search 108 components...');
      si.setAttribute('shortcut', '⌘K');
      si.setAttribute('clearable', '');
      si.style.width = 'min(240px, 100%)';
      stage.append(si);
    },
  },
  {
    tag: 'fx-social-button',
    title: 'Social Button',
    tier: 'Molecules & Controls',
    category: 'Actions & Selection',
    summary: 'Branded OAuth/provider button with built-in monochrome or brand marks.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-social-button--default',
    htmlSnippet: '<fx-social-button provider="github" label="Continue with GitHub"></fx-social-button>',
    mount(stage) {
      const gh = document.createElement('fx-social-button');
      gh.setAttribute('provider', 'github');
      gh.setAttribute('label', 'Continue with GitHub');

      const gg = document.createElement('fx-social-button');
      gg.setAttribute('provider', 'google');
      gg.setAttribute('label', 'Continue with Google');

      stage.append(row(gh, gg));
    },
  },
  {
    tag: 'fx-stat-card',
    title: 'Stat Card',
    tier: 'Molecules & Controls',
    category: 'Telemetry',
    summary: 'KPI card with animated `<fx-number-flow>`, delta badge, sparkline, and `agent-state`.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-stat-card--default',
    hasAgentState: true,
    htmlSnippet: '<fx-stat-card label="Components" value="108" delta="+18%" trend="up"></fx-stat-card>',
    mount(stage) {
      const sc = document.createElement('fx-stat-card');
      sc.setAttribute('label', 'Registered Elements');
      sc.setAttribute('value', '108');
      sc.setAttribute('delta', '+100%');
      sc.setAttribute('trend', 'up');
      sc.setAttribute('sparkline', JSON.stringify([32, 48, 64, 73, 91, 108]));
      sc.style.width = '280px';
      stage.append(sc);
    },
  },
  {
    tag: 'fx-tabs',
    title: 'Tabs',
    tier: 'Molecules & Controls',
    category: 'Navigation',
    summary: 'Segmented or underline tab strip with interruptible spring indicator.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-tabs--segmented',
    htmlSnippet: '<fx-tabs variant="segmented" value="html"></fx-tabs>',
    mount(stage) {
      const tabs = document.createElement('fx-tabs');
      tabs.setAttribute('variant', 'segmented');
      tabs.setAttribute('value', 'preview');
      tabs.setAttribute(
        'items',
        JSON.stringify([
          { value: 'preview', label: 'Preview' },
          { value: 'html', label: 'HTML' },
          { value: 'esm', label: 'ESM Import' },
        ]),
      );
      stage.append(tabs);
    },
  },
  {
    tag: 'fx-tag-input',
    title: 'TagInput',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Multi-tag chip input with delimiter keys and duplicate prevention.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-taginput--default',
    htmlSnippet: '<fx-tag-input label="Keywords" placeholder="Add tag..."></fx-tag-input>',
    mount(stage) {
      const ti = document.createElement('fx-tag-input');
      ti.setAttribute('label', 'Subpath tags');
      ti.setAttribute('placeholder', 'Type and press Enter...');
      ti.setAttribute('values', JSON.stringify(['oklch', 'shadow-dom', 'a2ui']));
      ti.style.width = 'min(360px, 100%)';
      stage.append(ti);
    },
  },
  {
    tag: 'fx-toast-stack',
    title: 'Toast Stack',
    tier: 'Molecules & Controls',
    category: 'Feedback',
    summary: 'Top-layer notification stack driven by the imperative `toast()` helper.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-toast-stack--bottom-right',
    htmlSnippet: '<fx-toast-stack position="bottom-right"></fx-toast-stack>',
    mount(stage) {
      const btn = document.createElement('fx-button');
      btn.setAttribute('variant', 'primary');
      btn.textContent = 'Trigger Toast';
      btn.addEventListener('click', () => {
        toast.show({
          title: 'Subpath verified',
          description: 'Lucide SVGs resolved from ./icons/lucide/.',
          variant: 'success',
        });
      });
      stage.append(btn);
    },
  },
  {
    tag: 'fx-video-player',
    title: 'Video Player',
    tier: 'Molecules & Controls',
    category: 'Media',
    summary: 'Custom-styled media player with aspect lock, poster frame, and transport controls.',
    subpath: 'mason/molecules',
    storybookId: 'molecules-video-player--default',
    htmlSnippet: '<fx-video-player poster="./poster.svg" title="Mason Reel" aspect="16/9"></fx-video-player>',
    mount(stage) {
      const vp = document.createElement('fx-video-player');
      vp.setAttribute('poster', DEMO_POSTER);
      vp.setAttribute('title', 'Mason Component Explorer');
      vp.setAttribute('aspect', '16/9');
      vp.setAttribute('duration', '48');
      vp.style.width = '100%';
      vp.style.maxWidth = '460px';
      stage.append(vp);
    },
  },
  {
    tag: 'fx-list',
    title: 'List',
    tier: 'Molecules & Controls',
    category: 'Mobile & Touch',
    summary: 'Grouped, inset, or plain mobile list container with keyboard roving focus.',
    subpath: 'mason/mobile',
    storybookId: 'molecules-list--settings-list',
    htmlSnippet: '<fx-list variant="inset" header="Preferences" interactive></fx-list>',
    mount(stage) {
      const list = document.createElement('fx-list');
      list.setAttribute('variant', 'inset');
      list.setAttribute('header', 'Workspace Settings');
      list.setAttribute('interactive', '');
      list.style.width = 'min(420px, 100%)';

      for (const [val, heading, desc, icon] of [
        ['appearance', 'Appearance', 'Darkroom OKLCH palette', 'sun'],
        ['notifications', 'Notifications', 'Push and digest alerts', 'bell'],
        ['security', 'Security', 'Passkeys enabled', 'shield'],
      ]) {
        const item = document.createElement('fx-list-item');
        item.setAttribute('value', val);
        item.setAttribute('heading', heading);
        item.setAttribute('description', desc);
        item.setAttribute('icon', icon);
        item.setAttribute('chevron', '');
        item.setAttribute('interactive', '');
        list.append(item);
      }
      stage.append(list);
    },
  },
  {
    tag: 'fx-list-item',
    title: 'List Item',
    tier: 'Molecules & Controls',
    category: 'Mobile & Touch',
    summary: '48px+ touch-target row with leading icon, description, trailing slot, and chevron.',
    subpath: 'mason/mobile',
    storybookId: 'molecules-list--interactive-roving',
    htmlSnippet: '<fx-list-item heading="Account" description="Manage profile" icon="user" chevron interactive></fx-list-item>',
    mount(stage) {
      const list = document.createElement('fx-list');
      list.setAttribute('variant', 'bordered');
      list.setAttribute('interactive', '');
      list.style.width = 'min(420px, 100%)';

      const item = document.createElement('fx-list-item');
      item.setAttribute('value', 'profile');
      item.setAttribute('heading', 'Release v1.2.0');
      item.setAttribute('description', 'App Shells & Mobile Core Pack');
      item.setAttribute('icon', 'sparkles');
      item.setAttribute('chevron', '');
      item.setAttribute('interactive', '');

      const badge = document.createElement('fx-badge');
      badge.setAttribute('slot', 'trailing');
      badge.setAttribute('variant', 'accent');
      badge.textContent = 'New';
      item.append(badge);

      list.append(item);
      stage.append(list);
    },
  },
  {
    tag: 'fx-swipe-row',
    title: 'Swipe Row',
    tier: 'Molecules & Controls',
    category: 'Mobile & Touch',
    summary: 'Spring-damped horizontal swipe-to-reveal action row with keyboard fallback.',
    subpath: 'mason/mobile',
    storybookId: 'molecules-swiperow--mail-inbox',
    htmlSnippet: '<fx-swipe-row><fx-list-item heading="Swipe me" description="Drag left or right"></fx-list-item></fx-swipe-row>',
    mount(stage) {
      const sr = document.createElement('fx-swipe-row');
      sr.style.width = 'min(420px, 100%)';
      sr.setAttribute(
        'leading',
        JSON.stringify([{ id: 'pin', label: 'Pin', icon: 'pin', variant: 'accent' }]),
      );
      sr.setAttribute(
        'trailing',
        JSON.stringify([
          { id: 'archive', label: 'Archive', icon: 'folder', variant: 'neutral' },
          { id: 'delete', label: 'Delete', icon: 'trash', variant: 'danger' },
        ]),
      );
      const item = document.createElement('fx-list-item');
      item.setAttribute('heading', 'Design Review');
      item.setAttribute('description', 'Swipe left to archive or delete');
      item.setAttribute('icon', 'mail');
      sr.append(item);
      stage.append(sr);
    },
  },
  {
    tag: 'fx-action-sheet',
    title: 'Action Sheet',
    tier: 'Molecules & Controls',
    category: 'Mobile & Touch',
    summary: 'Mobile bottom action sheet with drag-to-dismiss, icons, and destructive actions.',
    subpath: 'mason/mobile',
    storybookId: 'molecules-actionsheet--default',
    htmlSnippet: '<fx-action-sheet heading="Actions" cancel-label="Cancel"></fx-action-sheet>',
    mount(stage) {
      const sheet = document.createElement('fx-action-sheet');
      sheet.setAttribute('heading', 'Share Component');
      sheet.setAttribute('description', 'Choose an export target');
      sheet.setAttribute(
        'actions',
        JSON.stringify([
          { id: 'copy', label: 'Copy ESM Import', icon: 'copy' },
          { id: 'share', label: 'Share Link', icon: 'share' },
          { id: 'delete', label: 'Remove Draft', icon: 'trash', destructive: true },
        ]),
      );

      const btn = document.createElement('fx-button');
      btn.setAttribute('variant', 'primary');
      btn.textContent = 'Open Action Sheet';
      btn.addEventListener('click', () => sheet.setAttribute('open', ''));

      stage.append(btn, sheet);
    },
  },
  {
    tag: 'fx-pull-to-refresh',
    title: 'Pull To Refresh',
    tier: 'Molecules & Controls',
    category: 'Mobile & Touch',
    summary: 'Rubber-band overscroll refresh container with spring return and accessible trigger.',
    subpath: 'mason/mobile',
    storybookId: 'molecules-pulltorefresh--feed-refresh',
    htmlSnippet: '<fx-pull-to-refresh><fx-list variant="inset"></fx-list></fx-pull-to-refresh>',
    mount(stage) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;width:min(420px, 100%);';

      const ptr = document.createElement('fx-pull-to-refresh');
      ptr.style.cssText =
        'height:200px;border:1px solid var(--fx-border);border-radius:var(--fx-radius-md);';

      const btn = document.createElement('fx-button');
      btn.setAttribute('size', 'sm');
      btn.setAttribute('variant', 'secondary');
      btn.textContent = 'Simulate Refresh';
      btn.addEventListener('click', () => ptr.triggerRefresh());

      ptr.addEventListener('fx-refresh', () => {
        setTimeout(() => ptr.complete(), 650);
      });

      const list = document.createElement('fx-list');
      list.setAttribute('variant', 'plain');
      for (const title of ['Deploy succeeded', 'PR #42 merged', 'Tokens synced']) {
        const item = document.createElement('fx-list-item');
        item.setAttribute('heading', title);
        item.setAttribute('icon', 'check');
        list.append(item);
      }
      ptr.append(list);
      wrap.append(btn, ptr);
      stage.append(wrap);
    },
  },
  {
    tag: 'fx-popover',
    title: 'Popover',
    tier: 'Molecules & Controls',
    category: 'Overlays',
    summary: 'Anchored interactive popover with smart viewport flip, optional arrow, and Esc/outside dismiss.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-popover--default',
    htmlSnippet: '<fx-popover heading="Quick Edit" arrow><fx-button slot="trigger">Open Popover</fx-button><p>Popover body</p></fx-popover>',
    mount(stage) {
      const pop = document.createElement('fx-popover');
      pop.setAttribute('heading', 'Quick Edit');
      pop.setAttribute('placement', 'bottom-start');
      pop.setAttribute('arrow', '');

      const trigger = document.createElement('fx-button');
      trigger.setAttribute('slot', 'trigger');
      trigger.setAttribute('variant', 'secondary');
      trigger.textContent = 'Open Popover';

      const body = document.createElement('div');
      body.style.cssText = 'display:flex;flex-direction:column;gap:10px;min-width:210px;';
      const input = document.createElement('fx-input');
      input.setAttribute('label', 'Environment');
      input.setAttribute('value', 'production');
      const save = document.createElement('fx-button');
      save.setAttribute('variant', 'primary');
      save.setAttribute('size', 'sm');
      save.textContent = 'Apply';
      save.addEventListener('click', () => {
        pop.removeAttribute('open');
        toast.show({ title: 'Popover saved', variant: 'success' });
      });
      body.append(input, save);

      pop.append(trigger, body);
      stage.append(pop);
    },
  },
  {
    tag: 'fx-select',
    title: 'Select',
    tier: 'Molecules & Controls',
    category: 'Forms & Pickers',
    summary: 'Single-select dropdown with grouped options, descriptions, icons, and adaptive mobile bottom sheet.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-select--default',
    htmlSnippet: '<fx-select label="Model" placeholder="Choose a model..."></fx-select>',
    mount(stage) {
      const sel = document.createElement('fx-select') as FxSelect;
      sel.setAttribute('label', 'AI Model');
      sel.setAttribute('placeholder', 'Select model...');
      sel.setAttribute('value', 'gemini-pro');
      sel.style.width = 'min(320px, 100%)';
      sel.options = [
        { value: 'gemini-pro', label: 'Gemini Pro', description: 'Long-context reasoning', group: 'Google' },
        { value: 'gemini-flash', label: 'Gemini Flash', description: 'Low-latency execution', group: 'Google' },
        { value: 'sonnet', label: 'Claude Sonnet', description: 'Balanced speed & quality', group: 'Anthropic' },
      ];
      stage.append(sel);
    },
  },
  {
    tag: 'fx-confirm-dialog',
    title: 'Confirm Dialog',
    tier: 'Molecules & Controls',
    category: 'Overlays',
    summary: 'Promise-based confirmation dialog (`confirmDialog()`) with danger/warning variants and type-to-confirm guard.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-confirm-dialog--default',
    htmlSnippet: '<fx-confirm-dialog heading="Delete workspace" variant="danger" confirm-text="DELETE"></fx-confirm-dialog>',
    mount(stage) {
      const rowWrap = row();
      const defaultBtn = document.createElement('fx-button');
      defaultBtn.setAttribute('variant', 'secondary');
      defaultBtn.textContent = 'Open Confirm';
      defaultBtn.addEventListener('click', async () => {
        const ok = await confirmDialog({
          heading: 'Publish release v1.3.0?',
          message: 'All 123 components and 5 templates will be tagged.',
          confirmLabel: 'Publish',
        });
        toast.show({ title: ok ? 'Confirmed' : 'Cancelled', variant: ok ? 'success' : 'info' });
      });

      const dangerBtn = document.createElement('fx-button');
      dangerBtn.setAttribute('variant', 'danger');
      dangerBtn.textContent = 'Danger (Type DELETE)';
      dangerBtn.addEventListener('click', async () => {
        const ok = await confirmDialog({
          heading: 'Delete workspace',
          message: 'Type DELETE to confirm permanent removal.',
          variant: 'danger',
          confirmText: 'DELETE',
          confirmLabel: 'Delete forever',
        });
        toast.show({ title: ok ? 'Deleted' : 'Cancelled', variant: ok ? 'danger' : 'info' });
      });

      rowWrap.append(defaultBtn, dangerBtn);
      stage.append(rowWrap);
    },
  },
  {
    tag: 'fx-description-list',
    title: 'Description List',
    tier: 'Molecules & Controls',
    category: 'Data Display',
    summary: 'Structured key-value metadata grid with horizontal/vertical layouts, badges, links, and copyable values.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-descriptionlist--default',
    htmlSnippet: '<fx-description-list bordered columns="2"></fx-description-list>',
    mount(stage) {
      const dl = document.createElement('fx-description-list');
      dl.setAttribute('bordered', '');
      dl.setAttribute('columns', '2');
      dl.style.width = '100%';
      dl.setAttribute(
        'items',
        JSON.stringify([
          { term: 'Release', value: 'v1.3.0', badge: 'Latest', badgeVariant: 'success' },
          { term: 'API Key', value: 'msn_live_98a4f2c1e0b7', mono: true, copyable: true },
          { term: 'Registry', value: '123 custom elements' },
          { term: 'Docs', value: 'mason.dev', href: '#/overview' },
        ]),
      );
      stage.append(dl);
    },
  },
  {
    tag: 'fx-bulk-bar',
    title: 'Bulk Bar',
    tier: 'Molecules & Controls',
    category: 'Data Display',
    summary: 'Floating or inline multi-select action bar with spring entrance, live item count, and clear/action events.',
    subpath: 'mason/dashboard',
    storybookId: 'molecules-bulkbar--default',
    htmlSnippet: '<fx-bulk-bar position="inline" count="3"></fx-bulk-bar>',
    mount(stage) {
      const wrap = document.createElement('div');
      wrap.style.cssText =
        'width:100%;max-width:100%;min-width:0;display:flex;flex-direction:column;gap:12px;';

      const bar = document.createElement('fx-bulk-bar') as FxBulkBar;
      bar.position = 'inline';
      bar.count = 3;
      bar.actions = [
        { id: 'assign', label: 'Assign', icon: 'user', variant: 'accent' },
        { id: 'export', label: 'Export', icon: 'download' },
        { id: 'delete', label: 'Delete', icon: 'trash', variant: 'danger' },
      ];

      const resetBtn = document.createElement('fx-button');
      resetBtn.setAttribute('size', 'sm');
      resetBtn.setAttribute('variant', 'secondary');
      resetBtn.textContent = 'Toggle Selection (3)';
      resetBtn.addEventListener('click', () => {
        bar.count = bar.count > 0 ? 0 : 3;
      });

      bar.addEventListener('fx-clear', () => {
        bar.count = 0;
      });
      bar.addEventListener('fx-action', (ev) => {
        const id = (ev as CustomEvent<{ actionId?: string }>).detail?.actionId ?? 'action';
        toast.show({ title: `Bulk action: ${id}`, variant: 'info' });
      });

      wrap.append(resetBtn, bar);
      stage.append(wrap);
    },
  },
];
