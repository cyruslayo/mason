import { FxElement } from './base';
import './fx-radio';
import type { FxRadio } from './fx-radio';

type Orientation = 'vertical' | 'horizontal';

const ORIENTATIONS: readonly Orientation[] = ['vertical', 'horizontal'];

const setAttr = (el: Element, name: string, value: string): void => {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};

const toggleAttr = (el: Element, name: string, on: boolean): void => {
  if (el.hasAttribute(name) !== on) el.toggleAttribute(name, on);
};

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .group {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  :host([orientation="horizontal"]) .group {
    flex-direction: row;
    align-items: center;
    gap: 18px;
  }

  :host([disabled]) {
    opacity: 0.55;
  }
`;

const content = `
  <div class="group" part="group" role="presentation"><slot></slot></div>
`;

export class FxRadioGroup extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'orientation', 'disabled'];
  }

  private group!: HTMLDivElement;
  private radios: FxRadio[] = [];

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.group = this.query<HTMLDivElement>('.group');
    this.setAttribute('role', 'radiogroup');

    this.addEventListener('fx-radio-request', this.onRequest);
    this.addEventListener('keydown', this.onKeyDown);
    this.root.querySelector('slot')?.addEventListener('slotchange', this.onSlotChange);
  }

  public get value(): string {
    return this.getAttribute('value') ?? this.checkedValue();
  }

  public set value(next: string) {
    if (this.getAttribute('value') !== next) this.setAttribute('value', next);
  }

  private checkedValue(): string {
    return this.radios.find((radio) => radio.hasAttribute('checked'))?.value ?? '';
  }

  private safeOrientation(): Orientation {
    const raw = this.getAttribute('orientation');
    return ORIENTATIONS.includes(raw as Orientation) ? (raw as Orientation) : 'vertical';
  }

  protected sync(): void {
    if (!this.group) return;

    if (!this.hasAttribute('orientation')) this.setAttribute('orientation', this.safeOrientation());

    const orientation = this.safeOrientation();
    const disabled = this.flag('disabled');
    const value = this.getAttribute('value') ?? '';

    setAttr(this, 'aria-orientation', orientation);
    setAttr(this, 'aria-disabled', String(disabled));

    this.radios = Array.from(this.querySelectorAll<FxRadio>('fx-radio'));

    let activeIndex = value ? this.radios.findIndex((radio) => radio.value === value) : -1;
    if (activeIndex < 0) activeIndex = -1;

    let rovingIndex = activeIndex;
    if (rovingIndex < 0) {
      rovingIndex = this.radios.findIndex((radio) => !radio.hasAttribute('disabled'));
    }

    this.radios.forEach((radio, index) => {
      toggleAttr(radio, 'group-disabled', disabled);
      toggleAttr(radio, 'checked', index === activeIndex);
      radio.setRoving(index === rovingIndex);
    });
  }

  private step(from: number, delta: number): number {
    const count = this.radios.length;
    if (count === 0) return -1;
    let next = from;
    for (let i = 0; i < count; i += 1) {
      next = (next + delta + count) % count;
      const radio = this.radios[next];
      if (radio && !radio.isDisabled()) return next;
    }
    return from;
  }

  private select(value: string, focus: boolean): void {
    const radio = this.radios.find((item) => item.value === value);
    if (!radio || this.flag('disabled') || radio.isDisabled()) return;

    const changed = this.getAttribute('value') !== value;
    if (changed) {
      this.setAttribute('value', value);
    } else {
      this.sync();
    }

    if (focus) radio.focus();
    if (!changed) return;

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private indexOf(target: EventTarget | null): number {
    if (!(target instanceof Node)) return -1;
    return this.radios.findIndex((radio) => radio === target || radio.contains(target));
  }

  private onRequest = (event: Event): void => {
    const detail = (event as CustomEvent<{ value?: unknown }>).detail;
    const value = typeof detail?.value === 'string' ? detail.value : '';
    if (!value) return;
    this.select(value, false);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled') || this.radios.length === 0) return;

    const focused = this.indexOf(event.target);
    const selected = this.radios.findIndex((radio) => radio.hasAttribute('checked'));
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
    const radio = this.radios[next];
    if (radio) this.select(radio.value, true);
  };

  private onSlotChange = (): void => {
    this.sync();
  };
}

if (!customElements.get('fx-radio-group')) {
  customElements.define('fx-radio-group', FxRadioGroup);
}
