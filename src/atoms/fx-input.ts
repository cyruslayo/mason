import { gsap } from 'gsap';

import { playError } from '../tokens/audio';
import { MOTION, duration, prefersReducedMotion } from '../tokens/motion';
import { FxElement } from './base';
import { AriaForwarding, screenReaderStyles } from './form-utils';

let uid = 0;

const styles = `
  ${screenReaderStyles}

  :host {
    display: block;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    will-change: transform;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    transition: color 160ms ease;
  }

  .label:empty {
    display: none;
  }

  .control {
    position: relative;
    display: flex;
    align-items: center;
    min-height: 38px;
    padding: 0 12px;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
    border: 1px solid var(--fx-border-strong);
    transition:
      border-color 160ms ease,
      box-shadow 160ms ease,
      background-color 160ms ease;
  }

  .control:hover:not([data-disabled]) {
    border-color: var(--fx-border-strong);
    background: var(--fx-surface-elevated);
  }

  .control[data-focused] {
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .field[data-focused] .label {
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .control[data-error] {
    border-color: var(--fx-danger);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--fx-danger) 22%, transparent);
  }

  .control[data-error][data-focused] {
    box-shadow: var(--fx-ring);
  }

  .control[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  input {
    flex: 1;
    min-width: 0;
    width: 100%;
    height: 36px;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    caret-color: var(--fx-accent);
  }

  input::placeholder {
    color: var(--fx-ink-muted);
    opacity: 0.8;
  }

  input:disabled {
    cursor: not-allowed;
  }

  .helper {
    min-height: 1.1em;
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.35;
    color: var(--fx-ink-muted);
    letter-spacing: 0.01em;
    transition: color 160ms ease;
  }

  .helper:empty {
    display: none;
  }

  .helper[data-error] {
    color: var(--fx-danger);
  }
`;

const content = `
  <div class="field" part="field">
    <label class="label" part="label"></label>
    <span class="control" part="control">
      <input class="input" part="input" type="text" autocomplete="off" />
    </span>
    <span class="helper" part="helper" aria-live="polite"></span>
  </div>
`;

