import { gsap } from 'gsap';

import './fx-icon';
import { playError, playTick } from '../tokens/audio';
import { MOTION, duration, prefersReducedMotion, springVars } from '../tokens/motion';
import { FxElement } from './base';
import {
  countDecimals,
  fieldStyles,
  nextUid,
  quantize,
  setAttr,
  shakeElement,
} from './form-utils';

const styles = `
  ${fieldStyles}

  :host {
    display: block;
    width: 100%;
    max-width: 260px;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .control {
    padding: 0 4px;
    gap: 2px;
  }

  .input {
    text-align: center;
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    font-size: var(--fx-text-sm, 0.8125rem);
    letter-spacing: 0.01em;
  }

  .unit {
    flex: none;
    padding-right: 6px;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
  }

  .unit:empty {
    display: none;
  }

  .step {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 30px;
    height: 30px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted);
    will-change: transform;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .step:hover:not(:disabled) {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .step:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .step:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  :host([disabled]) .step {
    pointer-events: none;
  }
`;

const content = `
  <div class="field" part="field">
    <label class="label" part="label"></label>
    <div class="control" part="control">
      <button class="step minus" part="decrement" type="button" aria-label="Decrease">
        <fx-icon name="minus" size="sm"></fx-icon>
      </button>
      <input
        class="input"
        part="input"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        role="spinbutton"
        aria-valuenow="0"
      />
      <span class="unit" part="unit"></span>
      <button class="step plus" part="increment" type="button" aria-label="Increase">
        <fx-icon name="plus" size="sm"></fx-icon>
      </button>
    </div>
    <span class="helper" part="helper" aria-live="polite"></span>
  </div>
`;

export class FxNumberInput extends FxElement {
  static get observedAttributes(): string[] {
    return ['label', 'value', 'min', 'max', 'step', 'unit', 'disabled', 'error'];
  }

  private field!: HTMLDivElement;
  private labelEl!: HTMLLabelElement;
  private control!: HTMLDivElement;
  private input!: HTMLInputElement;
  private unitEl!: HTMLSpanElement;
  private minusBtn!: HTMLButtonElement;
  private plusBtn!: HTMLButtonElement;
  private helperEl!: HTMLSpanElement;
  private inputId = '';
  private lastValue = '';
  private shakeTween: gsap.core.Tween | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.field = this.query<HTMLDivElement>('.field');
    this.labelEl = this.query<HTMLLabelElement>('.label');
    this.control = this.query<HTMLDivElement>('.control');
    this.input = this.query<HTMLInputElement>('.input');
    this.unitEl = this.query<HTMLSpanElement>('.unit');
    this.minusBtn = this.query<HTMLButtonElement>('.minus');
    this.plusBtn = this.query<HTMLButtonElement>('.plus');
    this.helperEl = this.query<HTMLSpanElement>('.helper');

    this.inputId = nextUid('fx-number');
    this.input.id = this.inputId;
    this.labelEl.htmlFor = this.inputId;

    this.input.addEventListener('focus', this.onFocus);
    this.input.addEventListener('blur', this.onBlur);
    this.input.addEventListener('input', this.onInput);
    this.input.addEventListener('keydown', this.onKeyDown);
    this.minusBtn.addEventListener('click', () => this.step(-1));
    this.plusBtn.addEventListener('click', () => this.step(1));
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

  public get value(): number {
    return this.currentValue();
  }

  public set value(next: number) {
    this.setAttribute('value', String(next));
  }

  private minValue(): number | null {
    const raw = this.getAttribute('min');
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  }

  private maxValue(): number | null {
    const raw = this.getAttribute('max');
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  }

  private stepSize(): number {
    const raw = Number(this.getAttribute('step'));
    return Number.isFinite(raw) && raw > 0 ? raw : 1;
  }

  private currentValue(): number {
    const raw = Number(this.getAttribute('value'));
    if (Number.isFinite(raw)) return raw;
    return this.minValue() ?? 0;
  }

  private coerce(value: number): number {
    const min = this.minValue();
    const max = this.maxValue();
    let next = quantize(value, min ?? 0, this.stepSize());
    if (min !== null) next = Math.max(min, next);
    if (max !== null) next = Math.min(max, next);
    return next;
  }

  private format(value: number): string {
    const decimals = countDecimals(this.stepSize());
    return decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  }

  private unitText(): string {
    return this.getAttribute('unit') ?? '';
  }

  private syncSteppers(value: number): void {
    const min = this.minValue();
    const max = this.maxValue();
    const disabled = this.flag('disabled');
    this.minusBtn.disabled = disabled || (min !== null && value <= min);
    this.plusBtn.disabled = disabled || (max !== null && value >= max);
  }

