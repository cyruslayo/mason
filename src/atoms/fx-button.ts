import { gsap } from 'gsap';

import { playTick } from '../tokens/audio';
import {
  MOTION,
  duration,
  prefersReducedMotion,
  springVars,
} from '../tokens/motion';
import { FxElement } from './base';

/** Visual variants. `danger` is the destructive-action companion to `primary`. */
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: readonly ButtonVariant[] = ['primary', 'secondary', 'ghost', 'danger'];
const SIZES: readonly ButtonSize[] = ['sm', 'md', 'lg'];

const styles = `
  :host {
    --_height: 40px;
    --_padding: 0 16px;
    --_font-size: var(--fx-text-md, 0.9375rem);

    display: inline-flex;
    vertical-align: middle;
  }

  :host([size="sm"]) {
    --_height: 32px;
    --_padding: 0 12px;
    --_font-size: var(--fx-text-sm, 0.8125rem);
  }

  :host([size="lg"]) {
    --_height: 48px;
    --_padding: 0 22px;
    --_font-size: var(--fx-text-lg, 1.125rem);
  }

  :host([hidden]) {
    display: none;
  }

  .button {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: max-content;
    height: var(--_height);
    padding: var(--_padding);
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid transparent;
    font-size: var(--_font-size);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    line-height: 1;
    white-space: nowrap;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    will-change: transform;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      color 160ms ease,
      box-shadow 160ms ease;
  }

  .button::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--fx-sheen);
    opacity: 0.85;
    pointer-events: none;
    z-index: -1;
  }

  .button::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
    pointer-events: none;
  }

  :host([variant="primary"]) .button {
    background: var(--fx-accent);
    color: var(--fx-on-accent);
    box-shadow:
      var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18)),
      inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }

  :host([variant="secondary"]) .button {
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    border-color: var(--fx-border-strong);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.14));
  }

  :host([variant="secondary"]) .button::before {
    opacity: 0.35;
  }

  :host([variant="secondary"]) .button:hover:not(:disabled) {
    background: var(--fx-surface-hover);
  }

  :host([variant="ghost"]) .button {
    background: transparent;
    color: var(--fx-ink);
  }

  :host([variant="ghost"]) .button::before,
  :host([variant="ghost"]) .button::after {
    display: none;
  }

  :host([variant="ghost"]) .button:hover:not(:disabled) {
    background: var(--fx-highlight);
  }

  :host([variant="danger"]) .button {
    background: var(--fx-danger);
    color: var(--fx-on-danger, #111214);
    box-shadow:
      var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18)),
      inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }

  :host([variant="danger"]) .button:hover:not(:disabled) {
    /* Lift the fill on hover so dark ink keeps >= 4.5:1 contrast. */
    background: color-mix(in srgb, var(--fx-danger) 88%, #ffffff);
    color: var(--fx-on-danger, #111214);
  }

  :host([variant="primary"]) .button:focus-visible {
    box-shadow:
      var(--fx-ring),
      var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18)),
      inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }

  :host([variant="secondary"]) .button:focus-visible {
    box-shadow:
      var(--fx-ring),
      var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.14));
  }

  :host([variant="danger"]) .button:focus-visible {
    box-shadow:
      var(--fx-ring),
      var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18)),
      inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }

  :host([variant="ghost"]) .button:focus-visible,
  .button:focus-visible {
    box-shadow: var(--fx-ring);
  }

  :host([disabled]) .button {
    cursor: not-allowed;
    opacity: 0.45;
    background: var(--fx-surface-hover);
    color: var(--fx-ink-muted);
    border-color: var(--fx-border);
    box-shadow: none;
  }

  :host([disabled]) .button::before {
    display: none;
  }

  /* Loading stays at full strength: it is busy, not unavailable. */
  :host([loading]) .button {
    cursor: progress;
  }

  .label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: opacity 160ms ease, filter 160ms ease;
  }

  .label[data-loading] {
    opacity: 0.4;
    filter: blur(0.4px);
    pointer-events: none;
  }

  .spinner {
    width: 1em;
    height: 1em;
    flex: none;
    border-radius: var(--fx-radius-pill, 999px);
    border: 2px solid currentColor;
    border-right-color: transparent;
    animation: fx-button-spin 0.8s linear infinite;
  }

  .spinner[hidden] {
    display: none;
  }

  @keyframes fx-button-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation-duration: 1.6s;
    }
  }
`;

const content = `
  <button class="button" part="button" type="button">
    <span class="spinner" part="spinner" aria-hidden="true" hidden></span>
    <span class="label" part="label"><slot></slot></span>
  </button>
`;

export class FxButton extends FxElement {
  static get observedAttributes(): string[] {
    return ['variant', 'size', 'magnetic', 'disabled', 'loading'];
  }

  private button!: HTMLButtonElement;
  private spinner!: HTMLSpanElement;
  private labelEl!: HTMLSpanElement;
  private quickX: ((value: number) => void) | null = null;
  private quickY: ((value: number) => void) | null = null;
  private hovered = false;
  private pressed = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.button = this.query<HTMLButtonElement>('.button');
    this.spinner = this.query<HTMLSpanElement>('.spinner');
    this.labelEl = this.query<HTMLSpanElement>('.label');

    this.button.addEventListener('pointerenter', this.onPointerEnter);
    this.button.addEventListener('pointermove', this.onPointerMove);
    this.button.addEventListener('pointerleave', this.onPointerLeave);
    this.button.addEventListener('pointerdown', this.onPointerDown);
    this.button.addEventListener('pointerup', this.onPointerUp);
    this.button.addEventListener('click', this.onClick);
    this.button.addEventListener('keydown', this.onKeyDown);
    this.button.addEventListener('keyup', this.onKeyUp);
    this.button.addEventListener('blur', this.onBlur);
    // A programmatic `host.click()` bypasses the internal button; block it too
    // so a loading button can never double-submit.
    this.addEventListener('click', this.onHostClick, true);

