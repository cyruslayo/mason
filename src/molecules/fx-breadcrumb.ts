import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import '../atoms/fx-icon';
import '../atoms/fx-link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

type Separator = 'chevron' | 'slash';

const parseItems = (raw: string | null): BreadcrumbItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): BreadcrumbItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<BreadcrumbItem>;
      if (typeof candidate.label !== 'string') return [];
      return [
        {
          label: candidate.label,
          href: typeof candidate.href === 'string' ? candidate.href : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: inline-block;
    max-width: 100%;
  }

  :host([hidden]) {
    display: none;
  }

  .nav {
    max-width: 100%;
  }

  .list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
    max-width: 100%;
  }

  .crumb {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.3;
  }

  .sep {
    display: inline-flex;
    align-items: center;
    flex: none;
    color: var(--fx-ink-muted);
    opacity: 0.55;
    user-select: none;
  }

  .sep.slash {
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
  }

  .current {
    color: var(--fx-ink);
    font-weight: var(--fx-weight-semibold, 600);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .plain {
    color: var(--fx-ink-muted);
    white-space: nowrap;
  }

  .ellipsis-btn {
    display: inline-grid;
    place-items: center;
    min-width: 24px;
    height: 22px;
    padding: 0 6px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 140ms ease,
      color 140ms ease;
  }

  .ellipsis-btn:hover {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .ellipsis-btn:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }
`;

const content = `
  <nav class="nav" part="nav" aria-label="Breadcrumb">
    <ol class="list" part="list"></ol>
  </nav>
`;

export class FxBreadcrumb extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['items', 'separator', 'max-items'];
  }

  private nav!: HTMLElement;
  private list!: HTMLOListElement;
  private items: BreadcrumbItem[] = [];
  private separator: Separator = 'chevron';
  private maxItems = 0;
  private expanded = false;
  private lastRaw: string | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.nav = this.query<HTMLElement>('.nav');
    this.list = this.query<HTMLOListElement>('.list');
    this.nav.addEventListener('click', this.onClick);
  }

  protected sync(): void {
    if (!this.list) return;

    const raw = this.getAttribute('items');
    if (raw !== this.lastRaw) {
      this.lastRaw = raw;
      this.items = parseItems(raw);
      this.expanded = false;
    }

    this.separator = this.getAttribute('separator') === 'slash' ? 'slash' : 'chevron';

    const max = Number.parseInt(this.getAttribute('max-items') ?? '', 10);
    this.maxItems = Number.isFinite(max) ? max : 0;

    this.render(false);
  }

  private render(restoreFocus: boolean): void {
    this.list.replaceChildren();

    const n = this.items.length;
    if (n === 0) return;

    const collapse = this.maxItems >= 2 && n > this.maxItems;
    let first = true;

    const pushCrumb = (index: number): void => {
      const li = document.createElement('li');
      li.className = 'crumb';
      li.dataset.index = String(index);
      if (!first) li.append(this.makeSeparator());
      first = false;
      li.append(this.makeContent(index));
      this.list.append(li);
    };

    const pushEllipsis = (): void => {
      const li = document.createElement('li');
      li.className = 'crumb';
      if (!first) li.append(this.makeSeparator());
      first = false;
      li.append(this.makeEllipsis());
      this.list.append(li);
    };

    if (!collapse) {
      for (let i = 0; i < n; i += 1) pushCrumb(i);
    } else {
      pushCrumb(0);
      pushEllipsis();
      const tailCount = this.maxItems - 1;
      const start = this.expanded ? 1 : Math.max(1, n - tailCount);
      for (let i = start; i < n; i += 1) pushCrumb(i);
    }

    if (restoreFocus) {
      this.list
        .querySelector<HTMLButtonElement>('.ellipsis-btn')
        ?.focus({ preventScroll: true });
    }
  }

  private makeSeparator(): HTMLSpanElement {
    const span = document.createElement('span');
    span.className = 'sep';
    span.setAttribute('aria-hidden', 'true');

    if (this.separator === 'slash') {
      span.classList.add('slash');
      span.textContent = '/';
    } else {
      const icon = document.createElement('fx-icon');
      icon.setAttribute('name', 'chevron-right');
      icon.setAttribute('size', 'xs');
      span.append(icon);
    }

    return span;
  }

  private makeContent(index: number): HTMLElement {
    const item = this.items[index];
    const last = index === this.items.length - 1;

    if (last) {
      const span = document.createElement('span');
      span.className = 'current';
      span.setAttribute('aria-current', 'page');
      span.textContent = item.label;
      return span;
    }

    if (item.href) {
      const link = document.createElement('fx-link');
      link.setAttribute('href', item.href);
      link.textContent = item.label;
      return link;
    }

    const span = document.createElement('span');
    span.className = 'plain';
    span.textContent = item.label;
    return span;
  }

  private makeEllipsis(): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ellipsis-btn';
    button.textContent = '…';
    button.setAttribute(
      'aria-label',
      this.expanded ? 'Show fewer breadcrumbs' : 'Show all breadcrumbs',
    );
    button.setAttribute('aria-expanded', String(this.expanded));
    return button;
  }

  private onClick = (event: MouseEvent): void => {
    const path = event.composedPath();

    const ellipsis = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.classList.contains('ellipsis-btn'),
    );

    if (ellipsis) {
      event.preventDefault();
      this.expanded = !this.expanded;
      playTick();
      this.render(true);
      return;
    }

    const crumb = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        node.classList.contains('crumb') &&
        node.dataset.index !== undefined,
    );
    if (!crumb) return;

    const index = Number(crumb.dataset.index);
    const item = this.items[index];
    if (!item) return;

    if (item.href) event.preventDefault();
    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-navigate', {
        detail: { index, label: item.label, href: item.href },
        bubbles: true,
        composed: true,
      }),
    );
  };
}

if (!customElements.get('fx-breadcrumb')) {
  customElements.define('fx-breadcrumb', FxBreadcrumb);
}
