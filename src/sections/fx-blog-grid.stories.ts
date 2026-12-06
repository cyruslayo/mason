import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5c';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface BlogGridArgs {
  columns: '2' | '3';
  pageSize: number;
  showFeatured: boolean;
  showFilters: boolean;
}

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

const covers = [
  svgCover('#5e6ad2', '#121316', 'DARKROOM / 01'),
  svgCover('#2d6a4f', '#0b1d16', 'OPTICS / 02'),
  svgCover('#8a5a2b', '#1c130b', 'GRAIN / 03'),
  svgCover('#7a3b8f', '#160b1c', 'SIGNAL / 04'),
  svgCover('#b2455a', '#1e0c11', 'CONTRAST / 05'),
  svgCover('#2f6f83', '#0a1a1f', 'LATITUDE / 06'),
  svgCover('#6b6f3a', '#17180d', 'ARCHIVE / 07'),
  svgCover('#4956b8', '#0d1026', 'PROCESS / 08'),
];

const posts = [
  {
    id: 'p-1',
    title: 'Precision Darkroom: designing a system that stays quiet',
    excerpt:
      'Four planes, one accent, and a hairline discipline. How we keep a large interface feeling calm without flattening hierarchy.',
    cover: covers[0],
    category: 'Design',
    date: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    readTime: '9 min read',
    author: { name: 'Mara Vasquez' },
    featured: true,
  },
  {
    id: 'p-2',
    title: 'Spring, don’t linear: a practical motion grammar',
    excerpt:
      'Every movement should imply mass. A tour through the spring presets that power press, release and reveal across the system.',
    cover: covers[1],
    category: 'Motion',
    date: new Date(Date.now() - 1 * 86_400_000).toISOString(),
    readTime: '7 min read',
    author: { name: 'Devon Park' },
  },
  {
    id: 'p-3',
    title: 'Shipping accessible drag-and-drop without a library',
    excerpt:
      'Pointer capture, live announcements, and a keyboard model that keeps focus on the card you just moved.',
    cover: covers[2],
    category: 'Engineering',
    date: new Date(Date.now() - 3 * 86_400_000).toISOString(),
    readTime: '11 min read',
    author: { name: 'Priya Nair' },
  },
  {
    id: 'p-4',
    title: 'The reading experience is a performance',
    excerpt:
      'Auto-tracked tables of contents, scroll progress, and why the best documentation interface mostly disappears.',
    cover: covers[3],
    category: 'Design',
    date: new Date(Date.now() - 5 * 86_400_000).toISOString(),
    readTime: '6 min read',
    author: { name: 'Sam Okoro' },
  },
  {
    id: 'p-5',
    title: 'Offline-first imagery for design system docs',
    excerpt:
      'Why every visual in this system is an inline SVG data-URI, and how that keeps verification deterministic.',
    cover: covers[4],
    category: 'Engineering',
    date: new Date(Date.now() - 8 * 86_400_000).toISOString(),
    readTime: '4 min read',
    author: { name: 'Lena Fischer' },
  },
  {
    id: 'p-6',
    title: 'A gallery that respects reduced motion',
    excerpt:
      'Polaroid angles straighten, carousels settle, and every spring flattens to a near-instant step when asked.',
    cover: covers[5],
    category: 'Motion',
    date: new Date(Date.now() - 11 * 86_400_000).toISOString(),
    readTime: '5 min read',
    author: { name: 'Mara Vasquez' },
  },
  {
    id: 'p-7',
    title: 'Editorial index patterns that actually scale',
    excerpt:
      'Chip filters, pagination and a featured slot that never duplicates a post in the grid below it.',
    cover: covers[6],
    category: 'Design',
    date: new Date(Date.now() - 14 * 86_400_000).toISOString(),
    readTime: '8 min read',
    author: { name: 'Devon Park' },
  },
  {
    id: 'p-8',
    title: 'Procedural micro-sound in six kilobytes',
    excerpt:
      'No assets, no network. Tiny Web Audio voices that make interface feedback feel like hardware.',
    cover: covers[7],
    category: 'Engineering',
    date: new Date(Date.now() - 20 * 86_400_000).toISOString(),
    readTime: '10 min read',
    author: { name: 'Priya Nair' },
  },
];

const create = (args: BlogGridArgs): HTMLElement => {
  const grid = document.createElement('fx-blog-grid');
  grid.setAttribute('eyebrow', 'Journal');
  grid.setAttribute('title', 'Notes from the darkroom');
  grid.setAttribute(
    'description',
    'Essays on interface craft, motion physics and the quiet engineering behind a design system.',
  );
  grid.setAttribute('posts', JSON.stringify(posts));
  grid.setAttribute('columns', args.columns);
  grid.setAttribute('page-size', String(args.pageSize));
  grid.setAttribute('show-featured', String(args.showFeatured));
  grid.setAttribute('show-filters', String(args.showFilters));
  grid.style.width = '100%';
  return grid;
};

const eventLog = (host: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'last event: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-post-select', (event) => {
    const detail = (event as CustomEvent<{ id: string }>).detail;
    output.textContent = `fx-post-select: { id: "${detail.id}" }`;
  });
  host.addEventListener('fx-category-change', (event) => {
    const detail = (event as CustomEvent<{ category: string }>).detail;
    output.textContent = `fx-category-change: { category: "${detail.category}" }`;
  });
  return output;
};

const base: BlogGridArgs = {
  columns: '3',
  pageSize: 6,
  showFeatured: true,
  showFilters: true,
};

const meta = {
  title: 'Sections/Blog Grid',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '1080px';
    const grid = create(args);
    wrapper.append(
      caption('featured hero · category chips · numbered pagination · <fx-card> + <fx-image>'),
      grid,
      eventLog(grid),
    );
    return wrapper;
  },
  argTypes: {
    columns: { control: 'inline-radio', options: ['2', '3'] },
    pageSize: { control: { type: 'number', min: 1, max: 12, step: 1 } },
    showFeatured: { control: 'boolean' },
    showFilters: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<BlogGridArgs>;

export default meta;
type Story = StoryObj<BlogGridArgs>;

export const Default: Story = {};

export const TwoColumns: Story = {
  args: { columns: '2' },
};

export const Paginated: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '1080px';
    const grid = create({ ...args, pageSize: 3 });
    wrapper.append(
      caption('page-size="3" — pagination reappears, filtering resets to page 1'),
      grid,
      eventLog(grid),
    );
    return wrapper;
  },
};

export const NoFeatured: Story = {
  args: { showFeatured: false },
};

export const NoFilters: Story = {
  args: { showFilters: false },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '14px';
      column.style.width = '100%';

      const compact = create({ ...base, columns: '2', pageSize: 4 });
      column.append(compact);
      return column;
    }),
};
