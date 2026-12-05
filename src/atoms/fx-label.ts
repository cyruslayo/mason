import { FxElement } from './base';
import { fieldStyles } from './form-utils';

const styles = `
  ${fieldStyles}

  :host {
    display: block;
    width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .label {
    cursor: default;
  }

  :host([disabled]) .label {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .control-wrap {
    display: block;
    width: 100%;
  }

  .control-wrap[hidden] {
    display: none;
  }

  .label-row[hidden] {
    display: none;
  }
`;

const content = `
  <div class="field" part="field">
    <label class="label-row label" part="label">
      <span class="label-text"><slot></slot></span>
      <span class="req" part="required" aria-hidden="true" hidden>*</span>
    </label>
    <span class="helper" part="helper" aria-live="polite"></span>
    <div class="control-wrap" part="control"><slot name="control"></slot></div>
  </div>
`;

export class FxLabel extends FxElement {
  static get observedAttributes(): string[] {
    return ['for', 'required', 'disabled', 'error', 'helper'];
  }

  private field!: HTMLDivElement;
  private labelEl!: HTMLLabelElement;
  private reqEl!: HTMLSpanElement;
  private helperEl!: HTMLSpanElement;
  private controlWrap!: HTMLDivElement;
  private defaultSlot!: HTMLSlotElement;
  private hasText = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.field = this.query<HTMLDivElement>('.field');
    this.labelEl = this.query<HTMLLabelElement>('.label-row');
    this.reqEl = this.query<HTMLSpanElement>('.req');
    this.helperEl = this.query<HTMLSpanElement>('.helper');
    this.controlWrap = this.query<HTMLDivElement>('.control-wrap');
    this.defaultSlot = this.query<HTMLSlotElement>('slot:not([name])');

    this.defaultSlot.addEventListener('slotchange', this.onSlotChange);
    this.controlWrap
      .querySelector('slot')
      ?.addEventListener('slotchange', this.onControlChange);
  }

  private onSlotChange = (): void => {
    this.hasText = this.defaultSlot
      .assignedNodes({ flatten: true })
      .some((node) => (node.textContent ?? '').trim().length > 0);
    this.renderVisibility();
  };

  private onControlChange = (): void => {
    const slot = this.controlWrap.querySelector('slot');
    this.controlWrap.hidden = !slot || slot.assignedNodes({ flatten: true }).length === 0;
  };

  private renderVisibility(): void {
    const required = this.flag('required');
    this.reqEl.hidden = !required;
    this.labelEl.hidden = !this.hasText;
  }

  protected sync(): void {
    if (!this.field) return;

    const target = this.getAttribute('for') ?? '';
    const error = this.getAttribute('error') ?? '';
    const helper = this.getAttribute('helper') ?? '';
    const disabled = this.flag('disabled');

    if (target) {
      this.labelEl.htmlFor = target;
    } else {
      this.labelEl.removeAttribute('for');
    }

    this.field.toggleAttribute('data-disabled', disabled);
    this.labelEl.toggleAttribute('aria-disabled', disabled);

    this.helperEl.toggleAttribute('data-error', error.length > 0);
    this.helperEl.textContent = error || helper;

    this.renderVisibility();
  }
}

if (!customElements.get('fx-label')) {
  customElements.define('fx-label', FxLabel);
}
