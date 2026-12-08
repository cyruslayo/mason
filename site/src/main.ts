import 'mason/tokens.css';
import './styles.css';

import { fxTransition, registerAll, registerLucideLibrary, toast } from 'mason';
import iconManifest from 'mason/icons/manifest';

import { BY_TAG, BY_TIER, CATALOG, TIER_META, TIER_ORDER, type ComponentMeta } from './catalog';
import { PAGE_TEMPLATES, TEMPLATE_BY_SLUG, type PageTemplateMeta } from './templates';

registerAll();
registerLucideLibrary();

const ACCENTS: ReadonlyArray<{ hex: string; onAccent: string; label: string }> = [
  { hex: '#4f46e5', onAccent: '#ffffff', label: 'Indigo' },
  { hex: '#047857', onAccent: '#ffffff', label: 'Emerald' },
  { hex: '#dc2626', onAccent: '#ffffff', label: 'Vermilion' },
  { hex: '#f59e0b', onAccent: '#111214', label: 'Amber' },
  { hex: '#0e7490', onAccent: '#ffffff', label: 'Cyan' },
];

const AGENT_STATES = ['idle', 'thinking', 'streaming', 'updated', 'needs-approval'] as const;

type Route =
  | { kind: 'overview' }
  | { kind: 'icons' }
  | { kind: 'templates' }
  | { kind: 'template'; template: PageTemplateMeta }
  | { kind: 'component'; meta: ComponentMeta };

const parseRoute = (): Route => {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw || raw === 'overview') return { kind: 'overview' };
  if (raw === 'icons') return { kind: 'icons' };
  if (raw === 'templates') return { kind: 'templates' };
  if (raw.startsWith('templates/')) {
    const slug = raw.slice('templates/'.length);
    const template = TEMPLATE_BY_SLUG.get(slug);
    if (template) return { kind: 'template', template };
    return { kind: 'templates' };
  }
  const meta = BY_TAG.get(raw);
  if (meta) return { kind: 'component', meta };
  return { kind: 'overview' };
};

const navigateTo = (hashPath: string): void => {
  const target = hashPath.startsWith('#') ? hashPath : `#/${hashPath}`;
  if (window.location.hash === target) {
    renderRoute();
  } else {
    window.location.hash = target;
  }
};

const buildSidebarItems = (filterQuery: string) => {
  const q = filterQuery.trim().toLowerCase();
  const baseItems: Array<Record<string, unknown>> = [
    { id: 'overview', label: 'Overview', icon: 'home', href: '#/overview' },
    {
      id: 'icons',
      label: 'Icon Library',
      icon: 'sparkles',
      href: '#/icons',
      badge: String(
        iconManifest.core.length + iconManifest.brand.length + iconManifest.lucide.length,
      ),
    },
    {
      id: 'templates',
      label: 'Page Templates',
      icon: 'layout',
      href: '#/templates',
      badge: String(PAGE_TEMPLATES.length),
    },
  ];

  for (const tier of TIER_ORDER) {
    const matches = BY_TIER[tier].filter(
      (c) =>
        !q ||
        c.tag.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q),
    );
    if (matches.length === 0) continue;
    baseItems.push({
      id: `tier-${tier}`,
      label: `${tier} (${BY_TIER[tier].length})`,
      icon: tier === 'Atoms' ? 'atom' : tier === 'Sections' ? 'layout' : 'layers',
      children: matches.map((c) => ({
        id: c.tag,
        label: c.title,
        href: `#/${c.tag}`,
      })),
    });
  }
  return baseItems;
};

const appRoot = document.getElementById('app');
if (!appRoot) throw new Error('#app mount missing');

// Toast stack
const toastStack = document.createElement('fx-toast-stack');
toastStack.setAttribute('position', 'bottom-right');

// Command palette
const palette = document.createElement('fx-command-palette');
palette.setAttribute('hotkey', 'k');
palette.setAttribute('placeholder', 'Search 123 components, 5 templates, or icons...');
palette.setAttribute(
  'items',
  JSON.stringify([
    {
      id: 'route:overview',
      label: 'Overview',
      group: 'Navigation',
      description: 'Explorer home & 4-tier bento showcase',
      icon: 'home',
      keywords: 'home start summary',
    },
    {
      id: 'route:templates',
      label: 'Page Templates (5)',
      group: 'Navigation',
      description: 'Copy-ready full page compositions for SaaS, Mobile PWA, Settings, Auth & AI',
      icon: 'layout',
      keywords: 'templates pages saas mobile settings auth ai workspace',
    },
    ...PAGE_TEMPLATES.map((t) => ({
      id: `template:${t.slug}`,
      label: `${t.title} (Template)`,
      group: 'Page Templates',
      description: t.summary,
      icon: 'layout',
      keywords: `${t.slug} ${t.title} ${t.category} ${t.tags.join(' ')}`,
    })),
    {
      id: 'route:icons',
      label: 'Icon Library (2,590)',
      group: 'Navigation',
      description: 'Browse 77 Core, 7 Brand, and 2,506 Lucide SVGs',
      icon: 'sparkles',
      keywords: 'icons lucide glyphs svg',
    },
    {
      id: 'route:studio',
      label: 'Open Agent Studio (Live A2UI Demo)',
      group: 'Navigation',
      description: 'Interactive browser-mock A2UI v0.9.1 SSE studio at ./studio/',
      icon: 'sparkles',
      keywords: 'studio agent a2ui sse weaver demo',
    },
    {
      id: 'route:storybook',
      label: 'Open Full Storybook',
      group: 'Navigation',
      description: 'Launch 732 Storybook entries at ./storybook/',
      icon: 'external-link',
      keywords: 'storybook docs',
    },
    ...CATALOG.map((c) => ({
      id: `tag:${c.tag}`,
      label: `${c.title} (<${c.tag}>)`,
      group: c.tier,
      description: c.summary,
      icon: 'box',
      keywords: `${c.tag} ${c.title} ${c.tier} ${c.category} ${c.subpath}`,
    })),
  ]),
);

