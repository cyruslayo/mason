import type { ComponentSpec } from './catalog-types';
import {
  DEMO_AVATAR_A,
  DEMO_AVATAR_B,
  DEMO_AVATAR_C,
  DEMO_COVER_1,
  DEMO_COVER_2,
  DEMO_COVER_3,
} from './demo-assets';

export const SECTION_SPECS: ComponentSpec[] = [
  {
    tag: 'fx-announcement-bar',
    title: 'Announcement Bar',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Top-of-page release banner with badge, message, CTA link, and dismiss button.',
    subpath: 'mason/sections',
    storybookId: 'sections-announcement-bar--default',
    htmlSnippet: '<fx-announcement-bar badge="v1.1.0" message="Component Explorer is live." cta-label="Explore" cta-href="#/overview"></fx-announcement-bar>',
    mount(stage) {
      const bar = document.createElement('fx-announcement-bar');
      bar.setAttribute('badge', 'v1.1.0');
      bar.setAttribute('message', 'Mason Component Explorer + Storybook now deploy together.');
      bar.setAttribute('cta-label', 'View Overview');
      bar.setAttribute('cta-href', '#/overview');
      bar.style.width = '100%';
      stage.append(bar);
    },
  },
  {
    tag: 'fx-article-layout',
    title: 'Article Layout',
    tier: 'Sections',
    category: 'Editorial',
    summary: 'Long-form editorial reader with cover art, author byline, TOC, and scroll progress.',
    subpath: 'mason/sections',
    storybookId: 'sections-article-layout--default',
    htmlSnippet: '<fx-article-layout title="Precision Darkroom" category="Architecture" read-time="4 min"></fx-article-layout>',
    mount(stage) {
      const al = document.createElement('fx-article-layout');
      al.setAttribute('title', 'Subpath-Safe Web Components');
      al.setAttribute('subtitle', 'How Mason resolves 2,506 offline Lucide SVGs under any GitHub Pages mount.');
      al.setAttribute('category', 'Architecture');
      al.setAttribute('date', 'Dec 7, 2026');
      al.setAttribute('read-time', '3 min');
      al.setAttribute('author-name', 'Cyrus Layo');
      al.setAttribute('author-role', 'Maintainer');
      al.setAttribute('author-avatar', DEMO_AVATAR_A);
      al.setAttribute('cover', DEMO_COVER_1);
      const p = document.createElement('p');
      p.textContent = 'Resolving ./icons/lucide against document.baseURI ensures both root and nested /mason/storybook/ deployments work identically.';
      al.append(p);
      al.style.width = '100%';
      stage.append(al);
    },
  },
  {
    tag: 'fx-blog-grid',
    title: 'Blog Grid',
    tier: 'Sections',
    category: 'Editorial',
    summary: 'Filterable editorial post grid with featured card and pagination.',
    subpath: 'mason/sections',
    storybookId: 'sections-blog-grid--default',
    htmlSnippet: '<fx-blog-grid eyebrow="Changelog" title="Latest Releases"></fx-blog-grid>',
    mount(stage) {
      const bg = document.createElement('fx-blog-grid');
      bg.setAttribute('eyebrow', 'Engineering');
      bg.setAttribute('title', 'Design System Notes');
      bg.setAttribute('columns', '2');
      bg.setAttribute(
        'posts',
        JSON.stringify([
          { id: '1', title: 'OKLCH Materiality', excerpt: 'Deriving glows and sheens from 3 base tokens.', category: 'Tokens', date: 'Dec 2026', cover: DEMO_COVER_1 },
          { id: '2', title: 'Interruptible Springs', excerpt: 'Velocity-preserving motion with GSAP.', category: 'Motion', date: 'Dec 2026', cover: DEMO_COVER_2 },
        ]),
      );
      bg.style.width = '100%';
      stage.append(bg);
    },
  },
  {
    tag: 'fx-cta-section',
    title: 'CTA Section',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Conversion band with accent glow, headline, and dual primary/secondary actions.',
    subpath: 'mason/sections',
    storybookId: 'sections-cta-section--accent-glow',
    htmlSnippet: '<fx-cta-section eyebrow="Ship Faster" title="Start with Mason" primary-label="Explore" primary-href="#/overview" variant="accent-glow"></fx-cta-section>',
    mount(stage) {
      const cta = document.createElement('fx-cta-section');
      cta.setAttribute('eyebrow', 'Ready to build');
      cta.setAttribute('title', '108 Web Components. Zero Runtime Bloat.');
      cta.setAttribute('description', 'Import only the subpath you need or explore every story in Storybook.');
      cta.setAttribute('primary-label', 'Open Storybook');
      cta.setAttribute('primary-href', './storybook/');
      cta.setAttribute('secondary-label', 'Browse Icons');
      cta.setAttribute('secondary-href', '#/icons');
      cta.setAttribute('variant', 'accent-glow');
      cta.style.width = '100%';
      stage.append(cta);
    },
  },
  {
    tag: 'fx-editorial-menu',
    title: 'Editorial Menu',
    tier: 'Sections',
    category: 'Navigation',
    summary: 'Full-screen editorial navigation overlay with primary links and metadata.',
    subpath: 'mason/sections',
    storybookId: 'sections-editorial-menu--default',
    htmlSnippet: '<fx-editorial-menu brand="Mason"></fx-editorial-menu>',
    mount(stage) {
      const menu = document.createElement('fx-editorial-menu');
      menu.setAttribute('brand', 'Mason v1.1.0');
      menu.setAttribute('meta-text', 'Precision Darkroom · 108 Components');
      menu.setAttribute(
        'items',
        JSON.stringify([
          { label: 'Overview', href: '#/overview', badge: 'Home' },
          { label: 'Icon Library', href: '#/icons', badge: '2,590' },
          { label: 'Storybook', href: './storybook/', badge: '732' },
        ]),
      );

      const trigger = document.createElement('fx-button');
      trigger.setAttribute('variant', 'secondary');
      trigger.textContent = 'Open Editorial Menu';
      trigger.addEventListener('click', () => menu.setAttribute('open', ''));

      stage.append(trigger, menu);
    },
  },
  {
    tag: 'fx-error-page',
    title: 'Error Page',
    tier: 'Sections',
    category: 'Templates',
    summary: 'Full-bleed or compact 404/500 error state with recovery actions.',
    subpath: 'mason/sections',
    storybookId: 'sections-error-page--not-found',
    htmlSnippet: '<fx-error-page code="404" title="Route not found" primary-label="Back to Overview" primary-href="#/overview" compact></fx-error-page>',
    mount(stage) {
      const ep = document.createElement('fx-error-page');
      ep.setAttribute('code', '404');
      ep.setAttribute('title', 'Component not found');
      ep.setAttribute('description', 'Use ⌘K to jump directly to any of the 108 registered tags.');
      ep.setAttribute('primary-label', 'Return to Overview');
      ep.setAttribute('primary-href', '#/overview');
      ep.setAttribute('compact', '');
      ep.style.width = '100%';
      stage.append(ep);
    },
  },
  {
    tag: 'fx-faq-section',
    title: 'FAQ Section',
    tier: 'Sections',
    category: 'Editorial',
    summary: 'Searchable FAQ accordion band with stacked or two-column layouts.',
    subpath: 'mason/sections',
    storybookId: 'sections-faq-section--stacked',
    htmlSnippet: '<fx-faq-section eyebrow="FAQ" title="Common Questions" searchable></fx-faq-section>',
    mount(stage) {
      const faq = document.createElement('fx-faq-section');
      faq.setAttribute('eyebrow', 'FAQ');
      faq.setAttribute('title', 'Frequently Asked Questions');
      faq.setAttribute('searchable', '');
      faq.setAttribute(
        'items',
        JSON.stringify([
          { question: 'Does Mason require React or Vue?', answer: 'No. Every element is a standard Web Component with Shadow DOM.' },
          { question: 'How are icons hosted?', answer: '2,506 Lucide SVGs are self-hosted offline and resolved relative to document.baseURI.' },
        ]),
      );
      faq.style.width = '100%';
      stage.append(faq);
    },
  },
  {
    tag: 'fx-feature-grid',
    title: 'Feature Grid',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Multi-column capability grid pairing `<fx-featured-icon>` with concise copy.',
    subpath: 'mason/sections',
    storybookId: 'sections-feature-grid--cards',
    htmlSnippet: '<fx-feature-grid eyebrow="Capabilities" title="Built for Speed" columns="3" variant="cards"></fx-feature-grid>',
    mount(stage) {
      const fg = document.createElement('fx-feature-grid');
      fg.setAttribute('eyebrow', 'Architecture');
      fg.setAttribute('title', 'Engineered for Production');
      fg.setAttribute('columns', '3');
      fg.setAttribute('variant', 'cards');
      fg.setAttribute(
        'items',
        JSON.stringify([
          { icon: 'lucide:zap', title: 'Zero Deps', description: 'Pure Custom Elements + GSAP motion.' },
          { icon: 'lucide:palette', title: 'OKLCH Tokens', description: 'One --fx-accent retunes the entire system.' },
          { icon: 'lucide:shield-check', title: 'Shadow DOM', description: 'Encapsulated styles with zero leakage.' },
        ]),
      );
      fg.style.width = '100%';
      stage.append(fg);
    },
  },
  {
    tag: 'fx-footer',
    title: 'Footer',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Multi-column site footer with brand block, link groups, social icons, and copyright.',
    subpath: 'mason/sections',
    storybookId: 'sections-footer--columns',
    htmlSnippet: '<fx-footer brand="Mason" tagline="Atomic Web Components." copyright="© 2026 Mason" bordered></fx-footer>',
    mount(stage) {
      const ft = document.createElement('fx-footer');
      ft.setAttribute('brand', 'Mason');
      ft.setAttribute('tagline', 'Precision Darkroom + Kinetic Flash Web Components.');
      ft.setAttribute('copyright', '© 2026 Mason Design System');
      ft.setAttribute('bordered', '');
      ft.setAttribute(
        'columns',
        JSON.stringify([
          {
            title: 'Explore',
            links: [
              { label: 'Overview', href: '#/overview' },
              { label: 'Icons', href: '#/icons' },
              { label: 'Storybook', href: './storybook/' },
            ],
          },
          {
            title: 'Subpaths',
            links: [
              { label: 'mason/atoms', href: '#/fx-button' },
              { label: 'mason/dashboard', href: '#/fx-chart' },
              { label: 'mason/sections', href: '#/fx-hero' },
            ],
          },
        ]),
      );
      ft.style.width = '100%';
      stage.append(ft);
    },
  },
  {
    tag: 'fx-gallery',
    title: 'Gallery',
    tier: 'Sections',
    category: 'Media',
    summary: 'Masonry or grid media gallery with built-in lightbox inspection.',
    subpath: 'mason/sections',
    storybookId: 'sections-gallery--masonry',
    htmlSnippet: '<fx-gallery layout="grid" columns="3" lightbox></fx-gallery>',
    mount(stage) {
      const gal = document.createElement('fx-gallery');
      gal.setAttribute('layout', 'grid');
      gal.setAttribute('columns', '3');
      gal.setAttribute('lightbox', '');
      gal.setAttribute(
        'items',
        JSON.stringify([
          { src: DEMO_COVER_1, alt: 'Darkroom Tokens', caption: 'OKLCH Surface Tokens' },
          { src: DEMO_COVER_2, alt: 'Kinetic Motion', caption: 'Interruptible Springs' },
          { src: DEMO_COVER_3, alt: 'Agentic A2UI', caption: 'Semantic State Grammar' },
        ]),
      );
      gal.style.width = '100%';
      stage.append(gal);
    },
  },
  {
    tag: 'fx-hero',
    title: 'Hero',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Landing hero band with badge, headline, dual CTAs, and optional grid backdrop.',
    subpath: 'mason/sections',
    storybookId: 'sections-hero--centered',
    htmlSnippet: '<fx-hero layout="centered" headline="Mason Design System" primary-label="Explore" primary-href="#/overview" grid-backdrop></fx-hero>',
    mount(stage) {
      const hero = document.createElement('fx-hero');
      hero.setAttribute('layout', 'centered');
      hero.setAttribute('heading-level', '2');
      hero.setAttribute('badge', 'v1.1.1');
      hero.setAttribute('badge-message', '108 Web Components');
      hero.setAttribute('headline', 'Precision Darkroom UI');
      hero.setAttribute('subheadline', 'Framework-free Custom Elements with OKLCH materiality and GSAP physics.');
      hero.setAttribute('primary-label', 'Explore Components');
      hero.setAttribute('primary-href', '#/fx-button');
      hero.setAttribute('secondary-label', 'Storybook');
      hero.setAttribute('secondary-href', './storybook/');
      hero.setAttribute('grid-backdrop', '');
      hero.style.width = '100%';
      stage.append(hero);
    },
  },
  {
    tag: 'fx-kanban-board',
    title: 'Kanban Board',
    tier: 'Sections',
    category: 'Application',
    summary: 'Interactive multi-column workflow board with draggable cards and inline add.',
    subpath: 'mason/sections',
    storybookId: 'sections-kanban-board--default',
    htmlSnippet: '<fx-kanban-board draggable-cards show-add></fx-kanban-board>',
    mount(stage) {
      const kb = document.createElement('fx-kanban-board');
      kb.setAttribute('draggable-cards', '');
      kb.setAttribute('show-add', '');
      kb.setAttribute(
        'columns',
        JSON.stringify([
          {
            id: 'todo',
            title: 'Queued',
            cards: [{ id: 'c1', title: 'Audit subpath exports', tag: 'v1.1.0' }],
          },
          {
            id: 'doing',
            title: 'In Progress',
            cards: [{ id: 'c2', title: 'Subpath Lucide resolution', tag: 'Icons' }],
          },
          {
            id: 'done',
            title: 'Shipped',
            cards: [{ id: 'c3', title: 'Explorer + Pages CI', tag: 'Pages' }],
          },
        ]),
      );
      kb.style.width = '100%';
      stage.append(kb);
    },
  },
  {
    tag: 'fx-logo-marquee',
    title: 'Logo Marquee',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Infinite horizontal ticker for partner marks, stacks, or ecosystem badges.',
    subpath: 'mason/sections',
    storybookId: 'sections-logo-marquee--marquee',
    htmlSnippet: '<fx-logo-marquee label="Built with Web Standards" pause-on-hover></fx-logo-marquee>',
    mount(stage) {
      const lm = document.createElement('fx-logo-marquee');
      lm.setAttribute('label', 'Powered by open standards');
      lm.setAttribute('pause-on-hover', '');
      lm.setAttribute(
        'items',
        JSON.stringify([
          { name: 'Custom Elements' },
          { name: 'Shadow DOM' },
          { name: 'OKLCH' },
          { name: 'Popover API' },
          { name: 'GSAP' },
          { name: 'Lucide' },
        ]),
      );
      lm.style.width = '100%';
      stage.append(lm);
    },
  },
  {
    tag: 'fx-metrics-band',
    title: 'Metrics Band',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'High-contrast KPI strip showcasing key system numbers.',
    subpath: 'mason/sections',
    storybookId: 'sections-metrics-band--divided',
    htmlSnippet: '<fx-metrics-band eyebrow="Scale" title="By the Numbers" variant="divided"></fx-metrics-band>',
    mount(stage) {
      const mb = document.createElement('fx-metrics-band');
      mb.setAttribute('eyebrow', 'v1.1.0');
      mb.setAttribute('title', 'System Footprint');
      mb.setAttribute('variant', 'divided');
      mb.setAttribute(
        'items',
        JSON.stringify([
          { value: '108', label: 'Registered Tags' },
          { value: '2,590', label: 'Self-Hosted Icons' },
          { value: '732', label: 'Storybook Entries' },
          { value: '9', label: 'Subpath Exports' },
        ]),
      );
      mb.style.width = '100%';
      stage.append(mb);
    },
  },
  {
    tag: 'fx-newsletter-box',
    title: 'Newsletter Box',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Email capture band with inline validation, loading state, and confirmation.',
    subpath: 'mason/sections',
    storybookId: 'sections-newsletter-box--inline',
    htmlSnippet: '<fx-newsletter-box title="Release Updates" layout="inline"></fx-newsletter-box>',
    mount(stage) {
      const nb = document.createElement('fx-newsletter-box');
      nb.setAttribute('eyebrow', 'Changelog');
      nb.setAttribute('title', 'Stay up to date');
      nb.setAttribute('description', 'Get notified when new Mason tiers and A2UI primitives ship.');
      nb.setAttribute('layout', 'inline');
      nb.setAttribute('placeholder', 'you@domain.com');
      nb.setAttribute('button-label', 'Subscribe');
      nb.style.width = '100%';
      stage.append(nb);
    },
  },
  {
    tag: 'fx-pricing-table',
    title: 'Pricing Table',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Multi-tier pricing comparison with monthly/annual billing toggle.',
    subpath: 'mason/sections',
    storybookId: 'sections-pricing-table--monthly',
    htmlSnippet: '<fx-pricing-table eyebrow="Plans" title="Simple Licensing" show-toggle></fx-pricing-table>',
    mount(stage) {
      const pt = document.createElement('fx-pricing-table');
      pt.setAttribute('eyebrow', 'Packages');
      pt.setAttribute('title', 'Choose Your Bundle');
      pt.setAttribute('show-toggle', '');
      pt.setAttribute(
        'tiers',
        JSON.stringify([
          {
            id: 'atoms',
            name: 'Atoms',
            monthlyPrice: 0,
            annualPrice: 0,
            description: '37 foundational primitives.',
            ctaLabel: 'Import',
            features: ['77.6 kB gzipped', 'OKLCH tokens', 'Zero deps'],
          },
          {
            id: 'dashboard',
            name: 'Dashboard',
            monthlyPrice: 0,
            annualPrice: 0,
            description: '22 curated SaaS components.',
            highlighted: true,
            badge: 'Popular',
            ctaLabel: 'Import',
            features: ['Charts & Tables', 'A2UI agent-state', 'Command Palette'],
          },
        ]),
      );
      pt.style.width = '100%';
      stage.append(pt);
    },
  },
  {
    tag: 'fx-testimonial-grid',
    title: 'Testimonial Grid',
    tier: 'Sections',
    category: 'Marketing & Chrome',
    summary: 'Multi-column social proof grid with avatars, quotes, and roles.',
    subpath: 'mason/sections',
    storybookId: 'sections-testimonial-grid--grid',
    htmlSnippet: '<fx-testimonial-grid eyebrow="Reviews" title="Loved by Engineers" columns="2"></fx-testimonial-grid>',
    mount(stage) {
      const tg = document.createElement('fx-testimonial-grid');
      tg.setAttribute('eyebrow', 'Feedback');
      tg.setAttribute('title', 'Built for Real Apps');
      tg.setAttribute('columns', '2');
      tg.setAttribute(
        'items',
        JSON.stringify([
          { quote: 'Zero framework lock-in and the OKLCH accent theming works across every Shadow DOM.', author: 'Alex Kim', role: 'Staff Frontend', avatar: DEMO_AVATAR_B },
          { quote: 'Subpath exports cut our dashboard bundle in half while keeping full TypeScript tag types.', author: 'Maya Rao', role: 'Design Engineer', avatar: DEMO_AVATAR_C },
        ]),
      );
      tg.style.width = '100%';
      stage.append(tg);
    },
  },
];
