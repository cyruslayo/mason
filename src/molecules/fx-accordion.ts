import { FxElement } from '../atoms/base';
import './fx-accordion-item';
import type { FxAccordionItem } from './fx-accordion-item';

type AccordionVariant = 'default' | 'bordered' | 'flush';

const VARIANTS: readonly AccordionVariant[] = ['default', 'bordered', 'flush'];

const styles = `
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .list {
    display: flex;
    flex-direction: column;
    width: 100%;
  }

  :host([variant="bordered"]) .list {
    border: 1px solid var(--fx-border);
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
    overflow: hidden;
  }

  ::slotted(fx-accordion-item) {
    --_acc-pad-x: 12px;
  }

  :host([variant="bordered"]) ::slotted(fx-accordion-item) {
    --_acc-pad-x: 16px;
  }

  :host([variant="flush"]) ::slotted(fx-accordion-item) {
    --_acc-pad-x: 0px;
  }

  :host([variant="default"]) ::slotted(fx-accordion-item:not(:last-child)),
  :host([variant="bordered"]) ::slotted(fx-accordion-item:not(:last-child)) {
    border-bottom: 1px solid var(--fx-border);
  }

  :host([variant="flush"]) ::slotted(fx-accordion-item) {
    border-bottom: 0;
  }
`;

const content = `
  <div class="list" part="list" role="presentation"><slot></slot></div>
`;

export class FxAccordion extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['multiple', 'variant'];
  }

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.addEventListener('keydown', this.onKeyDown);
    this.addEventListener('fx-toggle', this.onToggle as EventListener);
  }

  protected sync(): void {
    const variant = this.getAttribute('variant');
    if (!VARIANTS.includes(variant as AccordionVariant)) {
      this.setAttribute('variant', 'default');
    }
  }

  private items(): FxAccordionItem[] {
    return Array.from(this.querySelectorAll<FxAccordionItem>(':scope > fx-accordion-item'));
  }

  private headerOf(item: FxAccordionItem): HTMLButtonElement | null {
    return item.shadowRoot?.querySelector<HTMLButtonElement>('.header') ?? null;
  }

  private step(items: FxAccordionItem[], from: number, delta: number): number {
    const count = items.length;
    if (count === 0) return from;
    let next = from;
    for (let i = 0; i < count; i += 1) {
      next = (next + delta + count) % count;
      if (!items[next].hasAttribute('disabled')) return next;
    }
    return from;
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;

    const items = this.items();
    if (items.length === 0) return;

    const path = event.composedPath();
    const current = items.findIndex((item) => {
      const header = this.headerOf(item);
      return header !== null && path.includes(header);
    });
    if (current < 0) return;

    event.preventDefault();

    let target = current;
    if (event.key === 'ArrowDown') target = this.step(items, current, 1);
    else if (event.key === 'ArrowUp') target = this.step(items, current, -1);
    else if (event.key === 'Home') target = this.step(items, -1, 1);
    else target = this.step(items, 0, -1);

    this.headerOf(items[target])?.focus();
  };

  private onToggle = (event: CustomEvent<{ open: boolean }>): void => {
    if (!event.detail?.open || this.flag('multiple')) return;

    const source = event.target as HTMLElement;
    const items = this.items();
    if (!items.includes(source as FxAccordionItem)) return;

    for (const item of items) {
      if (item !== source && item.open) item.open = false;
    }
  };
}

if (!customElements.get('fx-accordion')) {
  customElements.define('fx-accordion', FxAccordion);
}
