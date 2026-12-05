import { gsap } from 'gsap';

import { playError, playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  OTP_DIGIT_POP,
  OTP_FOCUS_HOP,
  OTP_PASTE_STAGGER,
  otpDigitVars,
  otpFocusVars,
} from '../tokens/motion-2d';
import { FxElement } from './base';
import { fieldStyles, nextUid, setAttr, shakeElement } from './form-utils';

type OtpType = 'numeric' | 'alphanumeric';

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
    justify-content: center;
    padding: 10px;
  }

  .otp {
    position: relative;
    display: inline-flex;
    width: 100%;
    justify-content: center;
    will-change: transform;
  }

  .cubes {
    display: flex;
    gap: 8px;
    width: 100%;
    justify-content: center;
  }

  .cube {
    flex: 0 1 48px;
    min-width: 0;
    width: 48px;
    height: 52px;
    padding: 0;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    text-align: center;
    caret-color: var(--fx-accent);
    outline: none;
    will-change: transform;
    transition: border-color 140ms ease, background-color 140ms ease;
    -webkit-tap-highlight-color: transparent;
  }

  .cube::selection {
    background: var(--fx-accent-glow);
  }

  .cube:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .highlight {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: 48px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1.5px solid var(--fx-accent);
    box-shadow: var(--fx-ring);
    opacity: 0;
    pointer-events: none;
    z-index: 2;
    will-change: transform, width, opacity;
  }
`;

const content = `
  <div class="field" part="field">
    <label class="label" part="label"></label>
    <div class="control" part="control">
      <div class="otp" part="otp">
        <span class="highlight" part="highlight" aria-hidden="true"></span>
        <div class="cubes" part="cubes"></div>
      </div>
    </div>
    <span class="helper" part="helper" aria-live="polite"></span>
  </div>
