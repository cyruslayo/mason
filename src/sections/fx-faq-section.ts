import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { faqFilterVars } from '../tokens/motion-5b';
import { prefersReducedMotion } from '../tokens/motion';
import '../molecules/fx-accordion';
import '../molecules/fx-accordion-item';
import '../molecules/fx-search-input';
import '../molecules/fx-empty-state';
import { parseItems } from './batch-5b-utils';

type Layout = 'stacked' | 'split';

const LAYOUTS: readonly Layout[] = ['stacked', 'split'];

interface FaqItem {
  id?: string;
  question?: string;
  answer?: string;
  category?: string;
}

interface FaqRow {
  item: FaqItem;
  element: HTMLElement;
  haystack: string;
}

const styles = `
  [hidden] {
    display: none !important;
  }

  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .section {
    display: flex;
    flex-direction: column;
    gap: 26px;
    width: 100%;
  }

  .header {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 62ch;
  }

  .header[hidden] { display: none; }

  .eyebrow {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fx-accent);
  }

  .eyebrow:empty { display: none; }

  .title {
    margin: 0;
    font-size: clamp(1.5rem, 3.4vw, 2.25rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.022em;
    line-height: 1.15;
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .description {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.6;
    color: var(--fx-ink-muted);
  }

  .description:empty { display: none; }

  .body {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    min-width: 0;
  }

  /* Split — sticky header on the left, accordion on the right. */
  :host([layout="split"]) .section {
    display: grid;
    grid-template-columns: minmax(240px, 0.9fr) minmax(0, 1.6fr);
    gap: 40px;
    align-items: start;
  }

  :host([layout="split"]) .header {
    position: sticky;
    top: 24px;
    gap: 14px;
  }

  .search {
    width: 100%;
  }

  .search[hidden] { display: none !important; }

  .list {
    display: flex;
    flex-direction: column;
    width: 100%;
    border: 1px solid var(--fx-border);
    border-radius: var(--fx-radius-lg, 14px);
    background: var(--fx-surface-elevated);
    overflow: hidden;
  }

  .list[hidden] { display: none !important; }

  .empty {
    width: 100%;
  }

  .empty[hidden] { display: none !important; }

  @media (max-width: 780px) {
    :host([layout="split"]) .section {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }

    :host([layout="split"]) .header {
      position: static;
    }
  }
`;

const content = `
  <section class="section" part="section">
    <header class="header" part="header" hidden>
      <p class="eyebrow" part="eyebrow"></p>
      <h2 class="title" part="title"></h2>
      <p class="description" part="description"></p>
    </header>
    <div class="body" part="body">
      <fx-search-input class="search" part="search" placeholder="Search questions…" clearable hidden></fx-search-input>
      <fx-accordion class="list" part="list"></fx-accordion>
      <fx-empty-state class="empty" part="empty" compact icon="search" title="No matching questions" description="Try a different search term." hidden></fx-empty-state>
    </div>
  </section>
`;

export class FxFaqSection extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['eyebrow', 'title', 'description', 'layout', 'searchable', 'multiple', 'items'];
  }

  private headerEl!: HTMLElement;
  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private descEl!: HTMLParagraphElement;
  private searchEl!: HTMLElement;
  private listEl!: HTMLElement;
  private emptyEl!: HTMLElement;

  private rows: FaqRow[] = [];
  private renderedKey = '';
  private filter = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.headerEl = this.query<HTMLElement>('.header');
    this.eyebrowEl = this.query<HTMLParagraphElement>('.eyebrow');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.descEl = this.query<HTMLParagraphElement>('.description');
    this.searchEl = this.query<HTMLElement>('.search');
    this.listEl = this.query<HTMLElement>('.list');
    this.emptyEl = this.query<HTMLElement>('.empty');

    this.searchEl.addEventListener('fx-input', this.onSearch as EventListener);
    this.searchEl.addEventListener('fx-clear', this.onSearch as EventListener);
  }

  private safeLayout(): Layout {
    const raw = this.getAttribute('layout');
    return LAYOUTS.includes(raw as Layout) ? (raw as Layout) : 'stacked';
  }

  protected sync(): void {
    if (!this.listEl) return;

    setAttr(this, 'layout', this.safeLayout());

    const eyebrow = this.getAttribute('eyebrow') ?? '';
    const title = this.getAttribute('title') ?? 'Frequently asked questions';
    const description = this.getAttribute('description') ?? '';
    this.eyebrowEl.textContent = eyebrow;
    this.titleEl.textContent = title;
    this.descEl.textContent = description;
    this.headerEl.hidden = !eyebrow && !title && !description;

    const searchable = this.flag('searchable');
    this.searchEl.hidden = !searchable;

    const multiple = this.flag('multiple');
    if (multiple) this.listEl.setAttribute('multiple', '');
    else this.listEl.removeAttribute('multiple');

    const raw = this.getAttribute('items') ?? '';
    if (raw !== this.renderedKey) {
      this.renderedKey = raw;
      this.renderItems(parseItems<FaqItem>(raw));
    }

    this.applyFilter();
  }

  private renderItems(items: FaqItem[]): void {
    gsap.killTweensOf(this.rows.map((row) => row.element));
    this.listEl.replaceChildren();
    this.rows = [];

    for (const item of items) {
      const element = document.createElement('fx-accordion-item');
      element.setAttribute('heading', item.question ?? '');

      const answer = document.createElement('p');
      answer.style.margin = '0';
      answer.textContent = item.answer ?? '';
      element.append(answer);

      const haystack = `${item.question ?? ''} ${item.answer ?? ''} ${item.category ?? ''}`.toLowerCase();
      this.listEl.append(element);
      this.rows.push({ item, element, haystack });
    }
  }

  private onSearch = (event: Event): void => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    this.filter = (detail?.value ?? '').trim().toLowerCase();
    this.applyFilter();
  };

  private applyFilter(): void {
    if (this.rows.length === 0) {
      this.listEl.hidden = true;
      this.emptyEl.hidden = true;
      return;
    }

    let visible = 0;
    for (const row of this.rows) {
      const match = this.filter.length === 0 || row.haystack.includes(this.filter);
      if (match) visible += 1;
      this.setRowVisible(row.element, match);
    }

    const none = visible === 0;
    this.listEl.hidden = none;
    this.emptyEl.hidden = !none;
  }

  private setRowVisible(element: HTMLElement, visible: boolean): void {
    if (visible) {
      if (element.hidden) {
        element.hidden = false;
        if (!prefersReducedMotion()) {
          const vars = faqFilterVars();
          gsap.fromTo(
            element,
            { opacity: 0, y: 4 },
            { opacity: 1, y: 0, duration: vars.duration, ease: vars.ease },
          );
        }
      }
    } else {
      element.hidden = true;
    }
  }
}

if (!customElements.get('fx-faq-section')) {
  customElements.define('fx-faq-section', FxFaqSection);
}
