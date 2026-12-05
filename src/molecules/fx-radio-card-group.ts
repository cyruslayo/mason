import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../molecules/fx-radio-card';
import type { FxRadioCard } from '../molecules/fx-radio-card';

type Columns = '1' | '2' | '3';

const COLUMNS: readonly Columns[] = ['1', '2', '3'];

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) {
    display: none;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted, #8a8f98);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .label:empty {
    display: none;
  }

  .group {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
    width: 100%;
  }

  :host([columns="2"]) .group {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  :host([columns="3"]) .group {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 480px) {
    :host([columns="2"]) .group,
    :host([columns="3"]) .group {
      grid-template-columns: 1fr;
    }
  }

  :host([disabled]) {
    opacity: 0.55;
  }
`;

const content = `
  <div class="field" part="field">
    <span class="label" part="label"></span>
    <div class="group" part="group" role="radiogroup"><slot></slot></div>
  </div>
`;

export class FxRadioCardGroup extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['name', 'value', 'columns', 'label', 'disabled'];
  }

  private labelEl!: HTMLSpanElement;
  private group!: HTMLDivElement;
  private cards: FxRadioCard[] = [];
  private lastRoving = -1;
  private didInit = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.group = this.query<HTMLDivElement>('.group');

    this.addEventListener('fx-radio-card-request', this.onRequest);
    this.group.addEventListener('keydown', this.onKeyDown);
    this.root.querySelector('slot')?.addEventListener('slotchange', this.onSlotChange);
  }

  public get value(): string {
    const attribute = this.getAttribute('value');
    if (attribute) return attribute;
    return this.cards.find((card) => card.hasAttribute('checked'))?.value ?? '';
  }

  public set value(next: string) {
    setAttr(this, 'value', next);
  }

  private safeColumns(): Columns {
    const raw = this.getAttribute('columns');
    return COLUMNS.includes(raw as Columns) ? (raw as Columns) : '1';
  }

  protected sync(): void {
    if (!this.group) return;

    if (!this.hasAttribute('columns')) this.setAttribute('columns', this.safeColumns());

    const label = this.getAttribute('label') ?? '';
    const disabled = this.flag('disabled');
    const columns = this.safeColumns();

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    this.group.dataset.columns = columns;
    this.setAttribute('aria-disabled', String(disabled));
    if (label) this.setAttribute('aria-label', label);
    else this.removeAttribute('aria-label');

    this.cards = Array.from(this.querySelectorAll<FxRadioCard>('fx-radio-card'));

    const value = this.value;
    let checkedIndex = value ? this.cards.findIndex((card) => card.value === value) : -1;
    if (checkedIndex < 0) checkedIndex = -1;

    let rovingIndex = checkedIndex;
    if (rovingIndex < 0) {
      rovingIndex = this.cards.findIndex((card) => !card.isDisabled());
    }

    this.cards.forEach((card, index) => {
      card.toggleAttribute('group-disabled', disabled);
      card.toggleAttribute('checked', index === checkedIndex);
      card.setRoving(index === rovingIndex);
    });

    // Only move DOM focus when the roving stop genuinely changes after init,
    // so an external `value` write does not steal focus from the page.
    if (this.didInit && rovingIndex !== this.lastRoving && rovingIndex >= 0) {
      const active = this.root.activeElement;
      const focusedIndex = this.cards.findIndex(
        (card) => card === active || card.contains(active),
      );
      if (focusedIndex >= 0) {
        this.cards[rovingIndex]?.shadowRoot
          ?.querySelector<HTMLButtonElement>('.card')
          ?.focus({ preventScroll: true });
      }
    }

    this.lastRoving = rovingIndex;
    this.didInit = true;
  }

  private step(from: number, delta: number): number {
    const count = this.cards.length;
    if (count === 0) return -1;
    let next = from;
    for (let i = 0; i < count; i += 1) {
      next = (next + delta + count) % count;
      const card = this.cards[next];
      if (card && !card.isDisabled()) return next;
    }
    return from;
  }

  private select(value: string, focus: boolean): void {
    const card = this.cards.find((item) => item.value === value);
    if (!card || this.flag('disabled') || card.isDisabled()) return;

    const changed = this.value !== value;
    if (changed) setAttr(this, 'value', value);
    else this.sync();

    if (focus) {
      card.shadowRoot?.querySelector<HTMLButtonElement>('.card')?.focus({ preventScroll: true });
    }

    if (!changed) return;

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onRequest = (event: Event): void => {
    const detail = (event as CustomEvent<{ value?: unknown }>).detail;
    const value = typeof detail?.value === 'string' ? detail.value : '';
    if (!value) return;
    this.select(value, false);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled') || this.cards.length === 0) return;

    const path = event.composedPath();
    const focused = this.cards.findIndex((card) =>
      path.some(
        (node) =>
          node === card ||
          (node instanceof Node && (card.shadowRoot?.contains(node) ?? false)),
      ),
    );
    const selected = this.cards.findIndex((card) => card.hasAttribute('checked'));
    const current = focused >= 0 ? focused : selected >= 0 ? selected : 0;

    let next = -1;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        next = this.step(current, 1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        next = this.step(current, -1);
        break;
      case 'Home':
        next = this.step(-1, 1);
        break;
      case 'End':
        next = this.step(0, -1);
        break;
      default:
        return;
    }

    event.preventDefault();
    const card = this.cards[next];
    if (card) this.select(card.value, true);
  };

  private onSlotChange = (): void => {
    this.lastRoving = -1;
    this.didInit = false;
    this.sync();
  };
}

if (!customElements.get('fx-radio-card-group')) {
  customElements.define('fx-radio-card-group', FxRadioCardGroup);
}