palette.addEventListener('fx-select', (ev: Event) => {
  const detail = (ev as CustomEvent<{ item?: { id?: string } }>).detail;
  const id = detail?.item?.id ?? '';
  if (id === 'route:overview') navigateTo('overview');
  else if (id === 'route:icons') navigateTo('icons');
  else if (id === 'route:templates') navigateTo('templates');
  else if (id.startsWith('template:')) navigateTo(`templates/${id.slice(9)}`);
  else if (id === 'route:studio') window.location.href = './studio/';
  else if (id === 'route:storybook') window.open('./storybook/', '_blank', 'noopener');
  else if (id.startsWith('tag:')) navigateTo(id.slice(4));
});

// Top Navbar
const navbar = document.createElement('fx-navbar');
navbar.setAttribute('sticky', '');
navbar.setAttribute('bordered', '');

const brandLink = document.createElement('a');
brandLink.slot = 'brand';
brandLink.href = '#/overview';
brandLink.className = 'explorer-brand';

const brandIcon = document.createElement('fx-icon');
brandIcon.setAttribute('name', 'lucide:sparkles');
brandIcon.setAttribute('size', 'md');

const brandText = document.createElement('span');
brandText.textContent = 'Mason';

const versionBadge = document.createElement('fx-badge');
versionBadge.setAttribute('variant', 'accent');
versionBadge.textContent = 'v1.3.0';

brandLink.append(brandIcon, brandText, versionBadge);

const navActions = document.createElement('div');
navActions.slot = 'actions';
navActions.className = 'explorer-nav-actions';

const searchBtn = document.createElement('button');
searchBtn.type = 'button';
searchBtn.className = 'search-trigger';
searchBtn.setAttribute('aria-label', 'Open command palette');
const searchIcon = document.createElement('fx-icon');
searchIcon.setAttribute('name', 'lucide:search');
searchIcon.setAttribute('size', 'sm');
const searchText = document.createElement('span');
searchText.textContent = 'Search';
const searchKbd = document.createElement('fx-kbd');
searchKbd.setAttribute('size', 'sm');
searchKbd.textContent = '⌘K';
searchBtn.append(searchIcon, searchText, searchKbd);
searchBtn.addEventListener('click', () => palette.setAttribute('open', ''));

let activeAccent = ACCENTS[0].hex;
document.documentElement.style.setProperty('--fx-accent', ACCENTS[0].hex);
document.documentElement.style.setProperty('--fx-on-accent', ACCENTS[0].onAccent);
const swatchButtons: HTMLButtonElement[] = [];

const syncSwatchState = (): void => {
  for (const btn of swatchButtons) {
    btn.setAttribute('aria-pressed', btn.dataset.hex === activeAccent ? 'true' : 'false');
  }
};

const applyAccent = (hex: string, onAccent: string): void => {
  activeAccent = hex;
  fxTransition(() => {
    document.documentElement.style.setProperty('--fx-accent', hex);
    document.documentElement.style.setProperty('--fx-on-accent', onAccent);
    syncSwatchState();
  });
};

const createSwatchGroup = (): HTMLDivElement => {
  const bar = document.createElement('div');
  bar.className = 'accent-swatches';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Accent color');

  for (const { hex, onAccent, label } of ACCENTS) {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'accent-swatch';
    sw.dataset.hex = hex;
    sw.title = `${label} (${hex})`;
    sw.setAttribute('aria-label', `Accent ${label}`);

    const dot = document.createElement('span');
    dot.className = 'accent-swatch-dot';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.background = hex;
    sw.append(dot);

    sw.addEventListener('click', () => applyAccent(hex, onAccent));
    swatchButtons.push(sw);
    bar.append(sw);
  }
  return bar;
};

const swatchBar = createSwatchGroup();
syncSwatchState();

// Theme toggle
const themeBtn = document.createElement('fx-icon-button');
themeBtn.setAttribute('variant', 'secondary');
themeBtn.setAttribute('size', 'md');
themeBtn.setAttribute('label', 'Toggle theme');
const themeIcon = document.createElement('fx-icon');
themeIcon.setAttribute('name', 'lucide:sun');
themeIcon.setAttribute('size', 'sm');
themeBtn.append(themeIcon);

const mobileThemeBtn = document.createElement('fx-button');
mobileThemeBtn.setAttribute('variant', 'secondary');
mobileThemeBtn.setAttribute('size', 'sm');
mobileThemeBtn.className = 'mobile-theme-btn';

const syncThemeIcon = (): void => {
  const isDark = (document.documentElement.dataset.theme ?? 'dark') === 'dark';
  themeIcon.setAttribute('name', isDark ? 'lucide:sun' : 'lucide:moon');
  themeBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  mobileThemeBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  mobileThemeBtn.textContent = isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme';
};
syncThemeIcon();

const toggleTheme = (): void => {
  const next = (document.documentElement.dataset.theme ?? 'dark') === 'dark' ? 'light' : 'dark';
  fxTransition(() => {
    document.documentElement.dataset.theme = next;
    syncThemeIcon();
  });
};

themeBtn.addEventListener('click', toggleTheme);
mobileThemeBtn.addEventListener('click', toggleTheme);

