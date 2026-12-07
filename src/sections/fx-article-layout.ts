import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { ARTICLE_LAYOUT_MOTION, prefersReducedMotion, tocIndicatorVars } from '../tokens/motion';
import '../atoms/fx-avatar';
import '../atoms/fx-badge';
import '../atoms/fx-copy-button';
import '../atoms/fx-divider';
import '../atoms/fx-image';
import '../atoms/fx-progress';
import '../atoms/fx-time';

interface HeadingEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

interface ResolvedHeading extends HeadingEntry {
  el?: HTMLElement;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const slugify = (text: string): string => {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'section';
};

const parseHeadings = (raw: string | null): HeadingEntry[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index): HeadingEntry[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<HeadingEntry>;
      const text = typeof candidate.text === 'string' ? candidate.text : '';
      if (!text) return [];
      return [
        {
          id:
            typeof candidate.id === 'string' && candidate.id
              ? candidate.id
              : `section-${index}`,
          text,
          level: candidate.level === 3 ? 3 : 2,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
    color: var(--fx-ink);
  }

  [hidden] { display: none !important; }

  .progress-wrap {
    position: sticky;
    top: 0;
    z-index: 6;
    margin: 0 -2px;
    padding: 2px 0;
    background: color-mix(in srgb, var(--fx-surface) 86%, transparent);
    backdrop-filter: blur(8px);
  }

  /*
   * Progressive enhancement: where the browser supports scroll-driven
   * animations, drive the reading-progress track directly on the compositor
   * thread — no scroll listener, no rAF, no JS value write per frame. The
   * <fx-progress> value is still synchronised from JS so programmatic
   * inspection and browsers without scroll-timeline support keep working.
   */
  @supports (animation-timeline: scroll()) {
    .progress-native {
      position: var(--_native-pos, absolute);
      display: none;
    }

    /* The JS-synced <fx-progress> stays in the DOM (value still written) but
       yields the visible track to the compositor-driven native bar. */
    :host([data-scroll-timeline]) fx-progress {
      opacity: 0;
    }

    :host([data-scroll-timeline]) .progress-native {
      display: block;
      position: absolute;
      left: 0;
      right: 0;
      top: 50%;
      height: 2px;
      margin-top: -1px;
      border-radius: var(--fx-radius-pill, 999px);
      overflow: hidden;
      background: var(--fx-border);
      pointer-events: none;
    }

    :host([data-scroll-timeline]) .progress-native::after {
      content: "";
      position: absolute;
      inset: 0;
      transform-origin: left center;
      transform: scaleX(0);
      background: var(--fx-accent);
      animation: fx-article-progress linear both;
      animation-timeline: scroll(root block);
    }
  }

  @keyframes fx-article-progress {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  @media (prefers-reduced-motion: reduce) {
    :host([data-scroll-timeline]) .progress-native::after {
      animation: none;
    }
  }

  .article {
    padding: 32px 0 0;
  }

  .head {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 28px;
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
    font-size: clamp(1.85rem, 1.2rem + 2.2vw, 2.75rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.02em;
    line-height: 1.08;
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .subtitle {
    margin: 0;
    max-width: 68ch;
    font-size: clamp(1rem, 0.9rem + 0.4vw, 1.15rem);
    line-height: 1.55;
    color: var(--fx-ink-muted);
  }

  .subtitle:empty { display: none; }

  .meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 6px;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  .author-id {
    display: flex;
    flex-direction: column;
    line-height: 1.3;
  }

  .author-name {
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink);
  }

  .author-role {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
  }

  .author-role:empty { display: none; }

  .date { white-space: nowrap; }

  .share { margin-left: auto; }

  .cover-wrap {
    margin: 24px 0 32px;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 232px;
    gap: 56px;
    align-items: start;
  }

  .prose {
    min-width: 0;
    max-width: 72ch;
  }

  /* ---- slotted prose ------------------------------------------------ */

  .prose ::slotted(h2) {
    margin: 2.1em 0 0.55em;
    font-size: 1.5rem;
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.2;
    color: var(--fx-ink);
    scroll-margin-top: ${ARTICLE_LAYOUT_MOTION.scrollOffset}px;
  }

  .prose ::slotted(h3) {
    margin: 1.8em 0 0.45em;
    font-size: 1.15rem;
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 1.3;
    color: var(--fx-ink);
    scroll-margin-top: ${ARTICLE_LAYOUT_MOTION.scrollOffset}px;
  }

  .prose ::slotted(h2:first-child),
  .prose ::slotted(h3:first-child) { margin-top: 0; }

  .prose ::slotted(p) {
    margin: 0 0 1.15em;
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.75;
    color: var(--fx-ink-muted);
  }

  .prose ::slotted(strong) { color: var(--fx-ink); font-weight: var(--fx-weight-semibold, 600); }

  .prose ::slotted(a) {
    color: var(--fx-accent-text, var(--fx-accent));
    text-decoration: none;
    border-bottom: 1px solid color-mix(in srgb, var(--fx-accent) 40%, transparent);
  }

  .prose ::slotted(ul),
  .prose ::slotted(ol) {
    margin: 0 0 1.2em;
    padding-left: 1.4em;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.7;
  }

  .prose ::slotted(li) { margin: 0.3em 0; }

  .prose ::slotted(blockquote) {
    margin: 1.6em 0;
    padding: 4px 0 4px 18px;
    border-left: 2px solid var(--fx-accent);
    color: var(--fx-ink);
    font-size: 1.1rem;
    line-height: 1.6;
    font-style: italic;
  }

  .prose ::slotted(img) {
    display: block;
    width: 100%;
    border-radius: var(--fx-radius-md, 10px);
  }

  .prose ::slotted(fx-image),
  .prose ::slotted(fx-code-block),
  .prose ::slotted(fx-alert),
  .prose ::slotted(fx-surface) {
    display: block;
    margin: 1.6em 0;
  }

  /* ---- table of contents ------------------------------------------- */

  .toc-rail {
    position: sticky;
    top: ${ARTICLE_LAYOUT_MOTION.scrollOffset}px;
    align-self: start;
  }

  .toc {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .toc-title {
    margin: 0;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--fx-ink-muted);
  }

  .toc-list {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-left: 14px;
  }

  .toc-indicator {
    position: absolute;
    left: 0;
    top: 0;
    width: 2px;
    height: 16px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent);
    box-shadow: 0 0 8px color-mix(in srgb, var(--fx-accent) 45%, transparent);
    opacity: 0;
    will-change: transform, height;
  }

  .toc-item {
    display: block;
    width: 100%;
    padding: 5px 8px 5px 6px;
    border: 0;
    border-radius: var(--fx-radius-sm, 6px);
    background: none;
    text-align: left;
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.4;
    color: var(--fx-ink-muted);
    cursor: pointer;
    transition: color 140ms ease, background-color 140ms ease;
  }

  .toc-item[data-level="3"] {
    padding-left: 18px;
    font-size: var(--fx-text-xs, 0.6875rem);
  }

  .toc-item:hover { color: var(--fx-ink); background: var(--fx-highlight); }

  .toc-item:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .toc-item[data-active] {
    color: var(--fx-accent-text, var(--fx-accent));
    font-weight: var(--fx-weight-semibold, 600);
  }

  .foot {
    margin-top: 48px;
    padding-top: 28px;
    border-top: 1px solid var(--fx-border);
  }

  @media (max-width: 900px) {
    .layout { grid-template-columns: minmax(0, 1fr); gap: 0; }
    .toc-rail { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .toc-item { transition: none; }
  }
`;

const content = `
  <div class="progress-wrap" part="progress">
    <fx-progress size="xs" max="100" value="0" label="Article reading progress"></fx-progress>
    <span class="progress-native" part="progress-native" aria-hidden="true"></span>
  </div>
  <article class="article" part="article">
    <header class="head" part="header">
      <p class="eyebrow" part="eyebrow"></p>
      <h1 class="title" part="title"></h1>
      <p class="subtitle" part="subtitle"></p>
      <div class="meta">
        <fx-avatar class="author-avatar" size="md"></fx-avatar>
        <div class="author-id">
          <span class="author-name"></span>
          <span class="author-role"></span>
        </div>
        <fx-divider orientation="vertical" class="author-divider"></fx-divider>
        <fx-time class="date" format="short"></fx-time>
        <fx-badge class="read-time" size="sm" variant="outline"></fx-badge>
        <fx-copy-button class="share" label="Share article"></fx-copy-button>
      </div>
    </header>
    <div class="cover-wrap" part="cover" hidden>
      <fx-image class="cover" fit="cover" aspect="21 / 9" radius="lg" lazy="false"></fx-image>
    </div>
    <div class="layout">
      <div class="prose" part="prose"><slot></slot></div>
      <aside class="toc-rail" part="toc">
        <nav class="toc" aria-label="On this page">
          <p class="toc-title">On this page</p>
          <div class="toc-list">
            <span class="toc-indicator" aria-hidden="true"></span>
          </div>
        </nav>
      </aside>
    </div>
    <footer class="foot" part="footer"><slot name="footer"></slot></footer>
  </article>
`;

export class FxArticleLayout extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'title',
      'subtitle',
      'category',
      'date',
      'read-time',
      'author-name',
      'author-role',
      'author-avatar',
      'cover',
      'show-toc',
      'show-progress',
      'headings',
    ];
  }

  private progressWrap!: HTMLDivElement;
  private progressEl!: HTMLElement;
  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private subtitleEl!: HTMLParagraphElement;
  private avatarEl!: HTMLElement;
  private authorNameEl!: HTMLSpanElement;
  private authorRoleEl!: HTMLSpanElement;
  private dividerEl!: HTMLElement;
  private dateEl!: HTMLElement;
  private readTimeEl!: HTMLElement;
  private shareEl!: HTMLElement;
  private coverWrap!: HTMLDivElement;
  private coverEl!: HTMLElement;
  private articleEl!: HTMLElement;
  private tocRail!: HTMLElement;
  private tocListEl!: HTMLDivElement;
  private tocIndicator!: HTMLSpanElement;
  private footEl!: HTMLElement;
  private defaultSlot!: HTMLSlotElement;
  private footerSlot!: HTMLSlotElement;

  private headings: ResolvedHeading[] = [];
  private tocButtons: HTMLButtonElement[] = [];
  private tocSig = '';
  private activeId = '';
  private observer: IntersectionObserver | null = null;
  private frame = 0;
  private listening = false;
  private nativeTimeline = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.progressWrap = this.query<HTMLDivElement>('.progress-wrap');
    this.progressEl = this.query<HTMLElement>('fx-progress');
    this.eyebrowEl = this.query<HTMLParagraphElement>('.eyebrow');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.subtitleEl = this.query<HTMLParagraphElement>('.subtitle');
    this.avatarEl = this.query<HTMLElement>('.author-avatar');
    this.authorNameEl = this.query<HTMLSpanElement>('.author-name');
    this.authorRoleEl = this.query<HTMLSpanElement>('.author-role');
    this.dividerEl = this.query<HTMLElement>('.author-divider');
    this.dateEl = this.query<HTMLElement>('.date');
    this.readTimeEl = this.query<HTMLElement>('.read-time');
    this.shareEl = this.query<HTMLElement>('.share');
    this.coverWrap = this.query<HTMLDivElement>('.cover-wrap');
    this.coverEl = this.query<HTMLElement>('.cover');
    this.articleEl = this.query<HTMLElement>('.article');
    this.tocRail = this.query<HTMLElement>('.toc-rail');
    this.tocListEl = this.query<HTMLDivElement>('.toc-list');
    this.tocIndicator = this.query<HTMLSpanElement>('.toc-indicator');
    this.footEl = this.query<HTMLElement>('.foot');
    this.defaultSlot = this.query<HTMLSlotElement>('slot:not([name])');
    this.footerSlot = this.query<HTMLSlotElement>('slot[name="footer"]');

    this.tocListEl.addEventListener('click', this.onTocClick);
    this.defaultSlot.addEventListener('slotchange', this.onSlotChange);
    this.footerSlot.addEventListener('slotchange', this.refreshFooter);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.listening && typeof window !== 'undefined') {
      this.listening = true;
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.onResize);
    }
    // Opt the native compositor progress track in where scroll-timeline exists.
    this.nativeTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline: scroll()');
    this.toggleAttribute('data-scroll-timeline', this.nativeTimeline);
    this.scheduleUpdate();
  }

  protected sync(): void {
    if (!this.titleEl) return;

    this.eyebrowEl.textContent = this.getAttribute('category') ?? '';
    this.titleEl.textContent = this.getAttribute('title') ?? '';
    this.subtitleEl.textContent = this.getAttribute('subtitle') ?? '';

    const authorName = this.getAttribute('author-name') ?? '';
    this.authorNameEl.textContent = authorName;
    this.avatarEl.setAttribute('name', authorName || 'Author');
    const avatarSrc = this.getAttribute('author-avatar');
    if (avatarSrc) this.avatarEl.setAttribute('src', avatarSrc);
    else this.avatarEl.removeAttribute('src');

    this.authorRoleEl.textContent = this.getAttribute('author-role') ?? '';

    const authorName2 = this.authorNameEl.textContent ?? '';
    const authorRole = this.authorRoleEl.textContent ?? '';
    this.dividerEl.hidden = !authorName2 && !authorRole;
    this.avatarEl.hidden = !authorName && !avatarSrc;

    const date = this.getAttribute('date');
    this.dateEl.hidden = !date;
    if (date) this.dateEl.setAttribute('datetime', date);

    const readTime = this.getAttribute('read-time');
    this.readTimeEl.hidden = !readTime;
    this.readTimeEl.textContent = readTime ?? '';

    if (typeof window !== 'undefined') {
      this.shareEl.setAttribute('value', window.location.href);
    }

    const cover = this.getAttribute('cover');
    this.coverWrap.hidden = !cover;
    if (cover) {
      this.coverEl.setAttribute('src', cover);
      this.coverEl.setAttribute('alt', this.getAttribute('title') ?? 'Article cover');
    }

    this.progressWrap.hidden = this.getAttribute('show-progress') === 'false';
    this.tocRail.hidden = this.getAttribute('show-toc') === 'false';

    this.refreshFooter();
    this.collectHeadings();

    this.scheduleUpdate();
  }

  private refreshFooter = (): void => {
    const hasFooter = this.footerSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.footEl.hidden = !hasFooter;
  };

  private onSlotChange = (): void => {
    this.collectHeadings();
    this.scheduleUpdate();
  };

  private slottedHeadings(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('h2, h3')).filter((heading) => {
      return !heading.closest('[slot="footer"]') && !heading.closest('[slot="author"]');
    });
  }

  private resolveElement(id: string, scanned: HTMLElement[]): HTMLElement | undefined {
    const direct = scanned.find((node) => node.id === id);
    if (direct) return direct;
    return Array.from(this.querySelectorAll<HTMLElement>('[id]')).find((node) => node.id === id);
  }

  private collectHeadings(): void {
    const scanned = this.slottedHeadings();
    const attributeRaw = this.getAttribute('headings');
    let entries: HeadingEntry[];

    if (attributeRaw) {
      entries = parseHeadings(attributeRaw);
    } else {
      const used = new Set<string>();
      entries = scanned.map((heading, index) => {
        let id = heading.id;
        if (!id) {
          const base = slugify(heading.textContent ?? '');
          id = base;
          let suffix = 1;
          while (used.has(id)) {
            id = `${base}-${suffix}`;
            suffix += 1;
          }
          heading.id = id;
        }
        used.add(id);
        heading.style.scrollMarginTop = `${ARTICLE_LAYOUT_MOTION.scrollOffset}px`;
        return {
          id,
          text: (heading.textContent ?? '').trim() || `Section ${index + 1}`,
          level: heading.tagName === 'H3' ? 3 : 2,
        };
      });
    }

    const resolved: ResolvedHeading[] = entries.map((entry) => {
      const node = this.resolveElement(entry.id, scanned);
      if (node) node.style.scrollMarginTop = `${ARTICLE_LAYOUT_MOTION.scrollOffset}px`;
      return { ...entry, el: node };
    });

    this.headings = resolved;
    this.renderToc(resolved);
    this.observeHeadings(resolved);
    this.scheduleUpdate();
  }

  private renderToc(headings: ResolvedHeading[]): void {
    const sig = headings.map((h) => `${h.id}:${h.level}:${h.text}`).join('|');
    if (sig === this.tocSig) return;
    this.tocSig = sig;

    for (const button of this.tocButtons) button.remove();
    this.tocButtons = [];

    const fragment = document.createDocumentFragment();
    for (const heading of headings) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'toc-item';
      button.setAttribute('part', 'toc-item');
      button.dataset.id = heading.id;
      button.dataset.level = String(heading.level);
      button.textContent = heading.text;
      fragment.append(button);
      this.tocButtons.push(button);
    }

    this.tocListEl.append(fragment);
    this.tocIndicator.style.opacity = '0';
    this.activeId = '';
    this.scheduleUpdate();
  }

  private observeHeadings(headings: ResolvedHeading[]): void {
    this.observer?.disconnect();
    this.observer = null;

    if (typeof IntersectionObserver === 'undefined') return;

    const targets = headings
      .map((heading) => heading.el)
      .filter((node): node is HTMLElement => !!node);
    if (targets.length === 0) return;

    this.observer = new IntersectionObserver(
      () => {
        this.scheduleUpdate();
      },
      {
        rootMargin: `-${ARTICLE_LAYOUT_MOTION.scrollOffset}px 0px -62% 0px`,
        threshold: [0, 1],
      },
    );
    for (const target of targets) this.observer.observe(target);
  }

  private onScroll = (): void => {
    this.scheduleUpdate();
  };

  private onResize = (): void => {
    this.positionIndicator();
    this.scheduleUpdate();
  };

  private scheduleUpdate(): void {
    if (typeof window === 'undefined') return;
    if (this.frame) return;
    this.frame = window.requestAnimationFrame(() => {
      this.frame = 0;
      this.updateProgress();
      this.updateActiveHeading();
    });
  }

  private articleProgress(): number {
    if (!this.articleEl) return 0;
    const rect = this.articleEl.getBoundingClientRect();
    const articleTop = rect.top + window.scrollY;
    const height = this.articleEl.offsetHeight;
    const denominator = Math.max(1, height - window.innerHeight);
    const scrolled = window.scrollY - articleTop + ARTICLE_LAYOUT_MOTION.scrollOffset;
    return clamp((scrolled / denominator) * 100, 0, 100);
  }

  private updateProgress(): void {
    if (!this.progressEl || this.progressWrap.hidden) return;
    const value = Math.round(this.articleProgress());
    this.progressEl.setAttribute('value', String(value));
  }

  private updateActiveHeading(): void {
    if (this.headings.length === 0) {
      this.setActive('');
      return;
    }

    const threshold = ARTICLE_LAYOUT_MOTION.activeThreshold;
    let chosen = this.headings[0].id;

    for (const heading of this.headings) {
      if (!heading.el) continue;
      const top = heading.el.getBoundingClientRect().top;
      if (top <= threshold) chosen = heading.id;
      else break;
    }

    this.setActive(chosen);
  }

  private setActive(id: string): void {
    if (id === this.activeId) return;
    this.activeId = id;

    for (const button of this.tocButtons) {
      if (button.dataset.id === id) button.setAttribute('data-active', '');
      else button.removeAttribute('data-active');
    }
    this.positionIndicator();
  }

  private positionIndicator(): void {
    const button = this.tocButtons.find((node) => node.dataset.id === this.activeId);
    if (!button) {
      this.tocIndicator.style.opacity = '0';
      return;
    }

    const top = button.offsetTop + 2;
    const height = Math.max(12, button.offsetHeight - 4);
    this.tocIndicator.style.opacity = '1';

    if (prefersReducedMotion()) {
      gsap.set(this.tocIndicator, { y: top, height });
      return;
    }

    const vars = tocIndicatorVars();
    gsap.to(this.tocIndicator, {
      y: top,
      height,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  private navigate(id: string): void {
    const target = this.headings.find((heading) => heading.id === id)?.el;
    this.setActive(id);

    if (target && typeof window !== 'undefined') {
      const top =
        target.getBoundingClientRect().top +
        window.scrollY -
        ARTICLE_LAYOUT_MOTION.scrollOffset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }

    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-toc-navigate', {
        detail: { id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onTocClick = (event: MouseEvent): void => {
    const path = event
      .composedPath()
      .filter((node): node is Node => node instanceof Node);
    const button = path.find(
      (node): node is HTMLButtonElement =>
        node instanceof HTMLButtonElement && node.classList.contains('toc-item'),
    );
    if (!button) return;
    const id = button.dataset.id;
    if (id) this.navigate(id);
  };

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.onScroll);
      window.removeEventListener('resize', this.onResize);
      if (this.frame) window.cancelAnimationFrame(this.frame);
    }
    this.listening = false;
    this.frame = 0;
    gsap.killTweensOf(this.tocIndicator);
  }
}

if (!customElements.get('fx-article-layout')) {
  customElements.define('fx-article-layout', FxArticleLayout);
}