  private renderValue(value: number): void {
    this.input.value = this.format(value);
    this.lastValue = String(value);
    const unit = this.unitText();
    this.input.setAttribute('aria-valuenow', String(value));
    this.input.setAttribute('aria-valuetext', `${this.format(value)}${unit ? ` ${unit}` : ''}`);
    const min = this.minValue();
    const max = this.maxValue();
    if (min !== null) this.input.setAttribute('aria-valuemin', String(min));
    else this.input.removeAttribute('aria-valuemin');
    if (max !== null) this.input.setAttribute('aria-valuemax', String(max));
    else this.input.removeAttribute('aria-valuemax');
    this.syncSteppers(value);
  }

  private commit(next: number, emitChange: boolean): void {
    const value = this.coerce(next);
    setAttr(this, 'value', String(value));
    this.renderValue(value);
    this.dispatchEvent(
      new CustomEvent('fx-input', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
    if (emitChange) {
      this.dispatchEvent(
        new CustomEvent('fx-change', {
          detail: { value },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private step(direction: number, multiplier = 1): void {
    if (this.flag('disabled')) return;
    const base = Number(this.input.value);
    const start = Number.isFinite(base) ? base : this.currentValue();
    this.press(direction < 0 ? this.minusBtn : this.plusBtn);
    playTick();
    this.commit(start + direction * multiplier * this.stepSize(), true);
  }

  private press(button: HTMLButtonElement): void {
    gsap.killTweensOf(button);
    if (prefersReducedMotion()) {
      gsap.set(button, { scale: MOTION.pressScale });
      gsap.to(button, {
        scale: 1,
        duration: duration('instant'),
        overwrite: 'auto',
      });
      return;
    }

    const spring = springVars('snappy');
    gsap
      .timeline({ defaults: { overwrite: 'auto' } })
      .to(button, { scale: MOTION.pressScale, duration: duration('instant'), ease: 'power2.out' })
      .to(button, { scale: 1, duration: spring.duration, ease: spring.ease });
  }

  protected sync(): void {
    if (!this.input) return;

    const label = this.getAttribute('label') ?? '';
    const error = this.getAttribute('error') ?? '';
    const disabled = this.flag('disabled');
    const unit = this.unitText();
    const raw = this.getAttribute('value') ?? '';

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;
    this.unitEl.textContent = unit;
    this.input.disabled = disabled;
    this.input.setAttribute('aria-invalid', String(error.length > 0));
    this.input.setAttribute('aria-label', label || 'Number');

    this.control.toggleAttribute('data-error', error.length > 0);
    this.control.toggleAttribute('data-disabled', disabled);
    this.helperEl.toggleAttribute('data-error', error.length > 0);
    this.helperEl.textContent = error;

    this.minusBtn.disabled = disabled;
    this.plusBtn.disabled = disabled;

    if (raw !== this.lastValue) {
      const parsed = Number(raw);
      const fallback = this.currentValue();
      const value = this.coerce(Number.isFinite(parsed) ? parsed : fallback);
      if (this.root.activeElement !== this.input) {
        this.renderValue(value);
      } else {
        this.lastValue = raw;
      }
      if (String(value) !== raw) {
        this.setAttribute('value', String(value));
      }
    }

    const current = Number(this.input.value);
    this.syncSteppers(Number.isFinite(current) ? current : this.currentValue());
  }

  private onFocus = (): void => {
    this.control.toggleAttribute('data-focused', true);
    this.field.setAttribute('data-focused', '');
  };

  private onBlur = (): void => {
    this.control.toggleAttribute('data-focused', false);
    this.field.removeAttribute('data-focused');

    const parsed = Number(this.input.value);
    const value = this.coerce(Number.isFinite(parsed) ? parsed : this.currentValue());
    this.commit(value, true);
  };

  private onInput = (): void => {
    const raw = this.input.value;
    this.lastValue = raw;
    setAttr(this, 'value', raw);
    const parsed = Number(raw);
    this.dispatchEvent(
      new CustomEvent('fx-input', {
        detail: { value: Number.isFinite(parsed) ? parsed : raw },
        bubbles: true,
        composed: true,
      }),
    );
    if (Number.isFinite(parsed)) this.syncSteppers(parsed);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const direction = event.key === 'ArrowUp' ? 1 : -1;
    const multiplier = event.shiftKey ? 10 : 1;
    this.step(direction, multiplier);
  };

  disconnectedCallback(): void {
    this.shakeTween?.kill();
  }
}

if (!customElements.get('fx-number-input')) {
  customElements.define('fx-number-input', FxNumberInput);
}
