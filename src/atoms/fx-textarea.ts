import { playError } from '../tokens/audio';
import { FxElement } from './base';
import {
  AriaForwarding,
  fieldStyles,
  nextUid,
  screenReaderStyles,
  setAttr,
  shakeElement,
} from './form-utils';

const styles = `
  ${fieldStyles}
  ${screenReaderStyles}

  :host {
    display: block;
    width: 100%;
    vertical-align: top;
  }

  :host([hidden]) {
    display: none;
  }

  .control {
    align-items: stretch;
    padding: 0 12px;
  }

  textarea {
    display: block;
    padding: 9px 0;
    line-height: 1.5;
    resize: vertical;
    transition: height 160ms ease;
  }

  .control[data-autogrow] textarea {
    resize: none;
    overflow-y: hidden;
  }

  .foot {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .counter {
    flex: none;
    margin-left: auto;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: 0.02em;
    color: var(--fx-ink-muted);
    white-space: nowrap;
  }

  .counter[hidden] {
    display: none;
  }

  .counter[data-near] {
    color: var(--fx-accent-text, var(--fx-accent));
  }
`;

const content = `
  <div class="field" part="field">
    <label class="label" part="label"></label>
    <span class="control" part="control">
      <textarea class="input" part="input" autocomplete="off"></textarea>
    </span>
    <div class="foot">
      <span class="helper" part="helper" aria-live="polite"></span>
      <span class="counter" part="counter" hidden></span>
    </div>
  </div>
`;

export class FxTextarea extends FxElement {
  static get observedAttributes(): string[] {
    return [
      'label',
      'placeholder',
      'value',
      'rows',
      'maxlength',
      'autogrow',
      'error',
      'helper',
      'disabled',
      'required',
      'invalid',
      'aria-required',
      'aria-invalid',
      'aria-describedby',
      'aria-description',
    ];
  }

  private field!: HTMLDivElement;
  private labelEl!: HTMLLabelElement;
  private control!: HTMLSpanElement;
  private input!: HTMLTextAreaElement;
  private helperEl!: HTMLSpanElement;
  private counterEl!: HTMLSpanElement;
  private inputId = '';
  private lastValue = '';
  private didInit = false;
  private shakeTween: gsap.core.Tween | null = null;
  private aria!: AriaForwarding;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.field = this.query<HTMLDivElement>('.field');
    this.labelEl = this.query<HTMLLabelElement>('.label');
    this.control = this.query<HTMLSpanElement>('.control');
    this.input = this.query<HTMLTextAreaElement>('.input');
    this.helperEl = this.query<HTMLSpanElement>('.helper');
    this.counterEl = this.query<HTMLSpanElement>('.counter');

    this.inputId = nextUid('fx-textarea');
    this.input.id = this.inputId;
    this.labelEl.htmlFor = this.inputId;

    this.input.addEventListener('focus', this.onFocus);
    this.input.addEventListener('blur', this.onBlur);
    this.input.addEventListener('input', this.onInput);

    this.helperEl.id = `${this.inputId}-helper`;
    this.aria = new AriaForwarding(this, this.input, this.root, {
      internalDescribedBy: () => [this.helperEl.textContent ? this.helperEl.id : null],
    });
  }

  public triggerError(message?: string): void {
    if (message !== undefined) {
      setAttr(this, 'error', message);
    } else if (!this.getAttribute('error')) {
      setAttr(this, 'error', 'Something went wrong');
    }
    this.shakeTween = shakeElement(this.field);
    playError();
  }

  public focusInput(): void {
    this.input?.focus();
  }

  public get value(): string {
    return this.input ? this.input.value : (this.getAttribute('value') ?? '');
  }

  public set value(next: string) {
    this.setAttribute('value', next);
  }

  private rows(): number {
    const raw = Number(this.getAttribute('rows'));
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 3;
  }

  private autogrowEnabled(): boolean {
    return this.getAttribute('autogrow') !== 'false';
  }

  /** Resize to scrollHeight; `animate` uses the CSS height transition. */
  private autosize(animate: boolean): void {
    const el = this.input;
    if (!this.autogrowEnabled()) {
      el.style.height = '';
      return;
    }

    const current = el.getBoundingClientRect().height;
    el.style.height = 'auto';
    const target = el.scrollHeight;

    if (!animate || current <= 0) {
      el.style.height = `${target}px`;
      return;
    }

    el.style.height = `${current}px`;
    // Force the start height to be committed before tweening forward.
    void el.offsetHeight;
    el.style.height = `${target}px`;
  }

  private updateCounter(): void {
    const max = Number(this.getAttribute('maxlength'));
    const hasMax = Number.isFinite(max) && max > 0;
    this.counterEl.hidden = !hasMax;
    if (!hasMax) {
      this.counterEl.textContent = '';
      return;
    }

    const count = this.input.value.length;
    this.counterEl.textContent = `${count} / ${max}`;
    this.counterEl.toggleAttribute('data-near', count >= max * 0.9);
  }

  protected sync(): void {
    if (!this.input) return;

    const label = this.getAttribute('label') ?? '';
    const placeholder = this.getAttribute('placeholder') ?? '';
    const error = this.getAttribute('error') ?? '';
    const helper = this.getAttribute('helper') ?? '';
    const disabled = this.flag('disabled');
    const value = this.getAttribute('value') ?? '';
    const max = Number(this.getAttribute('maxlength'));

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    this.input.placeholder = placeholder;
    this.input.disabled = disabled;
    this.input.rows = this.rows();
    if (Number.isFinite(max) && max > 0) this.input.maxLength = max;
    else this.input.removeAttribute('maxlength');
    this.control.toggleAttribute('data-autogrow', this.autogrowEnabled());
    this.input.setAttribute('aria-label', label || 'Text');

    this.helperEl.toggleAttribute('data-error', error.length > 0);
    this.helperEl.textContent = error || helper;

    this.aria.sync();
    const showInvalid = error.length > 0 || this.aria.isInvalid;
    this.control.toggleAttribute('data-error', showInvalid);
    this.control.toggleAttribute('data-disabled', disabled);

    if (value !== this.lastValue) {
      if (this.root.activeElement !== this.input) {
        this.input.value = value;
      }
      this.lastValue = value;
      this.autosize(this.didInit);
    }

    this.updateCounter();
    this.didInit = true;
  }

  private onFocus = (): void => {
    this.control.toggleAttribute('data-focused', true);
    this.field.setAttribute('data-focused', '');
  };

  private onBlur = (): void => {
    this.control.toggleAttribute('data-focused', false);
    this.field.removeAttribute('data-focused');
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: this.input.value },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onInput = (): void => {
    const next = this.input.value;
    setAttr(this, 'value', next);
    this.dispatchEvent(
      new CustomEvent('fx-input', {
        detail: { value: next },
        bubbles: true,
        composed: true,
      }),
    );
  };

  disconnectedCallback(): void {
    this.aria?.disconnect();
    this.shakeTween?.kill();
  }
}

if (!customElements.get('fx-textarea')) {
  customElements.define('fx-textarea', FxTextarea);
}
