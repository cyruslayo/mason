import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-surface';
import '../atoms/fx-avatar';
import '../molecules/fx-rating';
import { parseItems, toNumber } from './batch-5b-utils';

type Layout = 'grid' | 'masonry' | 'featured';
type Columns = '2' | '3';

const LAYOUTS: readonly Layout[] = ['grid', 'masonry', 'featured'];
const COLUMNS: readonly Columns[] = ['2', '3'];

interface TestimonialItem {
  quote?: string;
  author?: string;
  role?: string;
  company?: string;
  avatar?: string;
  rating?: number;
  featured?: boolean;
}

const styles = `
  [hidden] {
    display: none !important;
  }

  :host {
    --_cols: 3;

    display: block;
    width: 100%;
    min-width: 0;
    container-type: inline-size;
  }

  :host([hidden]) { display: none; }

  .section {
    display: flex;
    flex-direction: column;
    gap: 30px;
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
    color: var(--fx-accent-text, var(--fx-accent));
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

  .grid {
    display: grid;
    grid-template-columns: repeat(var(--_cols), minmax(0, 1fr));
    gap: 16px;
    width: 100%;
    align-items: start;
  }

  :host([layout="masonry"]) .grid {
    display: block;
    columns: var(--_cols);
    column-gap: 16px;
  }

  :host([layout="masonry"]) .tile {
    break-inside: avoid;
    margin-bottom: 16px;
    page-break-inside: avoid;
  }

  .tile {
    min-width: 0;
    align-self: start;
  }

  .tile--featured {
    grid-column: 1 / -1;
  }

  fx-surface { height: 100%; }

  .quote {
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
  }

  .tile--featured .quote {
    gap: 20px;
  }

  .stars {
    display: inline-flex;
  }

  .stars[hidden] { display: none; }

  blockquote {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.62;
    letter-spacing: -0.006em;
    color: var(--fx-ink);
  }

  .tile--featured blockquote {
    font-size: clamp(1.05rem, 2vw, 1.3rem);
    line-height: 1.55;
    font-weight: var(--fx-weight-medium, 500);
  }

  .attribution {
    display: flex;
    align-items: center;
    gap: 11px;
    margin-top: auto;
    padding-top: 14px;
    border-top: 1px solid var(--fx-border);
  }

  .who {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .author {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .role {
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.4;
    color: var(--fx-ink-muted);
  }

  @container (max-width: 760px) {
    .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container (max-width: 480px) {
    .grid { grid-template-columns: minmax(0, 1fr); }
    .tile--featured { grid-column: auto; }
  }
`;

const content = `
  <section class="section" part="section">
    <header class="header" part="header" hidden>
      <p class="eyebrow" part="eyebrow"></p>
      <h2 class="title" part="title"></h2>
      <p class="description" part="description"></p>
    </header>
    <div class="grid" part="grid"></div>
  </section>
`;

export class FxTestimonialGrid extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['eyebrow', 'title', 'description', 'layout', 'columns', 'items'];
  }

  private headerEl!: HTMLElement;
  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private descEl!: HTMLParagraphElement;
  private gridEl!: HTMLDivElement;
  private renderedKey = '';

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
    this.gridEl = this.query<HTMLDivElement>('.grid');
  }

  private safeLayout(): Layout {
    const raw = this.getAttribute('layout');
    return LAYOUTS.includes(raw as Layout) ? (raw as Layout) : 'grid';
  }

  private safeColumns(): Columns {
    const raw = this.getAttribute('columns');
    return COLUMNS.includes(raw as Columns) ? (raw as Columns) : '3';
  }

  protected sync(): void {
    if (!this.gridEl) return;

    setAttr(this, 'layout', this.safeLayout());
    setAttr(this, 'columns', this.safeColumns());

    const columns = this.safeColumns();
    this.style.setProperty('--_cols', columns);

    const eyebrow = this.getAttribute('eyebrow') ?? '';
    const title = this.getAttribute('title') ?? '';
    const description = this.getAttribute('description') ?? '';
    this.eyebrowEl.textContent = eyebrow;
    this.titleEl.textContent = title;
    this.descEl.textContent = description;
    this.headerEl.hidden = !eyebrow && !title && !description;

    const raw = this.getAttribute('items') ?? '';
    const key = `${this.safeLayout()}|${raw}`;
    if (key === this.renderedKey) return;
    this.renderedKey = key;
    this.renderItems(parseItems<TestimonialItem>(raw));
  }

  private renderItems(items: TestimonialItem[]): void {
    this.gridEl.replaceChildren();

    for (const item of items) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.part.add('tile');
      if (item.featured && this.safeLayout() === 'featured') {
        tile.classList.add('tile--featured');
      }

      const surface = document.createElement('fx-surface');
      surface.setAttribute('elevation', '1');
      surface.setAttribute('padding', 'lg');
      surface.setAttribute('radius', 'lg');

      const quote = document.createElement('div');
      quote.className = 'quote';

      const rating = toNumber(item.rating, 0);
      const stars = document.createElement('fx-rating');
      stars.className = 'stars';
      stars.setAttribute('readonly', '');
      stars.setAttribute('size', 'sm');
      stars.setAttribute('value', String(rating));
      stars.setAttribute('label', 'Rated ' + rating + ' out of 5');
      stars.hidden = rating <= 0;

      const text = document.createElement('blockquote');
      text.textContent = item.quote ?? '';

      const attribution = document.createElement('div');
      attribution.className = 'attribution';

      const avatar = document.createElement('fx-avatar');
      avatar.setAttribute('size', 'sm');
      avatar.setAttribute('name', item.author ?? '');
      if (item.avatar) avatar.setAttribute('src', item.avatar);

      const who = document.createElement('div');
      who.className = 'who';

      const author = document.createElement('span');
      author.className = 'author';
      author.textContent = item.author ?? '';

      const role = document.createElement('span');
      role.className = 'role';
      role.textContent = [item.role, item.company].filter(Boolean).join(' · ');

      who.append(author, role);
      attribution.append(avatar, who);

      quote.append(stars, text, attribution);
      surface.append(quote);
      tile.append(surface);
      this.gridEl.append(tile);
    }
  }
}

if (!customElements.get('fx-testimonial-grid')) {
  customElements.define('fx-testimonial-grid', FxTestimonialGrid);
}