`;

export class FxOtpInput extends FxElement {
  static get observedAttributes(): string[] {
    return ['length', 'value', 'type', 'disabled', 'error', 'label'];
  }

  private field!: HTMLDivElement;
  private labelEl!: HTMLLabelElement;
  private control!: HTMLDivElement;
  private otp!: HTMLDivElement;
  private highlight!: HTMLSpanElement;
  private cubesWrap!: HTMLDivElement;
  private helperEl!: HTMLSpanElement;
  private labelId = '';
  private cubes: HTMLInputElement[] = [];
  private builtLength = 0;
  private lastValue = '';
  private wasComplete = false;
  private forceApply = false;
  private focusedIndex = -1;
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
    this.otp = this.query<HTMLDivElement>('.otp');
    this.highlight = this.query<HTMLSpanElement>('.highlight');
    this.cubesWrap = this.query<HTMLDivElement>('.cubes');
    this.helperEl = this.query<HTMLSpanElement>('.helper');

    this.labelId = nextUid('fx-otp-label');
    this.labelEl.id = this.labelId;

    this.buildCubes(this.lengthAttr());
    this.control.addEventListener('focusout', this.onFocusOut);

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => this.reposition(false));
      observer.observe(this.otp);
    }
  }

  public triggerError(message?: string): void {
    if (message !== undefined) {
      setAttr(this, 'error', message);
    } else if (!this.getAttribute('error')) {
      setAttr(this, 'error', 'Something went wrong');
    }
    this.shakeTween = shakeElement(this.otp);
    playError();
  }

  public focusInput(): void {
    const target = this.cubes.find((cube) => !cube.value) ?? this.cubes[0];
    target?.focus();
  }

  public get value(): string {
    return this.readValue();
  }

  public set value(next: string) {
    this.setAttribute('value', next);
  }

  private lengthAttr(): number {
    const raw = Number(this.getAttribute('length'));
    if (!Number.isFinite(raw) || raw <= 0) return 6;
    return Math.min(12, Math.floor(raw));
  }

  private typeAttr(): OtpType {
    return this.getAttribute('type') === 'alphanumeric' ? 'alphanumeric' : 'numeric';
  }

  private sanitize(text: string): string {
    const mode = this.typeAttr();
    let out = '';
    for (const char of text) {
      if (mode === 'numeric') {
        if (/\d/.test(char)) out += char;
      } else if (/[a-z0-9]/i.test(char)) {
        out += char.toUpperCase();
      }
    }
    return out;
  }

  private readValue(): string {
    return this.cubes.map((cube) => cube.value).join('');
  }

  private isComplete(): boolean {
    return this.cubes.length > 0 && this.cubes.every((cube) => cube.value.length > 0);
  }

  private buildCubes(length: number): void {
    this.cubesWrap.innerHTML = '';
    this.cubes = [];

    for (let index = 0; index < length; index += 1) {
      const cube = document.createElement('input');
      cube.className = 'cube';
      cube.type = 'text';
      cube.inputMode = this.typeAttr() === 'numeric' ? 'numeric' : 'text';
      cube.maxLength = 1;
      cube.autocomplete = index === 0 ? 'one-time-code' : 'off';
      cube.setAttribute('aria-label', `Digit ${index + 1} of ${length}`);
      cube.setAttribute('aria-describedby', this.labelId);

      cube.addEventListener('input', () => this.onCubeInput(index));
      cube.addEventListener('keydown', (event) => this.onCubeKeyDown(index, event));
      cube.addEventListener('focus', () => this.onCubeFocus(index));
      cube.addEventListener('paste', (event) => this.onPaste(event, index));

      this.cubesWrap.append(cube);
      this.cubes.push(cube);
    }

    this.builtLength = length;
    this.lastValue = '';
    this.wasComplete = false;
    this.forceApply = true;
    this.focusedIndex = -1;
    gsap.set(this.highlight, { opacity: 0 });
  }

  private applyValue(raw: string): void {
    const chars = this.sanitize(raw).slice(0, this.cubes.length).split('');
    for (let index = 0; index < this.cubes.length; index += 1) {
      this.cubes[index].value = chars[index] ?? '';
    }
  }

  private commitValue(): void {
    const value = this.readValue();
    this.lastValue = value;
    if (this.getAttribute('value') !== value) {
      this.setAttribute('value', value);
    }

    this.dispatchEvent(
      new CustomEvent('fx-input', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );

    const complete = this.isComplete();
    if (complete && !this.wasComplete) {
      this.dispatchEvent(
        new CustomEvent('fx-complete', {
          detail: { value },
          bubbles: true,
          composed: true,
        }),
      );
    }
    this.wasComplete = complete;
  }

  private popCube(cube: HTMLInputElement, delay = 0): void {
    if (prefersReducedMotion()) return;
    const vars = otpDigitVars();
    gsap.fromTo(
      cube,
      { scale: OTP_DIGIT_POP.scaleFrom },
      {
        scale: 1,
        duration: vars.duration,
        delay,
        ease: vars.ease,
        overwrite: 'auto',
      },
    );
  }

  private onCubeInput(index: number): void {
    const cube = this.cubes[index];
    const raw = this.sanitize(cube.value);
    const char = raw.slice(-1);
    cube.value = char;

    if (!char) {
      this.commitValue();
      return;
    }

    playTick();
    this.popCube(cube);

    if (index < this.cubes.length - 1) {
      this.cubes[index + 1].focus();
    }
    this.commitValue();
  }

  private onCubeKeyDown(index: number, event: KeyboardEvent): void {
    if (this.flag('disabled')) return;

    switch (event.key) {
      case 'Backspace': {
        event.preventDefault();
        const cube = this.cubes[index];
        if (cube.value) {
          cube.value = '';
          this.commitValue();
        } else if (index > 0) {
          this.cubes[index - 1].value = '';
          this.cubes[index - 1].focus();
          this.commitValue();
        }
        return;
      }
      case 'Delete': {
        event.preventDefault();
        this.cubes[index].value = '';
        this.commitValue();
        return;
      }
      case 'ArrowLeft': {
        event.preventDefault();
        this.cubes[Math.max(0, index - 1)]?.focus();
        return;
      }
      case 'ArrowRight': {
        event.preventDefault();
        this.cubes[Math.min(this.cubes.length - 1, index + 1)]?.focus();
        return;
      }
      case 'Home': {
        event.preventDefault();
        this.cubes[0]?.focus();
        return;
      }
      case 'End': {
        event.preventDefault();
        this.cubes[this.cubes.length - 1]?.focus();
        return;
      }
      default:
        return;
    }
  }

  private onPaste(event: ClipboardEvent, index: number): void {
    event.preventDefault();
    const pasted = this.sanitize(event.clipboardData?.getData('text') ?? '');
    if (!pasted) return;

    const length = this.cubes.length;
    const start = pasted.length >= length ? 0 : index;

    for (let offset = 0; offset < pasted.length && start + offset < length; offset += 1) {
      const cube = this.cubes[start + offset];
      cube.value = pasted[offset];
      this.popCube(cube, offset * OTP_PASTE_STAGGER);
    }

    const nextFocus = Math.min(start + pasted.length, length - 1);
    this.cubes[nextFocus]?.focus();
    playTick();
    this.commitValue();
  }

  private onCubeFocus(index: number): void {
    this.focusedIndex = index;
    this.control.setAttribute('data-focused', '');
    this.field.setAttribute('data-focused', '');
    this.reposition(true);
  }

  private onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && this.otp.contains(next)) return;
    this.focusedIndex = -1;
    this.control.removeAttribute('data-focused');
    this.field.removeAttribute('data-focused');
    gsap.to(this.highlight, {
      opacity: 0,
      duration: prefersReducedMotion() ? 0.001 : 0.12,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  private reposition(animate: boolean): void {
    const index = this.focusedIndex;
    const cube = this.cubes[index];
    if (!cube) return;

    const otpRect = this.otp.getBoundingClientRect();
    const cubeRect = cube.getBoundingClientRect();
    const x = cubeRect.left - otpRect.left;
    const width = cubeRect.width;

    if (!animate || prefersReducedMotion()) {
      gsap.set(this.highlight, { x, width, opacity: 1 });
      return;
    }

    const focusVars = otpFocusVars();
    gsap.to(this.highlight, {
      x,
      width,
      opacity: 1,
      duration: focusVars.duration,
      ease: focusVars.ease,
      overwrite: 'auto',
    });
    gsap.fromTo(
      this.highlight,
      { y: OTP_FOCUS_HOP.lift },
      { y: 0, duration: 0.22, ease: 'power2.out', overwrite: false },
    );
  }

  protected sync(): void {
    if (!this.cubesWrap) return;

    const length = this.lengthAttr();
    if (length !== this.builtLength) {
      this.buildCubes(length);
    }

    const label = this.getAttribute('label') ?? '';
    const error = this.getAttribute('error') ?? '';
    const disabled = this.flag('disabled');
    const raw = this.getAttribute('value') ?? '';
    const mode = this.typeAttr();

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    for (const cube of this.cubes) {
      cube.disabled = disabled;
      cube.inputMode = mode === 'numeric' ? 'numeric' : 'text';
      cube.setAttribute('aria-invalid', String(error.length > 0));
    }

    this.control.toggleAttribute('data-error', error.length > 0);
    this.control.toggleAttribute('data-disabled', disabled);
    this.helperEl.toggleAttribute('data-error', error.length > 0);
    this.helperEl.textContent = error;

    if (this.forceApply || raw !== this.lastValue) {
      this.applyValue(raw);
      this.lastValue = raw;
      this.forceApply = false;
      this.wasComplete = this.isComplete();
    }
  }

  disconnectedCallback(): void {
    this.shakeTween?.kill();
    gsap.killTweensOf(this.highlight);
  }
}

if (!customElements.get('fx-otp-input')) {
  customElements.define('fx-otp-input', FxOtpInput);
}