// Agent Studio + Storybook links
const studioNavLink = document.createElement('a');
studioNavLink.className = 'storybook-nav-link';
studioNavLink.href = './studio/';
studioNavLink.textContent = 'Agent Studio ↗';

const sbNavLink = document.createElement('a');
sbNavLink.className = 'storybook-nav-link';
sbNavLink.href = './storybook/';
sbNavLink.textContent = 'Storybook ↗';

const mobileMenuBtn = document.createElement('fx-icon-button');
mobileMenuBtn.className = 'mobile-menu-btn';
mobileMenuBtn.setAttribute('variant', 'secondary');
mobileMenuBtn.setAttribute('size', 'md');
mobileMenuBtn.setAttribute('label', 'Open navigation');
const mobileMenuIcon = document.createElement('fx-icon');
mobileMenuIcon.setAttribute('name', 'lucide:menu');
mobileMenuIcon.setAttribute('size', 'sm');
mobileMenuBtn.append(mobileMenuIcon);

navActions.append(searchBtn, swatchBar, themeBtn, studioNavLink, sbNavLink, mobileMenuBtn);
navbar.append(brandLink, navActions);

// Shell + Sidebar + Main
const shell = document.createElement('div');
shell.className = 'explorer-shell';

const sidebar = document.createElement('fx-sidebar');
sidebar.className = 'explorer-sidebar';
sidebar.setAttribute('collapsible', '');
sidebar.setAttribute('items', JSON.stringify(buildSidebarItems('')));

const sidebarFilterWrap = document.createElement('div');
sidebarFilterWrap.slot = 'header';
sidebarFilterWrap.className = 'sidebar-filter';
const sidebarSearch = document.createElement('fx-search-input');
sidebarSearch.setAttribute('placeholder', 'Filter components...');
sidebarSearch.setAttribute('clearable', '');
sidebarFilterWrap.append(sidebarSearch);
sidebar.append(sidebarFilterWrap);

sidebarSearch.addEventListener('fx-input', (ev: Event) => {
  const value = (ev as CustomEvent<{ value?: string }>).detail?.value ?? '';
  sidebar.setAttribute('items', JSON.stringify(buildSidebarItems(value)));
});
sidebarSearch.addEventListener('fx-clear', () => {
  sidebar.setAttribute('items', JSON.stringify(buildSidebarItems('')));
});

sidebar.addEventListener('fx-navigate', (ev: Event) => {
  const detail = (ev as CustomEvent<{ item?: { id?: string; href?: string } }>).detail;
  const href = detail?.item?.href;
  if (href) {
    navigateTo(href);
    closeMobileDrawer();
  } else if (detail?.item?.id) {
    const id = detail.item.id;
    if (id === 'overview' || id === 'icons' || id === 'templates' || BY_TAG.has(id)) {
      navigateTo(id);
      closeMobileDrawer();
    }
  }
});

const sidebarMobileUtils = document.createElement('div');
sidebarMobileUtils.slot = 'footer';
sidebarMobileUtils.className = 'sidebar-mobile-utils';
const mobileSwatchBar = createSwatchGroup();
syncSwatchState();
const mobileStudioLink = document.createElement('a');
mobileStudioLink.className = 'storybook-nav-link';
mobileStudioLink.href = './studio/';
mobileStudioLink.textContent = 'Agent Studio ↗';
const mobileSbLink = document.createElement('a');
mobileSbLink.className = 'storybook-nav-link';
mobileSbLink.href = './storybook/';
mobileSbLink.textContent = 'Storybook ↗';
sidebarMobileUtils.append(mobileSwatchBar, mobileThemeBtn, mobileStudioLink, mobileSbLink);
sidebar.append(sidebarMobileUtils);

const main = document.createElement('main');
main.id = 'main-content';
main.tabIndex = -1;
main.className = 'explorer-main';

shell.append(sidebar, main);
const mobileNavDrawer = document.createElement('fx-drawer');
mobileNavDrawer.className = 'mobile-nav-drawer';
mobileNavDrawer.setAttribute('side', 'left');
mobileNavDrawer.setAttribute('size', 'sm');
mobileNavDrawer.setAttribute('heading', 'Mason Explorer');

const closeMobileDrawer = (): void => {
  mobileNavDrawer.removeAttribute('open');
};

mobileMenuBtn.addEventListener('click', () => {
  mobileNavDrawer.setAttribute('open', '');
});

mobileStudioLink.addEventListener('click', closeMobileDrawer);
mobileSbLink.addEventListener('click', closeMobileDrawer);

const explorerMobileMq = window.matchMedia('(max-width: 860px)');
const syncSidebarPlacement = (): void => {
  if (explorerMobileMq.matches) {
    if (sidebar.parentElement !== mobileNavDrawer) {
      mobileNavDrawer.append(sidebar);
    }
  } else {
    closeMobileDrawer();
    if (sidebar.parentElement !== shell) {
      shell.prepend(sidebar);
    }
  }
};
syncSidebarPlacement();
explorerMobileMq.addEventListener('change', syncSidebarPlacement);

appRoot.append(navbar, shell, mobileNavDrawer, palette, toastStack);

let activeCleanup: (() => void) | null = null;

const clearMain = (): void => {
  if (activeCleanup) {
    try {
      activeCleanup();
    } catch {
      // Ignore transient unmount races during rapid route switches.
    }
    activeCleanup = null;
  }
  main.replaceChildren();
};

