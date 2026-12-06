import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { caption, themeMatrix } from '../atoms/story-utils';

/**
 * Phase 5 cross-batch composition.
 *
 * Batch 5A (hero & navigation), 5B (conversion & social proof) and 5C
 * (editorial & interactive media) were each built in a separate parallel
 * worktree. They compose here purely through the public attribute API, named
 * slots, default slots and composed events — no shared section module and no
 * cross-section imports.
 *
 * Every image is an inline SVG data-URI, so the story renders fully offline
 * and deterministically in both themes:
 *
 *   <fx-announcement-bar>           5A  release banner (dismissible)
 *   <fx-editorial-menu>             5A  full-screen <dialog> overlay
 *   <fx-hero>                       5A  split hero + media/proof slots
 *   <fx-logo-marquee>               5B  trusted-by ticker
 *   <fx-metrics-band>               5B  KPI count-up band
 *   <fx-feature-grid>               5B  capability cards
 *   <fx-testimonial-grid>           5B  quote grid
 *   <fx-pricing-table>              5B  monthly ↔ annual roll
 *   <fx-faq-section>                5B  searchable accordion
 *   <fx-newsletter-box>             5B  validation + confirmation
 *   <fx-cta-section>                5B  focused conversion panel
 *   <fx-footer>                     5A  multi-column footer
 *   <fx-blog-grid>                  5C  filtered editorial index
 *   <fx-article-layout>             5C  reading progress + TOC
 *   <fx-gallery>                    5C  masonry lightbox
 *   <fx-kanban-board>               5C  keyboard drag-and-drop
 *   <fx-error-page>                 5A  compact 404 state
 */

/* ------------------------------------------------------------------ *
 * Offline SVG imagery — 100% data-URIs, no network
 * ------------------------------------------------------------------ */

