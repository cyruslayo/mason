import { gsap } from 'gsap';

import './fx-icon';
import { playError, playTick } from '../tokens/audio';
import {
  PASSWORD_EYE,
  PASSWORD_MASK_WAVE,
  passwordEyeVars,
  passwordRevealVars,
  prefersReducedMotion,
} from '../tokens/motion';
import { FxElement } from './base';
import { fieldStyles, nextUid, setAttr, shakeElement } from './form-utils';

const EYE_OPEN =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.2A9.9 9.9 0 0 1 12 5c6 0 9.5 7 9.5 7a17.6 17.6 0 0 1-3.2 4.1"/><path d="M6.3 6.3C3.7 8 2.5 12 2.5 12S6 18.5 12 18.5a9.7 9.7 0 0 0 4-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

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

  .control {
    padding-right: 6px;
  }

  .wave-clip {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    overflow: hidden;
    pointer-events: none;
  }

  input {
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  .wave {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: ${PASSWORD_MASK_WAVE.sweepWidth};
    pointer-events: none;
    opacity: 0;
    background: linear-gradient(
      90deg,
      transparent 0%,
      color-mix(in srgb, var(--fx-accent) 26%, transparent) 50%,
      transparent 100%
    );
    will-change: transform, opacity;
  }

  .reveal {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 28px;
    height: 28px;
    margin-left: 4px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted);
    transition: background-color 140ms ease, color 140ms ease;
  }

  .reveal:hover:not(:disabled) {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .reveal:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .reveal[hidden] {
    display: none;
  }

  .reveal[aria-pressed="true"] {
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .eye {
    will-change: transform;
  }

  .strength {
    display: block;
  }

  .strength:empty {
    display: none;
  }
`;

const content = `
  <div class="field" part="field">
    <label class="label" part="label"></label>
    <span class="control" part="control">
      <input class="input" part="input" type="password" autocomplete="current-password" />
      <span class="wave-clip" aria-hidden="true">
        <span class="wave" part="wave"></span>
      </span>
      <button class="reveal" part="reveal" type="button" aria-pressed="false" aria-label="Show password">
        <fx-icon class="eye" size="sm"></fx-icon>
      </button>
    </span>
    <span class="helper" part="helper" aria-live="polite"></span>
    <div class="strength" part="strength"><slot name="strength"></slot></div>
  </div>
`;

export class FxPasswordInput extends FxElement {
  static get observedAttributes(): string[] {
    return ['label', 'placeholder', 'value', 'error', 'helper', 'disabled', 'revealable'];
  }

  private field!: HTMLDivElement;
  private labelEl!: HTMLLabelElement;
  private control!: HTMLSpanElement;
  private input!: HTMLInputElement;
  private wave!: HTMLSpanElement;
  private revealBtn!: HTMLButtonElement;
  private eye!: HTMLElement;
  private helperEl!: HTMLSpanElement;
  private strengthEl!: HTMLDivElement;
  private inputId = '';
  private lastValue = '';
  private revealed = false;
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
    this.control = this.query<HTMLSpanElement>('.control');
    this.input = this.query<HTMLInputElement>('.input');
    this.wave = this.query<HTMLSpanElement>('.wave');
    this.revealBtn = this.query<HTMLButtonElement>('.reveal');
    this.eye = this.query<HTMLElement>('.eye');
    this.helperEl = this.query<HTMLSpanElement>('.helper');
    this.strengthEl = this.query<HTMLDivElement>('.strength');

    this.inputId = nextUid('fx-password');
    this.input.id = this.inputId;
    this.labelEl.htmlFor = this.inputId;
    this.eye.innerHTML = EYE_OPEN;

    this.input.addEventListener('focus', this.onFocus);
    this.input.addEventListener('blur', this.onBlur);
    this.input.addEventListener('input', this.onInput);
    this.revealBtn.addEventListener('click', this.onToggle);

    const slot = this.strengthEl.querySelector('slot');
    slot?.addEventListener('slotchange', () => {
      this.strengthEl.hidden = !slot.assignedNodes({ flatten: true }).length;
    });
    this.strengthEl.hidden = !slot || slot.assignedNodes({ flatten: true }).length === 0;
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

  private revealable(): boolean {
    return this.getAttribute('revealable') !== 'false';
  }

  private applyType(): void {
    this.input.type = this.revealed && this.revealable() ? 'text' : 'password';
  }

  private onToggle = (): void => {
    if (this.flag('disabled') || !this.revealable()) return;

    this.revealed = !this.revealed;
    this.revealBtn.setAttribute('aria-pressed', String(this.revealed));
    this.revealBtn.setAttribute('aria-label', this.revealed ? 'Hide password' : 'Show password');
    this.eye.innerHTML = this.revealed ? EYE_OFF : EYE_OPEN;
    playTick();

    if (prefersReducedMotion()) {
      this.applyType();
      return;
    }

    const fade = passwordRevealVars();
    const timeline = gsap.timeline();
    timeline
      .to(this.input, {
        opacity: 0.2,
        y: this.revealed ? -2 : 2,
        duration: 0.09,
        ease: 'power2.in',
      })
      .add(() => this.applyType())
      .to(this.input, {
        opacity: 1,
        y: 0,
        duration: fade.duration,
        ease: fade.ease,
      });

    gsap.fromTo(
      this.wave,
      { xPercent: -120, opacity: 0 },
      {
        xPercent: 220,
        opacity: 0.9,
        duration: PASSWORD_MASK_WAVE.sweepDuration,
        ease: 'power2.inOut',
        clearProps: 'opacity',
      },
    );

    const eye = passwordEyeVars();
    gsap.fromTo(
      this.eye,
      {
        scale: PASSWORD_EYE.pressScale,
        rotate: this.revealed ? -PASSWORD_EYE.rotate : PASSWORD_EYE.rotate,
      },
      { scale: 1, rotate: 0, duration: eye.duration, ease: eye.ease },
    );
  };

  protected sync(): void {
    if (!this.input) return;

    const label = this.getAttribute('label') ?? '';
    const placeholder = this.getAttribute('placeholder') ?? '';
    const error = this.getAttribute('error') ?? '';
    const helper = this.getAttribute('helper') ?? '';
    const disabled = this.flag('disabled');
    const value = this.getAttribute('value') ?? '';
    const revealable = this.revealable();

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    this.input.placeholder = placeholder;
    this.input.disabled = disabled;
    this.input.setAttribute('aria-invalid', String(error.length > 0));
    this.input.setAttribute('aria-label', label || 'Password');

    this.revealBtn.hidden = !revealable;
    this.revealBtn.disabled = disabled;
    if (!revealable && this.revealed) {
      this.revealed = false;
      this.revealBtn.setAttribute('aria-pressed', 'false');
      this.eye.innerHTML = EYE_OPEN;
    }
    this.applyType();

    this.control.toggleAttribute('data-error', error.length > 0);
    this.control.toggleAttribute('data-disabled', disabled);
    this.helperEl.toggleAttribute('data-error', error.length > 0);
    this.helperEl.textContent = error || helper;

    if (value !== this.lastValue) {
      if (this.root.activeElement !== this.input) {
        this.input.value = value;
      }
      this.lastValue = value;
    }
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
    this.lastValue = next;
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
    this.shakeTween?.kill();
  }
}

if (!customElements.get('fx-password-input')) {
  customElements.define('fx-password-input', FxPasswordInput);
}