const renderOverview = (): void => {
  document.title = 'Mason — Component Explorer';
  sidebar.setAttribute('active', 'overview');

  const hero = document.createElement('fx-shader-surface');
  hero.className = 'overview-hero';
  hero.setAttribute('variant', 'aurora-pulse');
  hero.setAttribute('interactive', '');
  hero.setAttribute('radius', 'lg');

  const heroInner = document.createElement('div');
  heroInner.className = 'overview-hero-inner';

  const eyebrow = document.createElement('div');
  eyebrow.className = 'overview-eyebrow';
  const b1 = document.createElement('fx-badge');
  b1.setAttribute('variant', 'accent');
  b1.setAttribute('dot', '');
  b1.textContent = 'Mason v1.3.0';
  const b2 = document.createElement('fx-badge');
  b2.setAttribute('variant', 'neutral');
  b2.textContent = 'Zero Runtime Deps';
  eyebrow.append(b1, b2);

  const title = document.createElement('h1');
  title.className = 'overview-title';
  title.textContent = 'Precision Darkroom + Kinetic Web Components';

  const subtitle = document.createElement('p');
  subtitle.className = 'overview-subtitle';
  subtitle.textContent =
    'Explore all 123 framework-free <fx-*> Custom Elements, 5 copy-ready Page Templates, 2,590 self-hosted icons, OKLCH optical theming, and A2UI agent-state primitives.';

  const actions = document.createElement('div');
  actions.className = 'overview-actions';

  const exploreBtn = document.createElement('fx-button');
  exploreBtn.setAttribute('variant', 'primary');
  exploreBtn.setAttribute('magnetic', '');
  exploreBtn.textContent = 'Explore Components';
  exploreBtn.addEventListener('click', () => navigateTo('fx-button'));

  const templatesBtn = document.createElement('fx-button');
  templatesBtn.setAttribute('variant', 'secondary');
  templatesBtn.textContent = 'Browse 5 Templates';
  templatesBtn.addEventListener('click', () => navigateTo('templates'));

  const studioHeroBtn = document.createElement('fx-button');
  studioHeroBtn.setAttribute('variant', 'secondary');
  studioHeroBtn.textContent = 'Agent Studio ↗';
  studioHeroBtn.addEventListener('click', () => {
    window.location.href = './studio/';
  });

  const sbBtn = document.createElement('fx-button');
  sbBtn.setAttribute('variant', 'secondary');
  sbBtn.textContent = 'Open Full Storybook ↗';
  sbBtn.addEventListener('click', () => window.open('./storybook/', '_blank', 'noopener'));

  const iconsBtn = document.createElement('fx-button');
  iconsBtn.setAttribute('variant', 'ghost');
  iconsBtn.textContent = 'Browse 2,590 Icons';
  iconsBtn.addEventListener('click', () => navigateTo('icons'));

  actions.append(exploreBtn, templatesBtn, studioHeroBtn, sbBtn, iconsBtn);

  const stats = document.createElement('div');
  stats.className = 'overview-stats';
  for (const [val, lbl] of [
    ['123', 'Components'],
    ['5', 'Page Templates'],
    ['2,590', 'Icons'],
    ['11', 'Subpath Exports'],
  ]) {
    const pill = document.createElement('div');
    pill.className = 'stat-pill';
    const v = document.createElement('span');
    v.className = 'stat-pill-value';
    v.textContent = val;
    const l = document.createElement('span');
    l.className = 'stat-pill-label';
    l.textContent = lbl;
    pill.append(v, l);
    stats.append(pill);
  }

  heroInner.append(eyebrow, title, subtitle, actions, stats);
  hero.append(heroInner);

  const sectionHeader = document.createElement('fx-section-header');
  sectionHeader.setAttribute('eyebrow', 'Architecture');
  sectionHeader.setAttribute('title', '4 Atomic Tiers');
  sectionHeader.setAttribute('description', 'Every tile below mounts live <fx-*> primitives from this build.');
  sectionHeader.setAttribute('badge', '123 elements');

  const bento = document.createElement('fx-bento-grid');
  bento.className = 'tier-bento';
  bento.setAttribute('columns', '2');
  bento.setAttribute('spotlight', '');

  const tileConfigs: Array<{
    tier: (typeof TIER_ORDER)[number];
    firstTag: string;
    buildPreview: () => HTMLElement;
  }> = [
    {
      tier: 'Atoms',
      firstTag: 'fx-button',
      buildPreview: () => {
        const sc = document.createElement('fx-stat-card');
        sc.setAttribute('label', 'Atom Primitives');
        sc.setAttribute('value', '38');
        sc.setAttribute('delta', '+1 FAB');
        sc.setAttribute('trend', 'up');
        return sc;
      },
    },
    {
      tier: 'Molecules & Controls',
      firstTag: 'fx-tabs',
      buildPreview: () => {
        const tabs = document.createElement('fx-tabs');
        tabs.setAttribute('variant', 'segmented');
        tabs.setAttribute('value', 'tokens');
        tabs.setAttribute(
          'items',
          JSON.stringify([
            { value: 'tokens', label: 'Tokens' },
            { value: 'springs', label: 'Springs' },
            { value: 'a2ui', label: 'A2UI' },
          ]),
        );
        return tabs;
      },
    },
    {
      tier: 'Organisms',
      firstTag: 'fx-chart',
      buildPreview: () => {
        const chart = document.createElement('fx-chart');
        chart.setAttribute('type', 'bar');
        chart.setAttribute('height', '140');
        chart.setAttribute('show-grid', '');
        chart.setAttribute(
          'series',
          JSON.stringify([
            {
              name: 'Tags',
              data: [
                { label: 'Atoms', value: 38 },
                { label: 'Mol', value: 47 },
                { label: 'Org', value: 21 },
                { label: 'Sec', value: 17 },
              ],
            },
          ]),
        );
        return chart;
      },
    },
    {
      tier: 'Sections',
      firstTag: 'fx-hero',
      buildPreview: () => {
        const pc = document.createElement('fx-payment-card');
        pc.setAttribute('holder', 'MASON UI');
        pc.setAttribute('number', '4242 0108 2026 1100');
        pc.setAttribute('expiry', '12/29');
        pc.setAttribute('masked', '');
        return pc;
      },
    },
  ];

  for (const cfg of tileConfigs) {
    const info = TIER_META[cfg.tier];
    const tile = document.createElement('fx-bento-tile');
    tile.setAttribute('eyebrow', `${BY_TIER[cfg.tier].length} components`);
    tile.setAttribute('title', info.label);
    tile.setAttribute('description', info.summary);
    tile.setAttribute('interactive', '');

    const preview = document.createElement('div');
    preview.className = 'tile-preview';
    preview.append(cfg.buildPreview());

    const linkRow = document.createElement('div');
    linkRow.className = 'tile-link-row';
    const openBtn = document.createElement('fx-button');
    openBtn.setAttribute('size', 'sm');
    openBtn.setAttribute('variant', 'secondary');
    openBtn.textContent = `Browse ${info.label} →`;
    openBtn.addEventListener('click', () => navigateTo(cfg.firstTag));
    linkRow.append(openBtn);
    preview.append(linkRow);

    tile.append(preview);
    bento.append(tile);
  }

  main.append(hero, sectionHeader, bento);
};