const svgCover = (from: string, to: string, label: string): string => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600">` +
    `<defs>` +
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
    `</linearGradient>` +
    `<radialGradient id="r" cx="0.28" cy="0.18" r="0.9">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0.32"/>` +
    `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<rect width="900" height="600" fill="url(#g)"/>` +
    `<rect width="900" height="600" fill="url(#r)"/>` +
    `<g fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2">` +
    `<circle cx="700" cy="150" r="90"/><circle cx="700" cy="150" r="150"/>` +
    `<path d="M60 520 L300 300 L520 460 L820 220"/>` +
    `</g>` +
    `<text x="44" y="548" font-family="ui-monospace, monospace" font-size="22" ` +
    `fill="#ffffff" fill-opacity="0.85" letter-spacing="3">${label}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const svgPlate = (from: string, to: string, label: string, w: number, h: number): string => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs>` +
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
    `</linearGradient>` +
    `<radialGradient id="r" cx="0.3" cy="0.2" r="0.85">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0.3"/>` +
    `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
    `<rect width="${w}" height="${h}" fill="url(#r)"/>` +
    `<g fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2">` +
    `<circle cx="${w * 0.72}" cy="${h * 0.28}" r="${h * 0.16}"/>` +
    `<circle cx="${w * 0.72}" cy="${h * 0.28}" r="${h * 0.27}"/>` +
    `<path d="M${w * 0.06} ${h * 0.86} L${w * 0.36} ${h * 0.48} ` +
    `L${w * 0.6} ${h * 0.74} L${w * 0.92} ${h * 0.34}"/>` +
    `</g>` +
    `<text x="${w * 0.05}" y="${h - 24}" font-family="ui-monospace, monospace" ` +
    `font-size="${Math.max(16, w * 0.028)}" fill="#ffffff" fill-opacity="0.85" ` +
    `letter-spacing="3">${label}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

/* ------------------------------------------------------------------ *
 * Fixtures
 * ------------------------------------------------------------------ */

const hoursAgo = (hours: number): string => new Date(Date.now() - hours * 3_600_000).toISOString();

const NAV_ITEMS = [
  { id: 'work', label: 'Work', number: '01', subtitle: 'Selected projects & case studies', href: '#work' },
  { id: 'studio', label: 'Studio', number: '02', subtitle: 'The people and the process', href: '#studio' },
  { id: 'journal', label: 'Journal', number: '03', subtitle: 'Notes on craft and motion', href: '#journal', tag: 'NEW' },
  { id: 'contact', label: 'Contact', number: '04', subtitle: 'Start a conversation' },
];

const NAV_SECONDARY = [
  { label: 'GitHub', href: 'https://github.com' },
  { label: 'Privacy', href: '#privacy' },
];

const LOGOS = [
  { name: 'Northwind', icon: 'lucide:wind' },
  { name: 'Loop', icon: 'lucide:infinity' },
  { name: 'Signal', icon: 'lucide:radio' },
  { name: 'Fathom', icon: 'lucide:waves' },
  { name: 'Bloom', icon: 'lucide:flower' },
  { name: 'Kite', icon: 'lucide:feather' },
];

const METRICS = [
  { label: 'Deploys per week', value: 1284, delta: '+12.4%', detail: 'Across all environments' },
  { label: 'Median latency', value: 42, suffix: 'ms', decimals: 0, delta: '-8.1%', detail: 'p50 edge response' },
  { label: 'Uptime', value: 99.98, suffix: '%', decimals: 2, detail: 'Trailing 90 days' },
  { label: 'Teams onboarded', value: 3200, delta: '+240', detail: 'This quarter' },
];

const FEATURES = [
  { icon: 'terminal', title: 'Instant deploys', description: 'Push a branch and watch a preview spin up in seconds.', badge: 'New' },
  { icon: 'lucide:activity', title: 'Live telemetry', description: 'Trace every request with sub-second, tabular-accurate metrics.' },
  { icon: 'lucide:shield', title: 'SOC 2 ready', description: 'Audit logs, SSO, and fine-grained roles ship out of the box.', badge: 'Secure' },
  { icon: 'sparkles', title: 'AI reviews', description: 'Summarise threads and flag risky diffs before they merge.' },
  { icon: 'users', title: 'Shared workspaces', description: 'Unlimited teammates with granular, per-project permissions.' },
  { icon: 'command', title: 'Command palette', description: 'Every action one keystroke away, ⌘K from anywhere.' },
];

const TESTIMONIALS = [
  {
    quote:
      'We replaced three internal tools with Mason in a single sprint. The motion is the thing — it feels like software made by people who care.',
    author: 'Ada Okonkwo',
    role: 'Staff Engineer',
    company: 'Loop',
    rating: 5,
  },
  {
    quote:
      'The attention to detail on the darkroom palette is unreal. Every hairline lands exactly where it should.',
    author: 'Marco Bianchi',
    role: 'Design Lead',
    company: 'Northwind',
    rating: 5,
  },
  {
    quote: 'Our conversion rate climbed 18% after we rebuilt the pricing page on this system.',
    author: 'Jonas Weber',
    role: 'Growth',
    company: 'Fathom',
    rating: 5,
  },
];

const TIERS = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'For solo builders shipping their first idea.',
    monthlyPrice: 0,
    annualPrice: 0,
    ctaLabel: 'Start free',
    features: ['1 project', 'Community support', { text: 'Custom domains', included: false }],
  },
  {
    id: 'team',
    name: 'Team',
    description: 'For growing teams that need to move together.',
    monthlyPrice: 24,
    annualPrice: 19,
    badge: 'Most popular',
    highlighted: true,
    ctaLabel: 'Start free trial',
    features: ['Unlimited projects', 'Priority support', 'Custom domains', 'Audit logs'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For orgs with advanced security and scale needs.',
    monthlyPrice: null,
    annualPrice: null,
    customPriceLabel: 'Custom',
    ctaLabel: 'Contact sales',
    features: ['Everything in Team', 'SSO / SAML', '99.99% uptime SLA'],
  },
];

const FAQS = [
  {
    question: 'What is Mason, exactly?',
    answer: 'A bespoke, framework-free design system built on native Web Components, CSS custom properties and GSAP motion.',
    category: 'general',
  },
  {
    question: 'Do I need a build step to use it?',
    answer: 'No. Every component is a standards-based custom element — drop the bundle on a page and the tags just work.',
    category: 'general',
  },
  {
    question: 'Is reduced motion supported?',
    answer: 'Yes, as a first-class state. Springs flatten to a near-instant step while every state change still lands.',
    category: 'accessibility',
  },
  {
    question: 'Can I style beyond the tokens?',
    answer: 'Structural nodes carry ::part() hooks, so you can reach past the token layer without piercing the shadow root.',
    category: 'theming',
  },
];

const FOOTER_COLUMNS = [
  {
    heading: 'Product',
    links: [
      { label: 'Components', href: '#components' },
      { label: 'Motion', href: '#motion' },
      { label: 'Changelog', href: '#changelog', badge: 'NEW' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Documentation', href: '#docs' },
      { label: 'Storybook', href: '#storybook', external: true },
      { label: 'Icons', href: '#icons' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Careers', href: '#careers', badge: '3' },
      { label: 'Contact', href: '#contact' },
    ],
  },
];

const FOOTER_SOCIALS = [
  { provider: 'github', href: 'https://github.com' },
  { provider: 'x', href: 'https://x.com' },
  { provider: 'linkedin', href: 'https://linkedin.com' },
];

const POSTS = [
  {
    id: 'p-1',
    title: 'Precision Darkroom: designing a system that stays quiet',
    excerpt: 'Four planes, one accent, and a hairline discipline that keeps a large interface calm.',
    cover: svgCover('#5e6ad2', '#121316', 'DARKROOM / 01'),
    category: 'Design',
    date: hoursAgo(2),
    readTime: '9 min read',
    author: { name: 'Mara Vasquez' },
    featured: true,
  },
  {
    id: 'p-2',
    title: 'Spring, don’t linear: a practical motion grammar',
    excerpt: 'Every movement should imply mass. A tour through the spring presets that power the system.',
    cover: svgCover('#2d6a4f', '#0b1d16', 'OPTICS / 02'),
    category: 'Motion',
    date: hoursAgo(24),
    readTime: '7 min read',
    author: { name: 'Devon Park' },
  },
  {
    id: 'p-3',
    title: 'Shipping accessible drag-and-drop without a library',
    excerpt: 'Pointer capture, live announcements, and a keyboard model that keeps focus on the card.',
    cover: svgCover('#8a5a2b', '#1c130b', 'GRAIN / 03'),
    category: 'Engineering',
    date: hoursAgo(72),
    readTime: '11 min read',
    author: { name: 'Priya Nair' },
  },
  {
    id: 'p-4',
    title: 'The reading experience is a performance',
    excerpt: 'Auto-tracked tables of contents, scroll progress, and why the best docs mostly disappear.',
    cover: svgCover('#7a3b8f', '#160b1c', 'SIGNAL / 04'),
    category: 'Design',
    date: hoursAgo(120),
    readTime: '6 min read',
    author: { name: 'Sam Okoro' },
  },
];

const GALLERY_ITEMS = [
  { id: 'g-1', src: svgPlate('#5e6ad2', '#101425', 'LATITUDE 01', 900, 1200), alt: 'Indigo plate with concentric rings', caption: 'Long exposure over the north ridge', tag: 'Landscape', aspect: 'portrait' },
  { id: 'g-2', src: svgPlate('#2d6a4f', '#0a1a13', 'OPTICS 02', 1200, 900), alt: 'Green plate with a rising trace', caption: 'Optical bench, second pass', tag: 'Studio', aspect: 'landscape' },
  { id: 'g-3', src: svgPlate('#8a5a2b', '#1b120a', 'GRAIN 03', 1000, 1000), alt: 'Amber plate with concentric rings', caption: 'Grain study on warm stock', tag: 'Process', aspect: 'square' },
  { id: 'g-4', src: svgPlate('#7a3b8f', '#150a1b', 'SIGNAL 04', 900, 1200), alt: 'Violet plate with a rising trace', caption: 'Signal lost, then recovered', tag: 'Night', aspect: 'portrait' },
  { id: 'g-5', src: svgPlate('#b2455a', '#1d0b10', 'CONTRAST 05', 1200, 900), alt: 'Crimson plate with concentric rings', caption: 'Contrast test at f/1.4', tag: 'Light', aspect: 'landscape' },
  { id: 'g-6', src: svgPlate('#2f6f83', '#091a20', 'LATITUDE 06', 1000, 1000), alt: 'Teal plate with a rising trace', caption: 'Latitude lines over still water', tag: 'Travel', aspect: 'square' },
];

const KANBAN_COLUMNS = [
  {
    id: 'backlog',
    title: 'Backlog',
    color: '#6b7075',
    cards: [
      { id: 'k-1', title: 'Audit focus rings across Tier 3', tag: 'A11y', priority: 'medium', assignees: [{ name: 'Mara Vasquez' }] },
      { id: 'k-2', title: 'Draft the motion sidecar migration', tag: 'Refactor', priority: 'low', assignees: [{ name: 'Devon Park' }] },
    ],
  },
  {
    id: 'progress',
    title: 'In Progress',
    color: '#5e6ad2',
    cards: [
      { id: 'k-3', title: 'Keyboard drag-and-drop for the board', description: 'Space to grab, arrows to move, Space to commit.', tag: 'Interaction', priority: 'high', assignees: [{ name: 'Priya Nair' }] },
      { id: 'k-4', title: 'Lightbox arrow-key navigation', tag: 'Interaction', priority: 'medium', assignees: [{ name: 'Devon Park' }] },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    color: '#30a46c',
    cards: [{ id: 'k-5', title: 'Editorial index pagination', tag: 'Shipped', priority: 'low', assignees: [{ name: 'Sam Okoro' }] }],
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

const fullWidth = <T extends HTMLElement>(node: T): T => {
  node.style.width = '100%';
  return node;
};

const menuTrigger = (): HTMLElement => {
  const button = document.createElement('button');
  button.slot = 'trigger';
  button.type = 'button';
  button.textContent = 'Menu  ☰';
  button.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px;' +
    'border-radius:999px;border:1px solid var(--fx-border-strong);' +
    'background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;' +
    'font-size:0.8125rem;font-weight:500;cursor:pointer;';
  return button;
};

/* ------------------------------------------------------------------ *
 * Batch 5A — hero, navigation, footer
 * ------------------------------------------------------------------ */

const heroMedia = (): HTMLElement => {
  const card = document.createElement('div');
  card.slot = 'media';
  card.style.cssText =
    'display:flex;flex-direction:column;gap:10px;padding:20px;border-radius:14px;' +
    'border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);' +
    'box-shadow:var(--fx-shadow-md);';

  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;gap:6px;';
  for (const c of ['var(--fx-danger)', '#f5a623', 'var(--fx-success)']) {
    const dot = document.createElement('span');
    dot.style.cssText = `width:10px;height:10px;border-radius:999px;background:${c};opacity:0.8;`;
    bar.append(dot);
  }

  const plate = document.createElement('img');
  plate.src = svgCover('#5e6ad2', '#0d1026', 'KINETIC / PREVIEW');
  plate.alt = 'Interface preview plate';
  plate.style.cssText = 'width:100%;height:110px;object-fit:cover;border-radius:10px;display:block;';

  card.append(bar, plate);
  return card;
};

const heroProof = (): HTMLElement => {
  const row = document.createElement('div');
  row.slot = 'proof';
  row.style.cssText =
    'display:inline-flex;align-items:center;gap:12px;font-size:0.75rem;color:var(--fx-ink-muted);';
  const stars = document.createElement('span');
  stars.textContent = '★★★★★';
  stars.style.cssText = 'letter-spacing:2px;color:var(--fx-accent);';
  const text = document.createElement('span');
  text.textContent = 'Loved by 12,000+ builders';
  row.append(stars, text);
  return row;
};

const buildAnnouncement = (): HTMLElement => {
  const bar = document.createElement('fx-announcement-bar');
  bar.setAttribute('variant', 'darkroom');
  bar.setAttribute('badge', 'v0.5');
  bar.setAttribute('message', 'Phase 5 sections are live — hero, pricing, editorial and more.');
  bar.setAttribute('cta-label', 'Read the changelog');
  bar.setAttribute('cta-href', '#changelog');
  return fullWidth(bar);
};

const buildHero = (): HTMLElement => {
  const hero = document.createElement('fx-hero');
  hero.setAttribute('layout', 'split');
  hero.setAttribute('badge', 'v0.5');
  hero.setAttribute('badge-message', 'Sections are live');
  hero.setAttribute('headline', 'Design at the speed of thought.');
  hero.setAttribute('subheadline', 'A bespoke, framework-free atomic design system with kinematic motion and procedural micro-sound.');
  hero.setAttribute('primary-label', 'Start building');
  hero.setAttribute('primary-href', '#start');
  hero.setAttribute('secondary-label', 'Read the docs');
  hero.setAttribute('secondary-href', '#docs');
  hero.setAttribute('grid-backdrop', '');
  hero.append(heroMedia(), heroProof());
  return fullWidth(hero);
};

const buildFooter = (): HTMLElement => {
  const footer = document.createElement('fx-footer');
  footer.setAttribute('brand', 'Mason');
  footer.setAttribute('tagline', 'A bespoke, framework-free design system built for the precision darkroom and kinetic flash.');
  footer.setAttribute('copyright', '© 2026 Mason Design System');
  footer.setAttribute('variant', 'columns');
  footer.setAttribute('columns', JSON.stringify(FOOTER_COLUMNS));
  footer.setAttribute('socials', JSON.stringify(FOOTER_SOCIALS));
  return fullWidth(footer);
};

const buildEditorialMenu = (): HTMLElement => {
  const menu = document.createElement('fx-editorial-menu');
  menu.setAttribute('brand', 'Mason Studio');
  menu.setAttribute('meta-text', 'Portland · 45.5°N');
  menu.setAttribute('items', JSON.stringify(NAV_ITEMS));
  menu.setAttribute('secondary-items', JSON.stringify(NAV_SECONDARY));
  menu.append(menuTrigger());
  return menu;
};

/* ------------------------------------------------------------------ *
 * Batch 5B — conversion & social proof
 * ------------------------------------------------------------------ */

const buildMarquee = (): HTMLElement => {
  const marquee = document.createElement('fx-logo-marquee');
  marquee.setAttribute('label', 'Trusted by builders at');
  marquee.setAttribute('speed', '28');
  marquee.setAttribute('items', JSON.stringify(LOGOS));
  return fullWidth(marquee);
};

const buildMetrics = (): HTMLElement => {
  const band = document.createElement('fx-metrics-band');
  band.setAttribute('eyebrow', 'By the numbers');
  band.setAttribute('title', 'Momentum you can measure');
  band.setAttribute('variant', 'divided');
  band.setAttribute('items', JSON.stringify(METRICS));
  return fullWidth(band);
};

const buildFeatures = (): HTMLElement => {
  const grid = document.createElement('fx-feature-grid');
  grid.setAttribute('eyebrow', 'Platform');
  grid.setAttribute('title', 'Everything you need to ship faster');
  grid.setAttribute('description', 'A complete toolkit for modern product teams — no wiring required.');
  grid.setAttribute('columns', '3');
  grid.setAttribute('variant', 'cards');
  grid.setAttribute('items', JSON.stringify(FEATURES));
  return fullWidth(grid);
};

const buildTestimonials = (): HTMLElement => {
  const grid = document.createElement('fx-testimonial-grid');
  grid.setAttribute('eyebrow', 'Loved by builders');
  grid.setAttribute('title', 'Teams ship faster with Mason');
  grid.setAttribute('description', 'Join thousands of product teams building on the same bespoke system.');
  grid.setAttribute('layout', 'grid');
  grid.setAttribute('columns', '3');
  grid.setAttribute('items', JSON.stringify(TESTIMONIALS));
  return fullWidth(grid);
};

const buildPricing = (): HTMLElement => {
  const table = document.createElement('fx-pricing-table');
  table.setAttribute('eyebrow', 'Pricing');
  table.setAttribute('title', 'Simple, transparent pricing');
  table.setAttribute('description', 'Start free, upgrade when your team grows.');
  table.setAttribute('billing', 'monthly');
  table.setAttribute('currency', '$');
  table.setAttribute('annual-badge', 'Save 20%');
  table.setAttribute('tiers', JSON.stringify(TIERS));
  return fullWidth(table);
};

const buildFaq = (): HTMLElement => {
  const faq = document.createElement('fx-faq-section');
  faq.setAttribute('eyebrow', 'FAQ');
  faq.setAttribute('title', 'Frequently asked questions');
  faq.setAttribute('description', 'Everything you need to know about building on Mason.');
  faq.setAttribute('layout', 'stacked');
  faq.setAttribute('searchable', '');
  faq.setAttribute('items', JSON.stringify(FAQS));
  return fullWidth(faq);
};

const buildNewsletter = (): HTMLElement => {
  const box = document.createElement('fx-newsletter-box');
  box.setAttribute('eyebrow', 'Newsletter');
  box.setAttribute('title', 'Stay in the loop');
  box.setAttribute('description', 'Product updates, design deep-dives and the occasional shipping story.');
  box.setAttribute('placeholder', 'you@domain.com');
  box.setAttribute('button-label', 'Subscribe');
  box.setAttribute('privacy-note', 'No spam. Unsubscribe any time.');
  box.setAttribute('layout', 'inline');
  return fullWidth(box);
};

const buildCta = (): HTMLElement => {
  const cta = document.createElement('fx-cta-section');
  cta.setAttribute('eyebrow', 'Get started');
  cta.setAttribute('title', 'Ship your next product with Mason');
  cta.setAttribute('description', 'Every primitive you need, none of the framework you don’t.');
  cta.setAttribute('primary-label', 'Start free');
  cta.setAttribute('primary-href', '#start');
  cta.setAttribute('secondary-label', 'Talk to sales');
  cta.setAttribute('secondary-href', '#sales');
  cta.setAttribute('variant', 'accent');
  return fullWidth(cta);
};

/* ------------------------------------------------------------------ *
 * Batch 5C — editorial & interactive media
 * ------------------------------------------------------------------ */

const buildBlogGrid = (): HTMLElement => {
  const grid = document.createElement('fx-blog-grid');
  grid.setAttribute('eyebrow', 'Journal');
  grid.setAttribute('title', 'Notes from the darkroom');
  grid.setAttribute('description', 'Essays on interface craft, motion physics and the quiet engineering behind a design system.');
  grid.setAttribute('posts', JSON.stringify(POSTS));
  grid.setAttribute('columns', '2');
  grid.setAttribute('page-size', '4');
  return fullWidth(grid);
};

const buildArticle = (): HTMLElement => {
  const article = document.createElement('fx-article-layout');
  article.setAttribute('title', 'The reading experience is a performance');
  article.setAttribute('subtitle', 'A live reading-progress bar and a sticky, auto-tracked table of contents.');
  article.setAttribute('category', 'Design Systems');
  article.setAttribute('date', hoursAgo(96));
  article.setAttribute('read-time', '8 min read');
  article.setAttribute('author-name', 'Mara Vasquez');
  article.setAttribute('author-role', 'Principal design engineer');
  article.setAttribute('cover', svgCover('#1f3a5f', '#0a1119', 'READING / 2400'));

  const prose = document.createElement('div');

  const intro = document.createElement('p');
  intro.textContent =
    'Documentation is a performance. The reader arrives with a question, and every pixel between them and the answer is a cost.';

  const h1 = document.createElement('h2');
  h1.id = 'quiet-canvas';
  h1.textContent = 'The quiet canvas';

  const p1 = document.createElement('p');
  p1.textContent =
    'Precision Darkroom keeps four planes and a single accent, so reading surfaces feel calm by default: hairlines divide, ink weight carries hierarchy, and the accent marks exactly where the reader is standing.';

  const h2 = document.createElement('h2');
  h2.id = 'motion-mass';
  h2.textContent = 'Motion with mass';

  const p2 = document.createElement('p');
  p2.textContent =
    'The progress bar inherits the system’s outQuart settle, which reads as a physical object sliding into place rather than a value snapping to a number.';

  const h3 = document.createElement('h2');
  h3.id = 'what-next';
  h3.textContent = 'What comes next';

  const p3 = document.createElement('p');
  p3.textContent =
    'The next pass folds in nested heading levels, a reading-time estimate derived from word count, and cross-article navigation — none of which changes the contract of the layout: prose in, orientation out.';

  prose.append(intro, h1, p1, h2, p2, h3, p3);
  article.append(prose);

  article.style.width = '100%';
  return article;
};

const buildGallery = (): HTMLElement => {
  const gallery = document.createElement('fx-gallery');
  gallery.setAttribute('items', JSON.stringify(GALLERY_ITEMS));
  gallery.setAttribute('layout', 'masonry');
  gallery.setAttribute('columns', '3');
  gallery.setAttribute('lightbox', 'true');
  return fullWidth(gallery);
};

const buildKanban = (): HTMLElement => {
  const board = document.createElement('fx-kanban-board');
  board.setAttribute('columns', JSON.stringify(KANBAN_COLUMNS));
  board.setAttribute('draggable-cards', 'true');
  board.setAttribute('show-add', 'false');
  return fullWidth(board);
};

const buildErrorPage = (): HTMLElement => {
  const page = document.createElement('fx-error-page');
  page.setAttribute('code', '404');
  page.setAttribute('title', 'Page not found');
  page.setAttribute('description', 'The page you were looking for has moved or never existed.');
  page.setAttribute('primary-label', 'Back home');
  page.setAttribute('primary-href', '#home');
  page.setAttribute('compact', '');
  return fullWidth(page);
};

/* ------------------------------------------------------------------ *
 * Compositions
 * ------------------------------------------------------------------ */

const buildLanding = (): HTMLElement => {
  const stack = column('0');
  stack.style.alignItems = 'stretch';

  const menu = buildEditorialMenu();

  const menuRow = document.createElement('div');
  menuRow.style.cssText = 'display:flex;justify-content:flex-end;padding:12px 0;';
  menuRow.append(menu);

  const body = column('28px');
  body.style.padding = '0 4px';

  body.append(
    buildHero(),
    buildMarquee(),
    buildMetrics(),
    buildFeatures(),
    buildTestimonials(),
    buildPricing(),
    buildFaq(),
    buildNewsletter(),
    buildCta(),
  );

  stack.append(buildAnnouncement(), menuRow, body, buildFooter());
  return stack;
};

const buildEditorial = (): HTMLElement => {
  const stack = column('24px');
  stack.style.alignItems = 'stretch';

  const kanbanFrame = document.createElement('div');
  kanbanFrame.style.cssText = 'max-height:420px;overflow:auto;border-radius:12px;';
  kanbanFrame.append(buildKanban());

  stack.append(buildBlogGrid(), buildArticle(), buildGallery(), kanbanFrame, buildErrorPage());
  return stack;
};

const buildShowcase = (): HTMLElement => {
  const stack = column('20px');
  stack.style.width = '100%';
  stack.append(buildLanding(), buildEditorial());
  return stack;
};

/* ------------------------------------------------------------------ *
 * Story
 * ------------------------------------------------------------------ */

const meta = {
  title: 'Sections/Landing & Editorial Showcase',
  tags: ['autodocs'],
  render: () => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display:flex;flex-direction:column;gap:14px;width:100%;';
    wrapper.append(
      caption(
        'Phase 5 5A + 5B + 5C · announcement dismiss · ☰ menu overlay · pricing monthly↔annual · newsletter validate · blog filter · gallery lightbox · kanban Space→Arrow→Space',
      ),
      themeMatrix(() => buildShowcase()),
    );
    return wrapper;
  },
  parameters: {
    docs: {
      description: {
        component:
          'Composes all seventeen Phase 5 section elements — built independently across ' +
          'batches 5A (hero & navigation), 5B (conversion & social proof) and 5C (editorial ' +
          '& interactive media) — into one landing page plus editorial stack, purely through ' +
          'the public attribute API and composed events. Every image is an inline SVG ' +
          'data-URI, so the story renders offline and deterministically in both themes.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Showcase: Story = {};
