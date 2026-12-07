import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import '../atoms/fx-icon';

const styles = `
  :host {
    display: block;
    width: 100%;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    color: var(--fx-ink);
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 44px;
    padding: 10px 16px;
    background: transparent;
    color: inherit;
    text-align: left;
    transition: background-color 140ms ease;
    -webkit-tap-highlight-color: transparent;
  }

  :host([description]) .row {
    min-height: 52px;
  }

  :host([interactive]) .row {
    cursor: pointer;
  }

  :host([interactive]:not([disabled])) .row:hover {
    background: var(--fx-surface-hover);
  }

  :host([interactive]:not([disabled])) .row:active {
    background: var(--fx-highlight);
  }

  .row:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px var(--fx-accent);
  }

  :host([disabled]) .row {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .leading {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    color: var(--fx-ink-muted);
  }

  :host([destructive]) .leading,
  :host([destructive]) .heading {
    color: var(--fx-danger-text);
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
    min-width: 0;
  }

  .heading {
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.3;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .description {
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.4;
    color: var(--fx-ink-muted);
  }

  .trailing {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    flex: none;
    margin-left: auto;
  }

  .value {
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-ink-muted);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  .chevron {
    color: var(--fx-ink-muted);
  }
`;

const content = `
  <div class="row" part="row" role="listitem">
    <span class="leading" part="leading">
      <fx-icon class="icon" part="icon" size="md" hidden></fx-icon>
      <slot name="leading"></slot>
    </span>
    <span class="body" part="body">
      <span class="heading" part="heading"></span>
      <span class="description" part="description" hidden></span>
      <slot></slot>
    </span>
    <span class="trailing" part="trailing">
      <span class="value" part="value" hidden></span>
      <slot name="trailing"></slot>
      <fx-icon class="chevron" part="chevron" name="chevron-right" size="sm" hidden></fx-icon>
    </span>
  </div>
`;

export class FxListItem extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'heading',
      'description',
      'value',
      'icon',
      'chevron',
      'interactive',
      'destructive',
      'disabled',
    ];
  }

  private rowEl!: HTMLDivElement;
  private leadingEl!: HTMLSpanElement;
  private leadingSlot!: HTMLSlotElement;
  private iconEl!: HTMLElement;
  private headingEl!: HTMLSpanElement;
  private descriptionEl!: HTMLSpanElement;
  private valueEl!: HTMLSpanElement;
  private chevronEl!: HTMLElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.rowEl = this.query<HTMLDivElement>('.row');
    this.leadingEl = this.query<HTMLSpanElement>('.leading');
    this.leadingSlot = this.query<HTMLSlotElement>('slot[name="leading"]');
    this.iconEl = this.query<HTMLElement>('.icon');
    this.headingEl = this.query<HTMLSpanElement>('.heading');
    this.descriptionEl = this.query<HTMLSpanElement>('.description');
    this.valueEl = this.query<HTMLSpanElement>('.value');
    this.chevronEl = this.query<HTMLElement>('.chevron');

    this.rowEl.addEventListener('click', this.onClick);
    this.rowEl.addEventListener('keydown', this.onKeyDown);
    this.leadingSlot.addEventListener('slotchange', this.updateLeadingVisibility);
  }

  public get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  public set heading(val: string) {
    this.setAttribute('heading', val);
  }

  public get description(): string {
    return this.getAttribute('description') ?? '';
  }

  public set description(val: string) {
    if (val) this.setAttribute('description', val);
    else this.removeAttribute('description');
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(val: string) {
    if (val) this.setAttribute('value', val);
    else this.removeAttribute('value');
  }

  public override focus(options?: FocusOptions): void {
    if (this.rowEl && this.flag('interactive') && !this.flag('disabled')) {
      this.rowEl.focus(options);
      return;
    }
    super.focus(options);
  }

  protected sync(): void {
    if (!this.rowEl) return;

    const heading = this.getAttribute('heading') ?? '';
    const description = this.getAttribute('description') ?? '';
    const value = this.getAttribute('value') ?? '';
    const icon = this.getAttribute('icon') ?? '';
    const chevron = this.flag('chevron');
    const interactive = this.flag('interactive');
    const disabled = this.flag('disabled');

    this.headingEl.textContent = heading;
    this.headingEl.hidden = heading.length === 0;

    this.descriptionEl.textContent = description;
    this.descriptionEl.hidden = description.length === 0;

    this.valueEl.textContent = value;
    this.valueEl.hidden = value.length === 0;

    if (icon) {
      this.iconEl.setAttribute('name', icon);
      this.iconEl.hidden = false;
    } else {
      this.iconEl.removeAttribute('name');
      this.iconEl.hidden = true;
    }

    this.chevronEl.hidden = !chevron;
    this.updateLeadingVisibility();

    if (interactive) {
      this.rowEl.setAttribute('role', 'button');
      this.rowEl.setAttribute('tabindex', disabled ? '-1' : '0');
    } else {
      this.rowEl.setAttribute('role', 'listitem');
      this.rowEl.removeAttribute('tabindex');
    }

    if (disabled) {
      this.rowEl.setAttribute('aria-disabled', 'true');
    } else {
      this.rowEl.removeAttribute('aria-disabled');
    }
  }

  private updateLeadingVisibility = (): void => {
    const hasIcon = !this.iconEl.hidden;
    const hasSlotted = this.leadingSlot.assignedNodes({ flatten: true }).length > 0;
    this.leadingEl.hidden = !hasIcon && !hasSlotted;
  };

  private emitSelect(): void {
    if (!this.flag('interactive') || this.flag('disabled')) return;
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: {
          value: this.getAttribute('value') ?? '',
          heading: this.getAttribute('heading') ?? '',
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onClick = (): void => {
    this.emitSelect();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!this.flag('interactive') || this.flag('disabled')) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.emitSelect();
    }
  };
}

if (!customElements.get('fx-list-item')) {
  customElements.define('fx-list-item', FxListItem);
}
