import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-badge';
import '../atoms/fx-copy-button';

export type DescriptionBadgeVariant =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger';

export type DescriptionListLayout = 'stacked' | 'horizontal';

export interface DescriptionListItem {
  term: string;
  value: string;
  mono?: boolean;
  copyable?: boolean;
  badge?: string;
  badgeVariant?: DescriptionBadgeVariant;
  href?: string;
  span?: number;
}

const BADGE_VARIANTS: readonly DescriptionBadgeVariant[] = [
  'neutral',
  'accent',
  'success',
  'warning',
  'danger',
];

const LAYOUTS: readonly DescriptionListLayout[] = ['stacked', 'horizontal'];

const isSafeHref = (href: string): boolean => {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed, 'https://example.invalid');
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    );
  } catch {
    return false;
  }
};

const normalizeItems = (raw: unknown): DescriptionListItem[] => {
  if (!Array.isArray(raw)) return [];
  const result: DescriptionListItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<DescriptionListItem>;
    if (typeof item.term !== 'string') continue;
    const value =
      typeof item.value === 'string'
        ? item.value
        : typeof item.value === 'number' || typeof item.value === 'boolean'
          ? String(item.value)
          : '';
    result.push({
      term: item.term,
      value,
      mono: item.mono === true,
      copyable: item.copyable === true,
      badge: typeof item.badge === 'string' && item.badge.length > 0 ? item.badge : undefined,
      badgeVariant: BADGE_VARIANTS.includes(item.badgeVariant as DescriptionBadgeVariant)
        ? item.badgeVariant
        : undefined,
      href: typeof item.href === 'string' && isSafeHref(item.href) ? item.href.trim() : undefined,
      span:
        typeof item.span === 'number' && Number.isFinite(item.span) && item.span >= 1
          ? Math.min(3, Math.floor(item.span))
          : undefined,
    });
  }
  return result;
};

