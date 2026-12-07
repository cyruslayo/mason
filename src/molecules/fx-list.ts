import { FxElement } from '../atoms/base';

type ListVariant = 'inset' | 'plain' | 'bordered';

const VARIANTS: readonly ListVariant[] = ['inset', 'plain', 'bordered'];

const styles = `
  :host {
    display: block;
    width: 100%;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .section {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .header {
    padding: 0 14px;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-wide, 0.04em);
    text-transform: uppercase;
    color: var(--fx-ink-muted);
    line-height: 1.4;
  }

  .list {
    display: flex;
    flex-direction: column;
    width: 100%;
    background: var(--fx-surface-elevated);
    border: 1px solid var(--fx-border);
    border-radius: var(--fx-radius-lg, 14px);
    overflow: hidden;
  }

  :host([variant="bordered"]) .list {
    background: var(--fx-surface);
    border: 1px solid var(--fx-border-strong);
    border-radius: var(--fx-radius-md, 10px);
  }

  :host([variant="plain"]) .list {
    background: transparent;
    border: 0;
    border-radius: 0;
  }

  ::slotted(fx-list-item:not(:last-child)) {
    border-bottom: 1px solid var(--fx-border);
  }

  .footer {
    padding: 0 14px;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    line-height: 1.45;
  }
`;

const content = `
  <section class="section" part="section">
    <div class="header" part="header" hidden></div>
    <div class="list" part="list" role="list"><slot></slot></div>
    <div class="footer" part="footer" hidden></div>
  </section>
`;

export class FxList extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['variant', 'header', 'footer', 'interactive'];
  }

  private headerEl!: HTMLDivElement;
  private listEl!: HTMLDivElement;
  private footerEl!: HTMLDivElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.headerEl = this.query<HTMLDivElement>('.header');
    this.listEl = this.query<HTMLDivElement>('.list');
    this.footerEl = this.query<HTMLDivElement>('.footer');

    this.listEl.addEventListener('keydown', this.onKeyDown);
  }

  private safeVariant(): ListVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as ListVariant) ? (raw as ListVariant) : 'inset';
  }

  protected sync(): void {
    if (!this.listEl) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) {
      this.setAttribute('variant', variant);
    }

    const header = this.getAttribute('header') ?? '';
    this.headerEl.textContent = header;
    this.headerEl.hidden = header.length === 0;

    const footer = this.getAttribute('footer') ?? '';
    this.footerEl.textContent = footer;
    this.footerEl.hidden = footer.length === 0;
  }

  private enabledItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('fx-list-item')).filter(
      (item) => !item.hasAttribute('disabled'),
    );
  }

  private currentIndex(items: HTMLElement[]): number {
    const active = document.activeElement;
    return items.findIndex(
      (item) => item === active || (active instanceof Node && item.contains(active)),
    );
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!this.flag('interactive')) return;
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;

    const items = this.enabledItems();
    if (items.length === 0) return;

    event.preventDefault();
    const current = this.currentIndex(items);

    let nextIndex = 0;
    if (event.key === 'ArrowDown') {
      nextIndex = current < 0 ? 0 : (current + 1) % items.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = current <= 0 ? items.length - 1 : current - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else {
      nextIndex = items.length - 1;
    }

    items[nextIndex]?.focus({ preventScroll: true });
  };
}

if (!customElements.get('fx-list')) {
  customElements.define('fx-list', FxList);
}
