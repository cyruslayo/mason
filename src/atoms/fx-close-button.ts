import { gsap } from 'gsap';

import { playTick } from '../tokens/audio';
import {
  MOTION,
  duration,
  prefersReducedMotion,
  springVars,
} from '../tokens/motion';
import { FxElement } from './base';
import './fx-icon';

type CloseSize = 'sm' | 'md' | 'lg';

const SIZES: readonly CloseSize[] = ['sm', 'md', 'lg'];

const styles = `
  :host {
    /* Public hit-target token. Falls back to the per-size internal default so
       consumer overrides of --fx-close-size always win. */
    --_size: 34px;
    --_icon: 16px;

    display: inline-flex;
    vertical-align: middle;
  }

  :host([size="sm"]) { --_size: 28px; --_icon: 14px; }
  :host([size="md"]) { --_size: 34px; --_icon: 16px; }
  :host([size="lg"]) { --_size: 40px; --_icon: 20px; }

  /* Comfortable 44px touch target on coarse pointers (phones/tablets). */
  @media (pointer: coarse) {
    :host,
    :host([size="sm"]),
    :host([size="md"]),
    :host([size="lg"]) {
      --_size: 44px;
    }
  }

  :host([hidden]) { display: none; }

  .button {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--fx-close-size, var(--_size));
    height: var(--fx-close-size, var(--_size));
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid transparent;
    background: transparent;
    color: var(--fx-ink-muted);
    -webkit-tap-highlight-color: transparent;
    will-change: transform;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      color 160ms ease,
      box-shadow 160ms ease;
  }

  .button:hover:not(:disabled) {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .button:focus-visible {
    box-shadow: var(--fx-ring);
    color: var(--fx-ink);
  }

  :host([disabled]) .button {
    cursor: not-allowed;
    opacity: 0.45;
    background: transparent;
    color: var(--fx-ink-muted);
  }

  .icon {
    display: block;
    will-change: transform;
  }
`;

const content = `
  <button class="button" part="button" type="button">
    <fx-icon class="icon" part="icon" name="close" size="md"></fx-icon>
  </button>
`;

export class FxCloseButton extends FxElement {
  static get observedAttributes(): string[] {
    return ['label', 'size', 'disabled'];
  }

  private button!: HTMLButtonElement;
  private icon!: HTMLElement;
  private hovered = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.button = this.query<HTMLButtonElement>('.button');
    this.icon = this.query<HTMLElement>('.icon');

    this.button.addEventListener('pointerenter', this.onPointerEnter);
    this.button.addEventListener('pointerleave', this.onPointerLeave);
    this.button.addEventListener('pointerdown', this.onPointerDown);
    this.button.addEventListener('keydown', this.onKeyDown);
    this.button.addEventListener('click', this.onClick);
    this.button.addEventListener('blur', this.onBlur);

    this.setAttribute('size', this.safeSize());
  }

  private safeSize(): CloseSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as CloseSize) ? (raw as CloseSize) : 'md';
  }

  private iconSize(): 'sm' | 'md' | 'lg' {
    const size = this.safeSize();
    if (size === 'sm') return 'sm';
    if (size === 'lg') return 'lg';
    return 'md';
  }

  protected sync(): void {
    if (!this.button) return;

    const label = this.getAttribute('label') ?? 'Close';
    const disabled = this.flag('disabled');

    this.button.disabled = disabled;
    this.button.setAttribute('aria-label', label);
    this.icon.setAttribute('size', this.iconSize());

    if (disabled) {
      this.hovered = false;
      gsap.set(this.icon, { rotate: 0 });
      gsap.set(this.button, { scale: 1 });
    }
  }

  private onPointerEnter = (): void => {
    if (this.flag('disabled')) return;
    this.hovered = true;
    if (!prefersReducedMotion()) {
      const vars = springVars('snappy');
      gsap.to(this.icon, {
        rotate: 90,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      });
    }
  };

  private onPointerLeave = (): void => {
    this.hovered = false;
    if (prefersReducedMotion()) {
      gsap.set(this.icon, { rotate: 0 });
      return;
    }
    const vars = springVars('snappy');
    gsap.to(this.icon, {
      rotate: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onPointerDown = (): void => {
    if (this.flag('disabled')) return;
    this.press();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled') || event.repeat) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // The native button owns activation; only mirror the visual press.
    this.press();
  };

  private onBlur = (): void => {
    this.hovered = false;
    gsap.set(this.button, { scale: 1 });
  };

  private onClick = (): void => {
    if (this.flag('disabled')) return;
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-close', {
        bubbles: true,
        composed: true,
      }),
    );
  };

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

if (!customElements.get('fx-close-button')) {
  customElements.define('fx-close-button', FxCloseButton);
}
