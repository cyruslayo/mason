import { gsap } from 'gsap';

import { playTick } from '../tokens/audio';
import {
  MOTION,
  duration,
  prefersReducedMotion,
  springVars,
} from '../tokens/motion';
import { FxElement } from './base';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';
type ButtonShape = 'square' | 'circle';

const VARIANTS: readonly ButtonVariant[] = ['primary', 'secondary', 'ghost'];
const SIZES: readonly ButtonSize[] = ['sm', 'md', 'lg'];
const SHAPES: readonly ButtonShape[] = ['square', 'circle'];

const styles = `
  :host {
    --_size: 34px;

    display: inline-flex;
    vertical-align: middle;
  }

  :host([size="sm"]) { --_size: 28px; }
  :host([size="md"]) { --_size: 34px; }
  :host([size="lg"]) { --_size: 40px; }

  :host([hidden]) { display: none; }

  .button {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_size);
    height: var(--_size);
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid transparent;
    color: var(--fx-ink);
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    will-change: transform;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      color 160ms ease,
      box-shadow 160ms ease;
  }

  :host([shape="circle"]) .button {
    border-radius: var(--fx-radius-pill, 999px);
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

  :host([variant="primary"]) .button:hover:not(:disabled) {
    background: color-mix(in srgb, var(--fx-accent) 88%, var(--fx-ink) 4%);
  }

  :host([variant="secondary"]) .button {
    background: var(--fx-surface-elevated);
    border-color: var(--fx-border-strong);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.14));
  }

  :host([variant="secondary"]) .button:hover:not(:disabled) {
    background: var(--fx-surface-hover);
  }

  :host([variant="ghost"]) .button {
    background: transparent;
  }

  :host([variant="ghost"]) .button::after {
    display: none;
  }

  :host([variant="ghost"]) .button:hover:not(:disabled) {
    background: var(--fx-highlight);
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

  :host([loading]) .button {
    cursor: progress;
  }

  :host([loading]) .content {
    opacity: 0.35;
  }

  .content {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: opacity 160ms ease;
  }

  .content[hidden] {
    display: none;
  }

  ::slotted(*) {
    display: inline-flex;
  }

  .spinner {
    position: absolute;
    width: 42%;
    height: 42%;
    border-radius: var(--fx-radius-pill, 999px);
    border: 2px solid currentColor;
    border-right-color: transparent;
    animation: fx-icon-button-spin 0.8s linear infinite;
  }

  .spinner[hidden] {
    display: none;
  }

  @keyframes fx-icon-button-spin {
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
    <span class="content" part="content"><slot></slot></span>
  </button>
`;

export class FxIconButton extends FxElement {
  static get observedAttributes(): string[] {
    return ['label', 'variant', 'size', 'shape', 'magnetic', 'disabled', 'loading', 'aria-pressed'];
  }

  private button!: HTMLButtonElement;
  private spinner!: HTMLSpanElement;
  private contentEl!: HTMLSpanElement;
  private quickX: ((value: number) => void) | null = null;
  private quickY: ((value: number) => void) | null = null;
  private hovered = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.button = this.query<HTMLButtonElement>('.button');
    this.spinner = this.query<HTMLSpanElement>('.spinner');
    this.contentEl = this.query<HTMLSpanElement>('.content');

    this.button.addEventListener('pointerenter', this.onPointerEnter);
    this.button.addEventListener('pointermove', this.onPointerMove);
    this.button.addEventListener('pointerleave', this.onPointerLeave);
    this.button.addEventListener('pointerdown', this.onPointerDown);
    this.button.addEventListener('keydown', this.onKeyDown);
    this.button.addEventListener('click', this.onClick);
    this.button.addEventListener('blur', this.onBlur);

    this.setAttribute('variant', this.safeVariant());
    this.setAttribute('size', this.safeSize());
    this.setAttribute('shape', this.safeShape());
  }

  disconnectedCallback(): void {
    this.quickX = null;
    this.quickY = null;
  }

  private safeVariant(): ButtonVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as ButtonVariant) ? (raw as ButtonVariant) : 'ghost';
  }

  private safeSize(): ButtonSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as ButtonSize) ? (raw as ButtonSize) : 'md';
  }

  private safeShape(): ButtonShape {
    const raw = this.getAttribute('shape');
    return SHAPES.includes(raw as ButtonShape) ? (raw as ButtonShape) : 'square';
  }

  protected sync(): void {
    if (!this.button) return;

    const disabled = this.flag('disabled');
    const loading = this.flag('loading');
    const inert = disabled || loading;
    const label = this.getAttribute('label') ?? '';

    this.button.disabled = inert;
    this.button.setAttribute('aria-busy', String(loading));
    this.button.dataset.variant = this.safeVariant();

    if (label) this.button.setAttribute('aria-label', label);
    else this.button.removeAttribute('aria-label');

    const pressed = this.getAttribute('aria-pressed');
    if (pressed !== null) this.button.setAttribute('aria-pressed', pressed);
    else this.button.removeAttribute('aria-pressed');

    this.spinner.hidden = !loading;
    this.contentEl.hidden = loading;

    if (inert) {
      this.hovered = false;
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

  private isInert(): boolean {
    return this.flag('disabled') || this.flag('loading');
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
    if (this.isInert() || !this.flag('magnetic') || !this.hovered) return;
    if (prefersReducedMotion()) return;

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
    this.press();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.isInert() || event.repeat) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // Native <button> still emits `click`; never preventDefault here.
    this.press();
  };

  private onClick = (): void => {
    if (this.isInert()) return;
    playTick();
  };

  private onBlur = (): void => {
    this.hovered = false;
    gsap.to(this.button, {
      x: 0,
      y: 0,
      scale: 1,
      duration: duration('fast'),
      overwrite: 'auto',
    });
  };

  /** Self-rebounding press: 1.03 → 0.95 @ 0.08s → 1.03 @ 0.34s. */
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
      .timeline({ defaults: { overwrite: 'auto' } })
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
}

if (!customElements.get('fx-icon-button')) {
  customElements.define('fx-icon-button', FxIconButton);
}