const renderComponentDetail = (meta: ComponentMeta): void => {
  document.title = `${meta.title} (<${meta.tag}>) — Mason Explorer`;
  sidebar.setAttribute('active', meta.tag);

  // Header
  const header = document.createElement('div');
  header.className = 'detail-header';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'detail-title-wrap';

  const badges = document.createElement('div');
  badges.className = 'detail-badges';
  const tierBadge = document.createElement('fx-badge');
  tierBadge.setAttribute('variant', 'neutral');
  tierBadge.textContent = meta.tier;
  const subBadge = document.createElement('fx-badge');
  subBadge.setAttribute('variant', 'accent');
  subBadge.textContent = meta.subpath;
  const tagCode = document.createElement('fx-code');
  tagCode.setAttribute('copyable', '');
  tagCode.textContent = `<${meta.tag}>`;
  badges.append(tierBadge, subBadge, tagCode);

  const h1 = document.createElement('h1');
  h1.className = 'detail-title';
  h1.textContent = meta.title;

  const summary = document.createElement('p');
  summary.className = 'detail-summary';
  summary.textContent = meta.summary;

  titleWrap.append(badges, h1, summary);

  const sbLink = document.createElement('a');
  sbLink.className = 'storybook-nav-link';
  sbLink.href = `./storybook/?path=/story/${meta.storybookId}`;
  sbLink.target = '_blank';
  sbLink.rel = 'noopener';
  sbLink.textContent = 'Open in Storybook ↗';

  header.append(titleWrap, sbLink);

  // Stage toolbar
  const toolbar = document.createElement('div');
  toolbar.className = 'stage-toolbar';

  const vpGroupWrap = document.createElement('div');
  vpGroupWrap.className = 'stage-toolbar-group';
  const vpLabel = document.createElement('span');
  vpLabel.className = 'toolbar-label';
  vpLabel.textContent = 'Viewport';

  const vpGroup = document.createElement('fx-button-group');
  vpGroup.setAttribute('selection', 'single');
  vpGroup.setAttribute('size', 'sm');
  vpGroup.setAttribute('value', 'full');
  vpGroup.setAttribute(
    'items',
    JSON.stringify([
      { value: 'full', label: 'Full' },
      { value: '768px', label: '768px' },
      { value: '390px', label: '390px' },
    ]),
  );
  vpGroupWrap.append(vpLabel, vpGroup);
  toolbar.append(vpGroupWrap);

  // Preview frame
  const stageOuter = document.createElement('div');
  stageOuter.className = 'preview-stage-outer';

  const stageFrame = document.createElement('div');
  stageFrame.className = 'preview-stage-frame';

  const stageSurface = document.createElement('fx-surface');
  stageSurface.className = 'preview-stage-surface';
  stageSurface.setAttribute('elevation', '1');
  stageSurface.setAttribute('radius', 'lg');
  stageSurface.setAttribute('bordered', '');

  const stageInner = document.createElement('div');
  stageInner.className = 'preview-stage-inner';
  stageSurface.append(stageInner);
  stageFrame.append(stageSurface);
  stageOuter.append(stageFrame);

  const cleanup = meta.mount(stageInner);
  if (typeof cleanup === 'function') {
    activeCleanup = cleanup;
  }

  vpGroup.addEventListener('fx-change', (ev: Event) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value ?? 'full';
    stageFrame.style.maxWidth = val === 'full' ? '100%' : val;
  });

  if (meta.hasAgentState) {
    const agentWrap = document.createElement('div');
    agentWrap.className = 'stage-toolbar-group';
    const agentLabel = document.createElement('span');
    agentLabel.className = 'toolbar-label';
    agentLabel.textContent = 'agent-state';

    const agentGroup = document.createElement('fx-button-group');
    agentGroup.setAttribute('selection', 'single');
    agentGroup.setAttribute('size', 'sm');
    agentGroup.setAttribute('value', 'idle');
    agentGroup.setAttribute(
      'items',
      JSON.stringify(AGENT_STATES.map((s) => ({ value: s, label: s }))),
    );
    agentGroup.addEventListener('fx-change', (ev: Event) => {
      const nextState = (ev as CustomEvent<{ value?: string }>).detail?.value ?? 'idle';
      const targetEl = stageInner.querySelector(meta.tag);
      if (targetEl) {
        targetEl.setAttribute('agent-state', nextState);
      }
    });
    agentWrap.append(agentLabel, agentGroup);
    toolbar.append(agentWrap);
  }

  // Code panel
  const codePanel = document.createElement('div');
  codePanel.className = 'code-panel';

  const codeTabs = document.createElement('fx-tabs');
  codeTabs.setAttribute('variant', 'segmented');
  codeTabs.setAttribute('value', 'html');
  codeTabs.setAttribute(
    'items',
    JSON.stringify([
      { value: 'html', label: 'HTML' },
      { value: 'esm', label: 'ESM Import' },
    ]),
  );

  const codeBody = document.createElement('div');
  codeBody.className = 'code-panel-body';

  const htmlBlock = document.createElement('fx-code-block');
  htmlBlock.setAttribute('language', 'html');
  htmlBlock.setAttribute('filename', `${meta.tag}.html`);
  htmlBlock.setAttribute('line-numbers', '');
  htmlBlock.setAttribute('code', meta.htmlSnippet);

  const esmBlock = document.createElement('fx-code-block');
  esmBlock.setAttribute('language', 'ts');
  esmBlock.setAttribute('filename', 'main.ts');
  esmBlock.setAttribute('line-numbers', '');
  esmBlock.setAttribute('code', meta.esmSnippet);
  esmBlock.hidden = true;

  codeTabs.addEventListener('fx-change', (ev: Event) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value ?? 'html';
    htmlBlock.hidden = val !== 'html';
    esmBlock.hidden = val !== 'esm';
  });

  codeBody.append(htmlBlock, esmBlock);
  codePanel.append(codeTabs, codeBody);

  // Prev / Next footer
  const idx = CATALOG.findIndex((c) => c.tag === meta.tag);
  const prev = idx > 0 ? CATALOG[idx - 1] : null;
  const next = idx < CATALOG.length - 1 ? CATALOG[idx + 1] : null;

  const footerNav = document.createElement('div');
  footerNav.className = 'detail-footer-nav';

  if (prev) {
    const prevBtn = document.createElement('fx-button');
    prevBtn.setAttribute('variant', 'ghost');
    prevBtn.textContent = `← ${prev.title}`;
    prevBtn.addEventListener('click', () => navigateTo(prev.tag));
    footerNav.append(prevBtn);
  } else {
    footerNav.append(document.createElement('span'));
  }

  if (next) {
    const nextBtn = document.createElement('fx-button');
    nextBtn.setAttribute('variant', 'ghost');
    nextBtn.textContent = `${next.title} →`;
    nextBtn.addEventListener('click', () => navigateTo(next.tag));
    footerNav.append(nextBtn);
  }

  main.append(header, toolbar, stageOuter, codePanel, footerNav);
};

