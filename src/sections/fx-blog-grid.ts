import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { blogGridCardVars } from '../tokens/motion';
import '../atoms/fx-avatar';
import '../atoms/fx-badge';
import '../atoms/fx-chip';
import '../atoms/fx-image';
import '../atoms/fx-time';
import '../molecules/fx-card';
import '../molecules/fx-empty-state';
import '../molecules/fx-pagination';

type ColumnCount = '2' | '3';

interface PostAuthor {
  name: string;
  avatar?: string;
}

interface Post {
  id: string;
  title: string;
  excerpt: string;
  cover?: string;
  category: string;
  date: string;
  readTime?: string;
  author: PostAuthor;
  href?: string;
  featured?: boolean;
}

const COLUMNS: readonly ColumnCount[] = ['2', '3'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
};

const parsePosts = (raw: string | null): Post[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry, index): Post[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<Post>;
      if (typeof candidate.title !== 'string') return [];

      const authorRaw = candidate.author;
      const author =
        authorRaw && typeof authorRaw === 'object' && typeof (authorRaw as PostAuthor).name === 'string'
          ? {
              name: (authorRaw as PostAuthor).name,
              avatar:
                typeof (authorRaw as PostAuthor).avatar === 'string'
                  ? (authorRaw as PostAuthor).avatar
                  : undefined,
            }
          : { name: 'Editorial Team' };

      return [
        {
          id:
            typeof candidate.id === 'string' && candidate.id
              ? candidate.id
              : `post-${index}`,
          title: candidate.title,
          excerpt: typeof candidate.excerpt === 'string' ? candidate.excerpt : '',
          cover: typeof candidate.cover === 'string' ? candidate.cover : undefined,
          category: typeof candidate.category === 'string' ? candidate.category : 'General',
          date: typeof candidate.date === 'string' ? candidate.date : new Date().toISOString(),
          readTime: typeof candidate.readTime === 'string' ? candidate.readTime : undefined,
          author,
          href: typeof candidate.href === 'string' ? candidate.href : undefined,
          featured: candidate.featured === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_cols: 3;
    --_gap: 20px;

    display: block;
    width: 100%;
    min-width: 0;
  }

  [hidden] { display: none !important; }

  .head {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 20px;
  }

  .eyebrow {
    margin: 0;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .eyebrow:empty { display: none; }

  .title {
    margin: 0;
    font-size: clamp(1.5rem, 1.1rem + 1.4vw, 2.05rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.12;
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .description {
    margin: 0;
    max-width: 62ch;
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.55;
    color: var(--fx-ink-muted);
  }

  .description:empty { display: none; }

  .filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 24px;
  }

  .featured {
    margin-bottom: 28px;
  }

  .featured-card { width: 100%; }

  .split {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    align-items: stretch;
  }

  .split-media {
    position: relative;
    min-height: 260px;
    background: var(--fx-surface-hover);
  }

  .split-media fx-image {
    height: 100%;
  }

  .split-media fx-image::part(frame) {
    height: 100%;
  }

  .split-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 28px;
    min-width: 0;
    justify-content: center;
  }

  .meta-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  .meta-dot { opacity: 0.5; }

  .read-time { white-space: nowrap; }

  .post-title {
    display: block;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    text-align: left;
    font: inherit;
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.25;
    color: var(--fx-ink);
    cursor: pointer;
    transition: color 140ms ease;
  }

  .post-title:hover { color: var(--fx-accent-text, var(--fx-accent)); }

  .post-title:focus-visible {
    outline: none;
    border-radius: var(--fx-radius-sm, 6px);
    box-shadow: var(--fx-ring);
  }

  .split-body .post-title { font-size: clamp(1.15rem, 1rem + 0.8vw, 1.5rem); }

  .post-excerpt {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.6;
    color: var(--fx-ink-muted);
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .author-row {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-top: 2px;
  }

  .author-name {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(var(--_cols), minmax(0, 1fr));
    gap: var(--_gap);
    align-items: stretch;
  }

  .post-card { height: 100%; }

  .card-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
    height: 100%;
  }

  .card-body .post-title {
    font-size: var(--fx-text-md, 0.9375rem);
  }

  .card-body .post-excerpt { -webkit-line-clamp: 2; }

  .card-body .author-row { margin-top: auto; padding-top: 4px; }

  .card-metrics {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .empty {
    margin-top: 8px;
  }

  .pager {
    display: flex;
    justify-content: center;
    margin-top: 32px;
  }

  @media (max-width: 860px) {
    .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .split { grid-template-columns: 1fr; }
    .split-media { min-height: 220px; }
    .split-body { padding: 22px; }
  }

  @media (max-width: 600px) {
    .grid { grid-template-columns: minmax(0, 1fr); }
    .split-body { padding: 18px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .post-title { transition: none; }
  }
`;

const content = `
  <header class="head" part="header">
    <p class="eyebrow" part="eyebrow"></p>
    <h2 class="title" part="title"></h2>
    <p class="description" part="description"></p>
  </header>
  <div class="filters" part="filters" role="group" aria-label="Filter posts by category"></div>
  <div class="featured" part="featured" hidden></div>
  <div class="grid" part="grid"></div>
  <fx-empty-state
    class="empty"
    part="empty"
    icon="search"
    title="No posts found"
    description="Try a different category or clear the filter."
    compact
    hidden
  ></fx-empty-state>
  <div class="pager" part="pager" hidden><fx-pagination variant="numbered"></fx-pagination></div>
`;

export class FxBlogGrid extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'eyebrow',
      'title',
      'description',
      'posts',
      'active-category',
      'page-size',
      'show-featured',
      'show-filters',
      'columns',
    ];
  }

  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private descriptionEl!: HTMLParagraphElement;
  private filtersEl!: HTMLDivElement;
  private featuredEl!: HTMLDivElement;
  private gridEl!: HTMLDivElement;
  private emptyEl!: HTMLElement;
  private pagerEl!: HTMLDivElement;
  private paginationEl!: HTMLElement;

  private posts: Post[] = [];
  private postsRaw: string | null = null;
  private categories: string[] = ['All'];
  private filterSig = '';
  private featuredSig = '';
  private gridSig = '';
  private activeCategory = 'All';
  private currentPage = 1;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.eyebrowEl = this.query<HTMLParagraphElement>('.eyebrow');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.descriptionEl = this.query<HTMLParagraphElement>('.description');
    this.filtersEl = this.query<HTMLDivElement>('.filters');
    this.featuredEl = this.query<HTMLDivElement>('.featured');
    this.gridEl = this.query<HTMLDivElement>('.grid');
    this.emptyEl = this.query<HTMLElement>('.empty');
    this.pagerEl = this.query<HTMLDivElement>('.pager');
    this.paginationEl = this.query<HTMLElement>('fx-pagination');

    this.filtersEl.addEventListener('fx-change', this.onCategoryChange);
    this.paginationEl.addEventListener('fx-change', this.onPageChange);
    this.addEventListener('click', this.onClick);
  }

  private safeColumns(): ColumnCount {
    const raw = this.getAttribute('columns');
    return COLUMNS.includes(raw as ColumnCount) ? (raw as ColumnCount) : '3';
  }

  private pageSize(): number {
    const raw = Number.parseInt(this.getAttribute('page-size') ?? '', 10);
    return clamp(Number.isFinite(raw) ? raw : 6, 1, 100);
  }

  private showFeatured(): boolean {
    return this.getAttribute('show-featured') !== 'false';
  }

  protected sync(): void {
    if (!this.filtersEl) return;

    const columns = this.safeColumns();
    if (this.getAttribute('columns') !== columns) setAttr(this, 'columns', columns);
    this.style.setProperty('--_cols', columns === '2' ? '2' : '3');

    this.eyebrowEl.textContent = this.getAttribute('eyebrow') ?? '';
    this.titleEl.textContent = this.getAttribute('title') ?? '';
    this.descriptionEl.textContent = this.getAttribute('description') ?? '';

    const showFilters = this.getAttribute('show-filters') !== 'false';
    this.filtersEl.hidden = !showFilters;

    const raw = this.getAttribute('posts');
    if (raw !== this.postsRaw) {
      this.postsRaw = raw;
      this.posts = parsePosts(raw);
      this.currentPage = 1;
      this.filterSig = '';
      this.featuredSig = '';
      this.gridSig = '';
    }

    const seen = new Set<string>();
    const categories = ['All'];
    for (const post of this.posts) {
      if (!seen.has(post.category)) {
        seen.add(post.category);
        categories.push(post.category);
      }
    }
    this.categories = categories;

    let active = this.getAttribute('active-category') ?? 'All';
    if (!this.categories.includes(active)) active = 'All';
    if (active !== this.activeCategory) {
      this.activeCategory = active;
      this.currentPage = 1;
    }
    if (this.getAttribute('active-category') !== active) {
      setAttr(this, 'active-category', active);
    }

    this.renderFilters();
    this.renderBody();
  }

  private renderFilters(): void {
    const sig = this.categories.join('|');
    if (sig !== this.filterSig) {
      this.filterSig = sig;
      const fragment = document.createDocumentFragment();
      for (const category of this.categories) {
        const chip = document.createElement('fx-chip');
        chip.setAttribute('selectable', '');
        chip.setAttribute('value', category);
        chip.textContent = category;
        fragment.append(chip);
      }
      this.filtersEl.replaceChildren(fragment);
    }
    this.updateChipSelection();
  }

  private updateChipSelection(): void {
    const chips = this.filtersEl.querySelectorAll<HTMLElement>('fx-chip');
    for (const chip of chips) {
      const isActive = chip.getAttribute('value') === this.activeCategory;
      if (isActive !== chip.hasAttribute('selected')) {
        chip.toggleAttribute('selected', isActive);
      }
    }
  }

  private renderBody(): void {
    const active = this.activeCategory;
    const filtered = this.posts.filter(
      (post) => active === 'All' || post.category === active,
    );

    const featuredCandidate = this.showFeatured()
      ? this.posts.find((post) => post.featured)
      : undefined;
    const featuredVisible =
      !!featuredCandidate &&
      (active === 'All' || featuredCandidate.category === active);

    const gridPosts = filtered.filter(
      (post) => !(featuredVisible && featuredCandidate && post.id === featuredCandidate.id),
    );

    const size = this.pageSize();
    const totalPages = Math.max(1, Math.ceil(gridPosts.length / size));
    this.currentPage = clamp(this.currentPage, 1, totalPages);
    const start = (this.currentPage - 1) * size;
    const pageItems = gridPosts.slice(start, start + size);

    this.renderFeatured(featuredVisible ? featuredCandidate : undefined);
    this.renderGrid(pageItems, featuredVisible);

    const isEmpty = gridPosts.length === 0 && !featuredVisible;
    this.emptyEl.hidden = !isEmpty;
    this.gridEl.hidden = pageItems.length === 0;

    if (this.paginationEl.getAttribute('total') !== String(totalPages)) {
      setAttr(this.paginationEl, 'total', String(totalPages));
    }
    if (this.paginationEl.getAttribute('page') !== String(this.currentPage)) {
      setAttr(this.paginationEl, 'page', String(this.currentPage));
    }
    this.pagerEl.hidden = isEmpty || totalPages <= 1;
  }

  private renderFeatured(post: Post | undefined): void {
    const sig = post ? post.id : 'none';
    if (sig === this.featuredSig) return;
    this.featuredSig = sig;

    if (!post) {
      this.featuredEl.hidden = true;
      this.featuredEl.replaceChildren();
      return;
    }

    const card = document.createElement('fx-card');
    card.className = 'featured-card';
    card.setAttribute('interactive', '');
    card.setAttribute('padding', 'none');
    card.dataset.id = post.id;

    const split = el('div', 'split');

    const media = el('div', 'split-media');
    const image = document.createElement('fx-image');
    if (post.cover) image.setAttribute('src', post.cover);
    image.setAttribute('alt', post.title);
    image.setAttribute('aspect', '4 / 3');
    image.setAttribute('radius', 'none');
    image.setAttribute('lazy', 'false');
    media.append(image);

    const body = el('div', 'split-body');
    const metrics = this.buildMeta(post, true);
    const titleButton = el('button', 'post-title');
    titleButton.type = 'button';
    titleButton.dataset.open = post.id;
    titleButton.textContent = post.title;

    const excerpt = el('p', 'post-excerpt');
    excerpt.textContent = post.excerpt;

    const author = this.buildAuthor(post.author);

    body.append(metrics, titleButton, excerpt, author);
    split.append(media, body);
    card.append(split);
    this.featuredEl.replaceChildren(card);
    this.featuredEl.hidden = false;
  }

  private renderGrid(posts: Post[], featuredVisible: boolean): void {
    const sig = `${this.activeCategory}|${this.currentPage}|${featuredVisible ? 1 : 0}|${posts
      .map((post) => post.id)
      .join(',')}`;
    if (sig === this.gridSig) return;
    this.gridSig = sig;

    const fragment = document.createDocumentFragment();
    for (const post of posts) fragment.append(this.buildCard(post));
    this.gridEl.replaceChildren(fragment);

    if (posts.length > 0) this.animateCards();
  }

  private animateCards(): void {
    const cards = Array.from(this.gridEl.children);
    if (cards.length === 0) return;

    const vars = blogGridCardVars();
    if (vars.travel === 0) {
      gsap.set(cards, { opacity: 1, y: 0 });
      return;
    }

    gsap.fromTo(
      cards,
      { opacity: 0, y: vars.travel },
      {
        opacity: 1,
        y: 0,
        duration: vars.duration,
        ease: vars.ease,
        stagger: vars.stagger,
        overwrite: 'auto',
      },
    );
  }

  private buildMeta(post: Post, featured: boolean): HTMLDivElement {
    const row = el('div', 'meta-row');
    const badge = document.createElement('fx-badge');
    badge.setAttribute('variant', 'accent');
    badge.setAttribute('size', 'sm');
    badge.textContent = post.category;
    row.append(badge);

    const dot = el('span', 'meta-dot');
    dot.textContent = '·';
    row.append(dot);

    const date = document.createElement('fx-time');
    date.setAttribute('datetime', post.date);
    date.setAttribute('format', 'short');
    row.append(date);

    if (post.readTime) {
      const dot2 = el('span', 'meta-dot');
      dot2.textContent = '·';
      const read = el('span', 'read-time');
      read.textContent = post.readTime;
      row.append(dot2, read);
    }

    if (featured) {
      const flag = document.createElement('fx-badge');
      flag.setAttribute('variant', 'outline');
      flag.setAttribute('size', 'sm');
      flag.textContent = 'Featured';
      row.append(flag);
    }

    return row;
  }

  private buildAuthor(author: PostAuthor): HTMLDivElement {
    const row = el('div', 'author-row');
    const avatar = document.createElement('fx-avatar');
    avatar.setAttribute('size', 'sm');
    avatar.setAttribute('name', author.name);
    if (author.avatar) avatar.setAttribute('src', author.avatar);

    const name = el('span', 'author-name');
    name.textContent = author.name;
    row.append(avatar, name);
    return row;
  }

  private buildCard(post: Post): HTMLElement {
    const card = document.createElement('fx-card');
    card.className = 'post-card';
    card.setAttribute('interactive', '');
    card.setAttribute('padding', 'md');
    card.dataset.id = post.id;

    if (post.cover) {
      const image = document.createElement('fx-image');
      image.setAttribute('slot', 'media');
      image.setAttribute('src', post.cover);
      image.setAttribute('alt', post.title);
      image.setAttribute('aspect', '16 / 9');
      image.setAttribute('radius', 'none');
      image.setAttribute('lazy', 'false');
      card.append(image);
    }

    const body = el('div', 'card-body');
    const titleButton = el('button', 'post-title');
    titleButton.type = 'button';
    titleButton.dataset.open = post.id;
    titleButton.textContent = post.title;

    const excerpt = el('p', 'post-excerpt');
    excerpt.textContent = post.excerpt;

    body.append(this.buildMeta(post, false), titleButton, excerpt, this.buildAuthor(post.author));
    card.append(body);
    return card;
  }

  private onCategoryChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ selected?: boolean; value?: string }>).detail ?? {};
    const value = detail.value ?? 'All';

    if (detail.selected === false) {
      // Filters behave like a radio group: keep the active chip on.
      this.updateChipSelection();
      return;
    }

    if (value === this.activeCategory) {
      this.updateChipSelection();
      return;
    }

    this.activeCategory = value;
    this.currentPage = 1;
    setAttr(this, 'active-category', value);
    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-category-change', {
        detail: { category: value },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onPageChange = (event: Event): void => {
    const page = Number((event as CustomEvent<{ page?: number }>).detail?.page);
    if (!Number.isFinite(page) || page === this.currentPage) return;
    this.currentPage = page;
    this.renderBody();
  };

  private postById(id: string): Post | undefined {
    return this.posts.find((post) => post.id === id);
  }

  private onClick = (event: MouseEvent): void => {
    const path = event
      .composedPath()
      .filter((node): node is Node => node instanceof Node);

    const card = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        (node.classList.contains('post-card') || node.classList.contains('featured-card')),
    );
    if (!card) return;

    // Only treat the card surface / its title button as a selection.
    const id = card.dataset.id ?? '';
    const post = this.postById(id);
    if (!post) return;

    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-post-select', {
        detail: { id, post },
        bubbles: true,
        composed: true,
      }),
    );
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.gridEl.children);
  }
}

if (!customElements.get('fx-blog-grid')) {
  customElements.define('fx-blog-grid', FxBlogGrid);
}