const parseItemsAttr = (raw: string | null): DescriptionListItem[] => {
  if (!raw) return [];
  try {
    return normalizeItems(JSON.parse(raw));
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_cols: 2;

    display: block;
    width: 100%;
    min-width: 0;
    container-type: inline-size;
    color: var(--fx-ink);
  }

  :host([hidden]) { display: none !important; }
  [hidden] { display: none !important; }

  .frame {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
    min-width: 0;
  }

  :host([bordered]) .frame {
    padding: 18px 20px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface);
  }

  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--fx-border);
    min-width: 0;
  }

  .header-text {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .heading {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    line-height: var(--fx-leading-tight, 1.25);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .description {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: var(--fx-leading-normal, 1.5);
    color: var(--fx-ink-muted);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
  }

  .list {
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(var(--_cols, 2), minmax(0, 1fr));
    gap: 0 24px;
    width: 100%;
    min-width: 0;
  }

  .entry {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px 0;
    min-width: 0;
    border-bottom: 1px solid var(--fx-border);
  }

  :host([dividers="false"]) .entry {
    border-bottom: 0;
  }

  :host([layout="horizontal"]) .entry {
    display: grid;
    grid-template-columns: minmax(110px, 34%) minmax(0, 1fr);
    gap: 6px 16px;
    align-items: center;
  }

  .term {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.4;
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    color: var(--fx-ink-muted);
  }

  :host([layout="horizontal"]) .term {
    font-size: var(--fx-text-sm, 0.8125rem);
    letter-spacing: normal;
  }

  .detail {
    margin: 0;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    min-width: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.45;
    color: var(--fx-ink);
  }

  .value-text,
  .value-link {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .detail[data-mono="true"] .value-text,
  .detail[data-mono="true"] .value-link {
    font-family: var(--fx-font-mono);
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum" 1;
    font-size: 0.8125rem;
  }

  .value-link {
    color: var(--fx-accent-text);
    text-decoration: none;
    border-radius: 4px;
  }

  .value-link:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .value-link:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .copy-btn::part(button) {
    height: 32px;
    min-width: 32px;
    padding: 0 8px;
    gap: 0;
  }

  .empty {
    padding: 20px 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-ink-muted);
    text-align: center;
  }

  @container (max-width: 520px) {
    .list {
      grid-template-columns: minmax(0, 1fr);
    }

    .entry {
      grid-column: auto !important;
    }

    :host([layout="horizontal"]) .entry {
      grid-template-columns: minmax(0, 1fr);
      gap: 4px;
    }
  }

  @media (max-width: 640px), (pointer: coarse) {
    .copy-btn::part(button) {
      min-height: 44px;
      min-width: 44px;
      padding: 0 12px;
    }
  }
`;

const content = `
  <section class="frame" part="frame">
    <header class="header" part="header" hidden>
      <div class="header-text" part="header-text">
        <h3 class="heading" part="heading" hidden></h3>
        <p class="description" part="description" hidden></p>
      </div>
      <div class="header-actions" part="actions">
        <slot name="actions"></slot>
      </div>
    </header>
    <dl class="list" part="list"></dl>
    <div class="empty" part="empty" hidden>
      <slot name="empty">No details available</slot>
    </div>
  </section>
`;

export class FxDescriptionList extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['heading', 'description', 'items', 'columns', 'layout', 'dividers', 'bordered'];
  }

  private headerEl!: HTMLElement;
  private headingEl!: HTMLHeadingElement;
  private descriptionEl!: HTMLParagraphElement;
  private actionsSlot!: HTMLSlotElement;
  private listEl!: HTMLDListElement;
  private emptyEl!: HTMLDivElement;

  private _items: DescriptionListItem[] = [];
  private itemsFromProp = false;
  private renderedSig = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.headerEl = this.query<HTMLElement>('.header');
    this.headingEl = this.query<HTMLHeadingElement>('.heading');
    this.descriptionEl = this.query<HTMLParagraphElement>('.description');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');
    this.listEl = this.query<HTMLDListElement>('.list');
    this.emptyEl = this.query<HTMLDivElement>('.empty');

    this.actionsSlot.addEventListener('slotchange', this.syncHeaderVisibility);

    // Reconcile pre-connect property assignments.
    if (Object.prototype.hasOwnProperty.call(this, 'items')) {
      const pre = (this as unknown as { items?: unknown }).items;
      delete (this as unknown as { items?: unknown }).items;
      this._items = normalizeItems(pre);
      this.itemsFromProp = true;
    } else if (this.hasAttribute('items')) {
      this._items = parseItemsAttr(this.getAttribute('items'));
    }
  }

  override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (name === 'items' && oldValue !== newValue) {
      this.itemsFromProp = false;
      this._items = parseItemsAttr(newValue);
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  public get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  public set heading(val: string) {
    if (val) setAttr(this, 'heading', val);
    else this.removeAttribute('heading');
  }

  public get description(): string {
    return this.getAttribute('description') ?? '';
  }

  public set description(val: string) {
    if (val) setAttr(this, 'description', val);
    else this.removeAttribute('description');
  }

  public get items(): DescriptionListItem[] {
    return this._items;
  }

  public set items(val: DescriptionListItem[]) {
    this._items = normalizeItems(val);
    this.itemsFromProp = true;
    if (this.listEl) this.sync();
  }

  public get columns(): 1 | 2 | 3 {
    const raw = Number(this.getAttribute('columns'));
    if (raw === 1 || raw === 2 || raw === 3) return raw;
    return 2;
  }

  public set columns(val: 1 | 2 | 3) {
    const clamped = val === 1 || val === 3 ? val : 2;
    setAttr(this, 'columns', String(clamped));
  }

  public get layout(): DescriptionListLayout {
    const raw = this.getAttribute('layout');
    return LAYOUTS.includes(raw as DescriptionListLayout)
      ? (raw as DescriptionListLayout)
      : 'stacked';
  }

  public set layout(val: DescriptionListLayout) {
    const safe = LAYOUTS.includes(val) ? val : 'stacked';
    setAttr(this, 'layout', safe);
  }

  public get dividers(): boolean {
    return this.getAttribute('dividers') !== 'false';
  }

  public set dividers(val: boolean) {
    setAttr(this, 'dividers', val ? 'true' : 'false');
  }

  public get bordered(): boolean {
    return this.flag('bordered');
  }

  public set bordered(val: boolean) {
    this.toggleAttribute('bordered', Boolean(val));
  }

  private syncHeaderVisibility = (): void => {
    if (!this.headerEl) return;
    const heading = this.heading;
    const description = this.description;
    const hasSlottedActions = this.actionsSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim().length > 0);

    this.headingEl.textContent = heading;
    this.headingEl.hidden = heading.length === 0;
    this.descriptionEl.textContent = description;
    this.descriptionEl.hidden = description.length === 0;
    this.headerEl.hidden =
      heading.length === 0 && description.length === 0 && !hasSlottedActions;
  };

  protected sync(): void {
    if (!this.listEl) return;

    if (!this.itemsFromProp && this.hasAttribute('items')) {
      this._items = parseItemsAttr(this.getAttribute('items'));
    }

    const cols = this.columns;
    this.style.setProperty('--_cols', String(cols));
    setAttr(this, 'layout', this.layout);
    if (!this.hasAttribute('dividers')) {
      setAttr(this, 'dividers', 'true');
    }

    this.syncHeaderVisibility();

    const sig = JSON.stringify([this._items, cols]);
    if (sig !== this.renderedSig) {
      this.renderedSig = sig;
      this.renderEntries(cols);
    }

    const isEmpty = this._items.length === 0;
    this.listEl.hidden = isEmpty;
    this.emptyEl.hidden = !isEmpty;
  }

  private renderEntries(cols: number): void {
    const fragment = document.createDocumentFragment();

    for (const item of this._items) {
      const entry = document.createElement('div');
      entry.className = 'entry';
      entry.setAttribute('part', 'entry');

      if (item.span && item.span > 1) {
        const spanCount = Math.min(cols, item.span);
        if (spanCount > 1) {
          entry.style.gridColumn = `span ${spanCount}`;
        }
      }

      const dt = document.createElement('dt');
      dt.className = 'term';
      dt.setAttribute('part', 'term');
      dt.textContent = item.term;

      const dd = document.createElement('dd');
      dd.className = 'detail';
      dd.setAttribute('part', 'detail');
      if (item.mono) dd.dataset.mono = 'true';

      if (item.href) {
        const link = document.createElement('a');
        link.className = 'value-link';
        link.setAttribute('part', 'value');
        link.href = item.href;
        if (item.href.startsWith('http://') || item.href.startsWith('https://')) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        link.textContent = item.value;
        dd.append(link);
      } else {
        const span = document.createElement('span');
        span.className = 'value-text';
        span.setAttribute('part', 'value');
        span.textContent = item.value;
        dd.append(span);
      }

      if (item.badge) {
        const badge = document.createElement('fx-badge');
        badge.setAttribute('size', 'sm');
        if (item.badgeVariant && item.badgeVariant !== 'neutral') {
          badge.setAttribute('variant', item.badgeVariant);
        }
        badge.textContent = item.badge;
        dd.append(badge);
      }

      if (item.copyable) {
        const copyBtn = document.createElement('fx-copy-button');
        copyBtn.className = 'copy-btn';
        copyBtn.setAttribute('value', item.value);
        copyBtn.setAttribute('aria-label', `Copy ${item.term}`);
        dd.append(copyBtn);
      }

      entry.append(dt, dd);
      fragment.append(entry);
    }

    this.listEl.replaceChildren(fragment);
  }
}

if (!customElements.get('fx-description-list')) {
  customElements.define('fx-description-list', FxDescriptionList);
}