const renderIcons = (): void => {
  document.title = 'Icon Library (2,590) — Mason Explorer';
  sidebar.setAttribute('active', 'icons');

  const header = document.createElement('fx-page-header');
  header.setAttribute('title', 'Icon Library');
  header.setAttribute(
    'description',
    '77 Core inline glyphs, 7 Brand marks, and 2,506 self-hosted Lucide SVGs resolved offline.',
  );
  header.setAttribute('badge', '2,590 icons');
  header.setAttribute('badge-variant', 'accent');
  header.setAttribute('bordered', '');

  let activeLib: 'core' | 'brand' | 'lucide' = 'lucide';
  let searchQuery = '';

  const toolbar = document.createElement('div');
  toolbar.className = 'icons-toolbar';

  const libTabs = document.createElement('fx-tabs');
  libTabs.setAttribute('variant', 'segmented');
  libTabs.setAttribute('value', 'lucide');
  libTabs.setAttribute(
    'items',
    JSON.stringify([
      { value: 'core', label: `Core (${iconManifest.core.length})` },
      { value: 'brand', label: `Brand (${iconManifest.brand.length})` },
      { value: 'lucide', label: `Lucide (${iconManifest.lucide.length})` },
    ]),
  );

  const controls = document.createElement('div');
  controls.className = 'icons-controls';

  const search = document.createElement('fx-search-input');
  search.setAttribute('placeholder', 'Filter icons (e.g. rocket)...');
  search.setAttribute('clearable', '');
  search.style.width = 'min(240px, 100%)';

  const strokeSlider = document.createElement('fx-slider');
  strokeSlider.setAttribute('label', 'Stroke');
  strokeSlider.setAttribute('min', '1');
  strokeSlider.setAttribute('max', '2.5');
  strokeSlider.setAttribute('step', '0.25');
  strokeSlider.setAttribute('value', '1.5');
  strokeSlider.setAttribute('unit', 'px');
  strokeSlider.style.width = 'min(180px, 100%)';

  const countBadge = document.createElement('fx-badge');
  countBadge.setAttribute('variant', 'neutral');

  controls.append(search, strokeSlider, countBadge);
  toolbar.append(libTabs, controls);

  const grid = document.createElement('div');
  grid.className = 'icons-grid';

  const renderGrid = (): void => {
    grid.replaceChildren();
    const list =
      activeLib === 'core'
        ? iconManifest.core
        : activeLib === 'brand'
          ? iconManifest.brand
          : iconManifest.lucide;
    const q = searchQuery.trim().toLowerCase();
    const filtered = q ? list.filter((n) => n.toLowerCase().includes(q)) : list;
    const capped = filtered.slice(0, 120);

    countBadge.textContent =
      filtered.length > capped.length
        ? `Showing ${capped.length} of ${filtered.length}`
        : `${filtered.length} icons`;

    for (const rawName of capped) {
      const fullName =
        activeLib === 'core'
          ? rawName
          : activeLib === 'brand'
            ? `brand:${rawName}`
            : `lucide:${rawName}`;

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'icon-cell';
      cell.title = `<fx-icon name="${fullName}">`;

      const icon = document.createElement('fx-icon');
      icon.setAttribute('name', fullName);
      icon.setAttribute('size', 'lg');

      const label = document.createElement('span');
      label.className = 'icon-cell-name';
      label.textContent = rawName;

      cell.append(icon, label);
      cell.addEventListener('click', async () => {
        const snippet = `<fx-icon name="${fullName}"></fx-icon>`;
        try {
          await navigator.clipboard.writeText(snippet);
        } catch {
          // Clipboard may be unavailable in non-HTTPS contexts; toast still confirms selection.
        }
        toast.show({
          title: 'Copied icon snippet',
          description: snippet,
          variant: 'success',
        });
      });

      grid.append(cell);
    }
  };

  libTabs.addEventListener('fx-change', (ev: Event) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value;
    if (val === 'core' || val === 'brand' || val === 'lucide') {
      activeLib = val;
      renderGrid();
    }
  });

  search.addEventListener('fx-input', (ev: Event) => {
    searchQuery = (ev as CustomEvent<{ value?: string }>).detail?.value ?? '';
    renderGrid();
  });
  search.addEventListener('fx-clear', () => {
    searchQuery = '';
    renderGrid();
  });

  strokeSlider.addEventListener('fx-change', (ev: Event) => {
    const val = (ev as CustomEvent<{ value?: number }>).detail?.value;
    if (typeof val === 'number') {
      document.documentElement.style.setProperty('--fx-icon-stroke', String(val));
    }
  });

  renderGrid();
  main.append(header, toolbar, grid);
};