    this.setAttribute('variant', this.safeVariant());
    this.setAttribute('size', this.safeSize());
  }

  disconnectedCallback(): void {
    this.quickX = null;
    this.quickY = null;
  }

  private safeVariant(): ButtonVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as ButtonVariant)
      ? (raw as ButtonVariant)
      : 'primary';
  }

  public get disabled(): boolean {
    return this.flag('disabled');
  }

  public set disabled(next: boolean) {
    this.toggleAttribute('disabled', next);
  }

  /**
   * Reflected busy state. Loading keeps the button focusable (no native
   * `disabled`) and blocks activation until it flips back to false.
   */
  public get loading(): boolean {
    return this.flag('loading');
  }

  public set loading(next: boolean) {
    this.toggleAttribute('loading', next);
  }

  private safeSize(): ButtonSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as ButtonSize) ? (raw as ButtonSize) : 'md';
  }

  protected sync(): void {
    if (!this.button) return;

    const disabled = this.flag('disabled');
    const loading = this.flag('loading');
    const inert = disabled || loading;

    // Loading must stay focusable: native `disabled` would eject keyboard focus
    // to <body> mid-save. Only a genuine `disabled` uses the native attribute.
    this.button.disabled = disabled;
    this.button.setAttribute('aria-busy', String(loading));
    this.button.setAttribute('aria-disabled', String(inert));
    this.button.dataset.variant = this.safeVariant();

    this.spinner.hidden = !loading;
    this.labelEl.toggleAttribute('data-loading', loading);

    if (inert) {
      this.hovered = false;
      this.pressed = false;
      gsap.to(this.button, {
        x: 0,
        y: 0,
        scale: 1,
        duration: duration('fast'),
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }

  private ensureQuickTo(): void {
    if (this.quickX && this.quickY) return;
    if (prefersReducedMotion()) return;
    this.quickX = gsap.quickTo(this.button, 'x', {
      duration: duration('fast'),
      ease: 'power3.out',
    }) as (value: number) => void;
    this.quickY = gsap.quickTo(this.button, 'y', {
      duration: duration('fast'),
      ease: 'power3.out',
    }) as (value: number) => void;
  }

  private onPointerEnter = (): void => {
    if (this.isInert()) return;
    this.hovered = true;
    const vars = springVars('snappy');
    gsap.to(this.button, {
      scale: MOTION.hoverScale,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
    if (this.flag('magnetic')) this.ensureQuickTo();
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (this.isInert() || !this.flag('magnetic') || this.pressed) return;
    if (prefersReducedMotion() || !this.hovered) return;

    this.ensureQuickTo();
    if (!this.quickX || !this.quickY) return;

    const rect = this.button.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);

    this.quickX(offsetX * MOTION.magneticStrength * 0.8);
    this.quickY(offsetY * MOTION.magneticStrength * 0.8);
  };

  private onPointerLeave = (): void => {
    this.hovered = false;
    this.pressed = false;
    gsap.to(this.button, {
      x: 0,
      y: 0,
      scale: 1,
      duration: duration('normal'),
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  private onPointerDown = (): void => {
    if (this.isInert()) return;
    this.pressed = true;
    this.press();
  };

  private onPointerUp = (): void => {
    this.pressed = false;
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('loading') && !this.flag('disabled')) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    if (this.isInert()) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.repeat) return;
    // Do not preventDefault: the native <button> still needs to emit `click`.
    this.pressed = true;
    this.press();
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    if (this.flag('loading') && !this.flag('disabled')) {
      if (event.key === 'Enter' || event.key === ' ') {
        // Space synthesises its click on keyup; kill it before it escapes.
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    this.pressed = false;
  };

  private onClick = (event: MouseEvent): void => {
    if (this.flag('loading') && !this.flag('disabled')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (this.isInert()) return;
    playTick();
  };

  private onHostClick = (event: MouseEvent): void => {
    if (!(this.flag('loading') && !this.flag('disabled'))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  private onBlur = (): void => {
    this.hovered = false;
    this.pressed = false;
    gsap.to(this.button, {
      x: 0,
      y: 0,
      scale: 1,
      duration: duration('fast'),
      overwrite: 'auto',
    });
  };

  /**
   * The reference press animation is one self-rebounding clip:
   * `1.03 → 0.95 @ 0.08s → 1.03 @ 0.34s` (button.exode, "Button press").
   */
  private press(): void {
    const rest = this.hovered ? MOTION.hoverScale : 1;

    if (prefersReducedMotion()) {
      gsap.to(this.button, {
        scale: MOTION.pressScale,
        duration: duration('instant'),
        yoyo: true,
        repeat: 1,
        ease: 'none',
        overwrite: 'auto',
        onComplete: () => gsap.set(this.button, { scale: rest }),
      });
      return;
    }

    const vars = springVars('snappy');
    gsap
      .timeline({
        defaults: { overwrite: 'auto' },
        onComplete: () => {
          this.pressed = false;
        },
      })
      .to(this.button, {
        scale: MOTION.pressScale,
        duration: duration('instant'),
        ease: 'power2.out',
      })
      .to(this.button, {
        scale: rest,
        duration: vars.duration,
        ease: vars.ease,
      });
  }

  private isInert(): boolean {
    return this.flag('disabled') || this.flag('loading');
  }
}

if (!customElements.get('fx-button')) {
  customElements.define('fx-button', FxButton);
}