export class FxInput extends FxElement {
  static get observedAttributes(): string[] {
    return [
      'label',
      'placeholder',
      'value',
      'type',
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
  private labelEl: HTMLLabelElement | null = null;
  private control!: HTMLSpanElement;
  private input!: HTMLInputElement;
  private helperEl!: HTMLSpanElement;
  private inputId = '';
  private lastValue = '';
  private shakeTween: gsap.core.Tween | null = null;
  private pendingFocus: FocusOptions | null = null;
  private aria!: AriaForwarding;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.field = this.query<HTMLDivElement>('.field');
    this.labelEl = this.root.querySelector<HTMLLabelElement>('.label');
    this.control = this.query<HTMLSpanElement>('.control');
    this.input = this.query<HTMLInputElement>('.input');
    this.helperEl = this.query<HTMLSpanElement>('.helper');

    uid += 1;
    this.inputId = `fx-input-${uid}`;
    this.input.id = this.inputId;
    if (this.labelEl) this.labelEl.htmlFor = this.inputId;

    this.input.addEventListener('focus', this.onFocus);
    this.input.addEventListener('blur', this.onBlur);
    this.input.addEventListener('input', this.onInput);

    this.aria = new AriaForwarding(this, this.input, this.root, {
      internalDescribedBy: () => [this.helperEl.textContent ? this.helperEl.id : null],
    });
  }

  /** Programmatic error state with the damped harmonic shake. */
  public triggerError(message?: string): void {
    if (message !== undefined) {
      this.setAttribute('error', message);
    } else if (!this.getAttribute('error')) {
      this.setAttribute('error', 'Something went wrong');
    }
    this.shake();
    playError();
  }

  public focusInput(): void {
    this.input?.focus();
  }

  /** Focus the internal text input; queues until render if called early. */
  public focus(options?: FocusOptions): void {
    if (this.input) {
      this.input.focus(options);
      return;
    }
    this.pendingFocus = options ?? {};
  }

  public blur(): void {
    this.input?.blur();
  }

  public select(): void {
    this.input?.select();
  }

  public setSelectionRange(start: number | null, end: number | null, direction: 'forward' | 'backward' | 'none' = 'none'): void {
    this.input?.setSelectionRange(start, end, direction);
  }

  public get selectionStart(): number | null {
    return this.input ? this.input.selectionStart : null;
  }

  public set selectionStart(value: number | null) {
    if (this.input) this.input.selectionStart = value;
  }

  public get selectionEnd(): number | null {
    return this.input ? this.input.selectionEnd : null;
  }

  public set selectionEnd(value: number | null) {
    if (this.input) this.input.selectionEnd = value;
  }

  public get selectionDirection(): 'forward' | 'backward' | 'none' | null {
    return this.input ? this.input.selectionDirection : null;
  }

  public set selectionDirection(value: 'forward' | 'backward' | 'none' | null) {
    if (this.input) this.input.selectionDirection = value;
  }

  /** Current text value, kept in sync with the attribute. */
  public get value(): string {
    return this.input ? this.input.value : (this.getAttribute('value') ?? '');
  }

  public set value(next: string) {
    this.setAttribute('value', next);
  }

  private shake(): void {
    this.shakeTween?.kill();

    if (prefersReducedMotion()) {
      gsap.fromTo(
        this.field,
        { x: 0 },
        {
          x: MOTION.shakeDistance * 0.35,
          duration: duration('instant'),
          yoyo: true,
          repeat: 1,
          ease: 'none',
          onComplete: () => gsap.set(this.field, { x: 0 }),
        },
      );
      return;
    }

    const distance = MOTION.shakeDistance;
    this.shakeTween = gsap.fromTo(
      this.field,
      { x: 0 },
      {
        keyframes: [
          { x: distance, duration: 0.06, ease: 'power2.out' },
          { x: -distance * 0.78, duration: 0.07, ease: 'power2.inOut' },
          { x: distance * 0.55, duration: 0.075, ease: 'power2.inOut' },
          { x: -distance * 0.34, duration: 0.08, ease: 'power2.inOut' },
          { x: distance * 0.16, duration: 0.08, ease: 'power2.inOut' },
          { x: 0, duration: 0.1, ease: 'elastic.out(1, 0.5)' },
        ],
        onComplete: () => gsap.set(this.field, { x: 0 }),
      },
    );
  }

  protected sync(): void {
    if (!this.input) return;

    const label = this.getAttribute('label') ?? '';
    const placeholder = this.getAttribute('placeholder') ?? '';
    const type = this.getAttribute('type') ?? 'text';
    const error = this.getAttribute('error') ?? '';
    const helper = this.getAttribute('helper') ?? '';
    const disabled = this.flag('disabled');
    const value = this.getAttribute('value') ?? '';

    if (this.labelEl) {
      this.labelEl.textContent = label;
      this.labelEl.hidden = label.length === 0;
    }

    this.input.type = type;
    this.input.placeholder = placeholder;
    this.input.disabled = disabled;

    if (label) {
      this.input.setAttribute('aria-label', label);
    } else {
      this.input.removeAttribute('aria-label');
    }

    if (error) {
      this.input.setAttribute('aria-errormessage', `${this.inputId}-helper`);
    } else {
      this.input.removeAttribute('aria-errormessage');
    }

    this.helperEl.id = `${this.inputId}-helper`;

    this.helperEl.toggleAttribute('data-error', error.length > 0);
    this.helperEl.textContent = error || helper;

    this.aria.sync();
    const showInvalid = error.length > 0 || this.aria.isInvalid;
    this.control.toggleAttribute('data-error', showInvalid);
    this.control.toggleAttribute('data-disabled', disabled);

    const valueChanged = value !== this.lastValue;
    if (valueChanged && this.root.activeElement !== this.input) {
      this.input.value = value;
    }
    this.lastValue = value;
  }

  private onFocus = (): void => {
    this.control.toggleAttribute('data-focused', true);
    this.field.setAttribute('data-focused', '');
  };

  private onBlur = (): void => {
    this.control.toggleAttribute('data-focused', false);
    this.field.removeAttribute('data-focused');
  };

  private onInput = (): void => {
    const next = this.input.value;
    this.lastValue = next;
    this.setAttribute('value', next);

    this.dispatchEvent(
      new CustomEvent('fx-input', {
        detail: { value: next },
        bubbles: true,
        composed: true,
      }),
    );
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: next },
        bubbles: true,
        composed: true,
      }),
    );
  };

  connectedCallback(): void {
    super.connectedCallback();
    if (this.pendingFocus) {
      const options = this.pendingFocus;
      this.pendingFocus = null;
      this.input?.focus(options);
    }
  }

  disconnectedCallback(): void {
    this.aria?.disconnect();
    this.shakeTween?.kill();
  }
}

if (!customElements.get('fx-input')) {
  customElements.define('fx-input', FxInput);
}