const renderTemplatesGallery = (): void => {
  document.title = 'Page Templates (5) — Mason Explorer';
  sidebar.setAttribute('active', 'templates');

  const header = document.createElement('fx-page-header');
  header.setAttribute('eyebrow', 'Copy-Ready Compositions');
  header.setAttribute('title', 'Page Templates');
  header.setAttribute(
    'description',
    '5 full-page compositions combining Mason v1.3.0 Desktop Power Primitives, Mobile PWA gestures, and A2UI agent surfaces.',
  );
  header.setAttribute('badge', '5 templates');
  header.setAttribute('badge-variant', 'accent');
  header.setAttribute('bordered', '');

  const grid = document.createElement('div');
  grid.className = 'templates-grid';

  for (const tpl of PAGE_TEMPLATES) {
    const card = document.createElement('fx-card');
    card.className = 'template-card';

    const inner = document.createElement('div');
    inner.className = 'template-card-inner';

    const topRow = document.createElement('div');
    topRow.className = 'detail-badges';
    const catBadge = document.createElement('fx-badge');
    catBadge.setAttribute('variant', 'accent');
    catBadge.textContent = tpl.category;
    const subBadge = document.createElement('fx-badge');
    subBadge.setAttribute('variant', 'neutral');
    subBadge.textContent = tpl.subpath;
    topRow.append(catBadge, subBadge);

    const h2 = document.createElement('h2');
    h2.className = 'template-card-title';
    h2.textContent = tpl.title;

    const desc = document.createElement('p');
    desc.className = 'template-card-summary';
    desc.textContent = tpl.summary;

    const tagRow = document.createElement('div');
    tagRow.className = 'template-tags';
    for (const tag of tpl.tags.slice(0, 6)) {
      const b = document.createElement('fx-badge');
      b.setAttribute('variant', 'neutral');
      b.textContent = `<${tag}>`;
      tagRow.append(b);
    }

    const actions = document.createElement('div');
    actions.className = 'template-card-actions';

    const openBtn = document.createElement('fx-button');
    openBtn.setAttribute('variant', 'primary');
    openBtn.setAttribute('size', 'sm');
    openBtn.textContent = 'Open Template →';
    openBtn.addEventListener('click', () => navigateTo(`templates/${tpl.slug}`));

    const sbLink = document.createElement('a');
    sbLink.className = 'storybook-nav-link';
    sbLink.href = `./storybook/?path=/story/${tpl.storybookId}`;
    sbLink.target = '_blank';
    sbLink.rel = 'noopener';
    sbLink.textContent = 'Open in Storybook ↗';

    actions.append(openBtn, sbLink);
    inner.append(topRow, h2, desc, tagRow, actions);
    card.append(inner);
    grid.append(card);
  }

  main.append(header, grid);
};

