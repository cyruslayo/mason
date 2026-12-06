import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5c';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface ArticleArgs {
  showToc: boolean;
  showProgress: boolean;
  explicitHeadings: boolean;
}

const svgCover = (from: string, to: string, label: string): string => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="600" viewBox="0 0 1400 600">` +
    `<defs>` +
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
    `</linearGradient>` +
    `<radialGradient id="r" cx="0.22" cy="0.16" r="0.8">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0.3"/>` +
    `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<rect width="1400" height="600" fill="url(#g)"/>` +
    `<rect width="1400" height="600" fill="url(#r)"/>` +
    `<g fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="2">` +
    `<circle cx="1120" cy="150" r="110"/><circle cx="1120" cy="150" r="180"/>` +
    `<path d="M80 500 L360 300 L640 460 L980 200 L1320 380"/>` +
    `</g>` +
    `<text x="56" y="540" font-family="ui-monospace, monospace" font-size="24" ` +
    `fill="#ffffff" fill-opacity="0.85" letter-spacing="4">${label}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const cover = svgCover('#1f3a5f', '#0a1119', 'READING / 2400');
const inlineImage = svgCover('#39506b', '#0c141c', 'FIGURE 01');

const CODE = `const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) setActive(entry.target.id);
    }
  },
  { rootMargin: '-92px 0px -62% 0px' },
);