const renderTemplateDetail = (tpl: PageTemplateMeta): void => {
  document.title = `${tpl.title} — Mason Page Templates`;
  sidebar.setAttribute('active', 'templates');

  const header = document.createElement('div');
  header.className = 'detail-header';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'detail-title-wrap';

  const badges = document.createElement('div');
  badges.className = 'detail-badges';
  const catBadge = document.createElement('fx-badge');
  catBadge.setAttribute('variant', 'neutral');
  catBadge.textContent = tpl.category;
  const subBadge = document.createElement('fx-badge');
  subBadge.setAttribute('variant', 'accent');
  subBadge.textContent = tpl.subpath;
  const slugCode = document.createElement('fx-code');
  slugCode.setAttribute('copyable', '');
  slugCode.textContent = `#/templates/${tpl.slug}`;
  badges.append(catBadge, subBadge, slugCode);

  const h1 = document.createElement('h1');
  h1.className = 'detail-title';
  h1.textContent = tpl.title;

  const summary = document.createElement('p');
  summary.className = 'detail-summary';
  summary.textContent = tpl.summary;

  titleWrap.append(badges, h1, summary);

  const sbLink = document.createElement('a');
  sbLink.className = 'storybook-nav-link';
  sbLink.href = `./storybook/?path=/story/${tpl.storybookId}`;
  sbLink.target = '_blank';
  sbLink.rel = 'noopener';
  sbLink.textContent = 'Open in Storybook ↗';

  header.append(titleWrap, sbLink);

  const toolbar = document.createElement('div');
  toolbar.className = 'stage-toolbar';

  const vpGroupWrap = document.createElement('div');
  vpGroupWrap.className = 'stage-toolbar-group';
  const vpLabel = document.createElement('span');
  vpLabel.className = 'toolbar-label';
  vpLabel.textContent = 'Viewport';

  const vpGroup = document.createElement('fx-button-group');
  vpGroup.setAttribute('selection', 'single');
  vpGroup.setAttribute('size', 'sm');
  vpGroup.setAttribute('value', 'full');
  vpGroup.setAttribute(
    'items',
    JSON.stringify([
      { value: 'full', label: 'Full' },
      { value: '768px', label: '768px' },
      { value: '390px', label: '390px' },
    ]),
  );
  vpGroupWrap.append(vpLabel, vpGroup);

  const backBtn = document.createElement('fx-button');
  backBtn.setAttribute('variant', 'ghost');
  backBtn.setAttribute('size', 'sm');
  backBtn.textContent = '← All 5 Templates';
  backBtn.addEventListener('click', () => navigateTo('templates'));

  toolbar.append(vpGroupWrap, backBtn);

  const stageOuter = document.createElement('div');
  stageOuter.className = 'preview-stage-outer';
  const stageFrame = document.createElement('div');
  stageFrame.className = 'preview-stage-frame';
  const stageSurface = document.createElement('fx-surface');
  stageSurface.className = 'preview-stage-surface';
  stageSurface.setAttribute('elevation', '1');
  stageSurface.setAttribute('radius', 'lg');
  stageSurface.setAttribute('bordered', '');
  const stageInner = document.createElement('div');
  stageInner.className = 'preview-stage-inner';
  stageSurface.append(stageInner);
  stageFrame.append(stageSurface);
  stageOuter.append(stageFrame);

  tpl.mount(stageInner);

  vpGroup.addEventListener('fx-change', (ev: Event) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value ?? 'full';
    stageFrame.style.maxWidth = val === 'full' ? '100%' : val;
  });

  const codePanel = document.createElement('div');
  codePanel.className = 'code-panel';
  const codeTabs = document.createElement('fx-tabs');
  codeTabs.setAttribute('variant', 'segmented');
  codeTabs.setAttribute('value', 'html');
  codeTabs.setAttribute(
    'items',
    JSON.stringify([
      { value: 'html', label: 'HTML' },
      { value: 'esm', label: 'ESM Starter' },
    ]),
  );

  const codeBody = document.createElement('div');
  codeBody.className = 'code-panel-body';
  const htmlBlock = document.createElement('fx-code-block');
  htmlBlock.setAttribute('language', 'html');
  htmlBlock.setAttribute('filename', `${tpl.slug}.html`);
  htmlBlock.setAttribute('line-numbers', '');
  htmlBlock.setAttribute('code', tpl.htmlSnippet);

  const esmBlock = document.createElement('fx-code-block');
  esmBlock.setAttribute('language', 'ts');
  esmBlock.setAttribute('filename', 'main.ts');
  esmBlock.setAttribute('line-numbers', '');
  esmBlock.setAttribute('code', tpl.esmSnippet);
  esmBlock.hidden = true;

  codeTabs.addEventListener('fx-change', (ev: Event) => {
    const val = (ev as CustomEvent<{ value?: string }>).detail?.value ?? 'html';
    htmlBlock.hidden = val !== 'html';
    esmBlock.hidden = val !== 'esm';
  });

  codeBody.append(htmlBlock, esmBlock);
  codePanel.append(codeTabs, codeBody);

  const idx = PAGE_TEMPLATES.findIndex((t) => t.slug === tpl.slug);
  const prev = idx > 0 ? PAGE_TEMPLATES[idx - 1] : null;
  const next = idx < PAGE_TEMPLATES.length - 1 ? PAGE_TEMPLATES[idx + 1] : null;
  const footerNav = document.createElement('div');
  footerNav.className = 'detail-footer-nav';

  if (prev) {
    const prevBtn = document.createElement('fx-button');
    prevBtn.setAttribute('variant', 'ghost');
    prevBtn.textContent = `← ${prev.title}`;
    prevBtn.addEventListener('click', () => navigateTo(`templates/${prev.slug}`));
    footerNav.append(prevBtn);
  } else {
    footerNav.append(document.createElement('span'));
  }

  if (next) {
    const nextBtn = document.createElement('fx-button');
    nextBtn.setAttribute('variant', 'ghost');
    nextBtn.textContent = `${next.title} →`;
    nextBtn.addEventListener('click', () => navigateTo(`templates/${next.slug}`));
    footerNav.append(nextBtn);
  }

  main.append(header, toolbar, stageOuter, codePanel, footerNav);
};

function renderRoute(): void {
  clearMain();
  const route = parseRoute();
  if (route.kind === 'overview') renderOverview();
  else if (route.kind === 'icons') renderIcons();
  else if (route.kind === 'templates') renderTemplatesGallery();
  else if (route.kind === 'template') renderTemplateDetail(route.template);
  else renderComponentDetail(route.meta);
}

window.addEventListener('hashchange', renderRoute);
renderRoute();