for (const heading of headings) observer.observe(heading);`;

const addText = (
  parent: HTMLElement,
  tag: keyof HTMLElementTagNameMap,
  text: string,
  id?: string,
): HTMLElement => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (id) node.id = id;
  parent.append(node);
  return node;
};

const buildProse = (article: HTMLElement, explicit: boolean): void => {
  addText(
    article,
    'p',
    'Documentation is a performance. The reader arrives with a question, and every pixel between them and the answer is a cost. This layout treats the article as the stage: one steady column, a quiet rail of orientation, and a progress bar that never asks for attention.',
  );

  addText(
    article,
    'h2',
    'The quiet canvas',
    explicit ? 'quiet-canvas' : undefined,
  );
  addText(
    article,
    'p',
    'Precision Darkroom keeps four planes and a single accent. The side effect is that reading surfaces feel calm by default: hairlines do the dividing, ink weight does the hierarchy, and the accent is reserved for the exact place the reader is standing.',
  );
  addText(
    article,
    'p',
    'When a page earns attention, it should earn it from typography, not from decoration. The table of contents is deliberately small — a 13px rail that brightens on the active heading and fades back when the reader moves on.',
  );

  addText(
    article,
    'h2',
    'Motion with mass',
    explicit ? 'motion-mass' : undefined,
  );
  addText(
    article,
    'h3',
    'Springs over curves',
    explicit ? 'springs-curves' : undefined,
  );
  addText(
    article,
    'p',
    'The reading progress bar is not animated with a hand-written easing curve. It inherits the system’s outQuart settle, which reads as a physical object sliding into place rather than a value snapping to a number.',
  );

  const code = document.createElement('fx-code-block');
  code.setAttribute('language', 'ts');
  code.setAttribute('filename', 'reading-toc.ts');
  code.setAttribute('line-numbers', '');
  code.setAttribute('code', CODE);
  article.append(code);

  addText(
    article,
    'h3',
    'Active heading detection',
    explicit ? 'active-heading' : undefined,
  );
  addText(
    article,
    'p',
    'An IntersectionObserver watches each heading against a top-biased root margin. A scroll fallback recomputes the active heading from bounding rects, so the rail stays correct even when several headings share the viewport.',
  );

  addText(
    article,
    'h2',
    'Shipping under constraint',
    explicit ? 'shipping' : undefined,
  );

  const alert = document.createElement('fx-alert');
  alert.setAttribute('variant', 'accent');
  alert.setAttribute('title', 'Reduced motion is a first-class state');
  alert.textContent =
    'Smooth scrolling collapses to an instant jump, and the active indicator repositions without a tween. State still changes; only the travel is removed.';
  article.append(alert);

  const text = addText(
    article,
    'p',
    'The layout is intentionally additive. It does not know what a code block, an alert, or a figure is — it only knows how to track headings and how much of the article remains. Everything inside the prose slot is ordinary light DOM.',
  );
  const list = document.createElement('ul');
  for (const item of [
    'A sticky progress bar that spans the reading column.',
    'A right-hand table of contents that scrolls with you.',
    'A share affordance that copies the canonical URL.',
  ]) {
    const point = document.createElement('li');
    point.textContent = item;
    list.append(point);
  }
  text.after(list);

  const figure = document.createElement('fx-image');
  figure.setAttribute('src', inlineImage);
  figure.setAttribute('alt', 'Abstract figure showing a rising signal trace');
  figure.setAttribute('aspect', '21 / 9');
  figure.setAttribute('radius', 'lg');
  figure.setAttribute('lazy', 'false');
  article.append(figure);

  addText(
    article,
    'h2',
    'What comes next',
    explicit ? 'next' : undefined,
  );
  addText(
    article,
    'p',
    'The next pass folds in nested heading levels, a reading-time estimate derived from word count, and cross-article navigation. None of it changes the contract of the layout: prose in, orientation out.',
  );
  addText(
    article,
    'p',
    'Scroll to the bottom and watch the progress bar settle at one hundred. Click any heading in the rail and the page jumps cleanly, clearing the sticky bar by exactly the offset the motion tokens define.',
  );
};

const buildFooter = (article: HTMLElement): void => {
  const footer = document.createElement('div');
  footer.setAttribute('slot', 'footer');
  footer.style.display = 'flex';
  footer.style.alignItems = 'center';
  footer.style.gap = '14px';
  footer.style.width = '100%';

  const avatar = document.createElement('fx-avatar');
  avatar.setAttribute('name', 'Mara Vasquez');
  avatar.setAttribute('size', 'lg');

  const bio = document.createElement('div');
  bio.style.display = 'flex';
  bio.style.flexDirection = 'column';
  bio.style.gap = '2px';
  bio.style.flex = '1';
  bio.style.minWidth = '0';
  const name = document.createElement('strong');
  name.textContent = 'Mara Vasquez';
  name.style.fontSize = '0.875rem';
  const role = document.createElement('span');
  role.textContent = 'Principal design engineer · writes about interface craft';
  role.style.fontSize = '0.75rem';
  role.style.color = 'var(--fx-ink-muted)';
  bio.append(name, role);

  const next = document.createElement('fx-button');
  next.setAttribute('variant', 'secondary');
  next.setAttribute('size', 'sm');
  next.textContent = 'Next article →';

  footer.append(avatar, bio, next);
  article.append(footer);
};

const create = (args: ArticleArgs): HTMLElement => {
  const article = document.createElement('fx-article-layout');
  article.setAttribute('title', 'The reading experience is a performance');
  article.setAttribute(
    'subtitle',
    'A technical article layout with a live reading-progress bar and a sticky, auto-tracked table of contents.',
  );
  article.setAttribute('category', 'Design Systems');
  article.setAttribute('date', new Date(Date.now() - 4 * 86_400_000).toISOString());
  article.setAttribute('read-time', '8 min read');
  article.setAttribute('author-name', 'Mara Vasquez');
  article.setAttribute('author-role', 'Principal design engineer');
  article.setAttribute('cover', cover);
  article.setAttribute('show-toc', String(args.showToc));
  article.setAttribute('show-progress', String(args.showProgress));
  article.style.width = '100%';

  if (args.explicitHeadings) {
    article.setAttribute(
      'headings',
      JSON.stringify([
        { id: 'quiet-canvas', text: 'The quiet canvas', level: 2 },
        { id: 'motion-mass', text: 'Motion with mass', level: 2 },
        { id: 'springs-curves', text: 'Springs over curves', level: 3 },
        { id: 'active-heading', text: 'Active heading detection', level: 3 },
        { id: 'shipping', text: 'Shipping under constraint', level: 2 },
        { id: 'next', text: 'What comes next', level: 2 },
      ]),
    );
  }

  buildProse(article, args.explicitHeadings);
  buildFooter(article);
  return article;
};

const eventLog = (host: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'last event: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-toc-navigate', (event) => {
    const detail = (event as CustomEvent<{ id: string }>).detail;
    output.textContent = `fx-toc-navigate: { id: "${detail.id}" }`;
  });
  return output;
};

const base: ArticleArgs = {
  showToc: true,
  showProgress: true,
  explicitHeadings: false,
};

const meta = {
  title: 'Sections/Article Layout',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '1040px';
    const article = create(args);
    wrapper.append(
      caption('scroll the page — progress bar + IntersectionObserver TOC · <fx-copy-button> share'),
      article,
      eventLog(article),
    );
    return wrapper;
  },
  argTypes: {
    showToc: { control: 'boolean' },
    showProgress: { control: 'boolean' },
    explicitHeadings: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<ArticleArgs>;

export default meta;
type Story = StoryObj<ArticleArgs>;

export const Default: Story = {};

export const ExplicitHeadings: Story = {
  args: { explicitHeadings: true },
};

export const NoToc: Story = {
  args: { showToc: false },
};

export const NoProgress: Story = {
  args: { showProgress: false },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.width = '100%';
      const article = create({ ...base, showToc: false });
      column.append(article);
      return column;
    }),
};
