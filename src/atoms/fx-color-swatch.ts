import { gsap } from 'gsap';

import { playTick } from '../tokens/audio';
import { duration, prefersReducedMotion, springVars } from '../tokens/motion';
import { FxElement } from './base';

type SwatchSize = 'sm' | 'md' | 'lg';

const SIZES: readonly SwatchSize[] = ['sm', 'md', 'lg'];

const styles = `
  :host {
    --_size: 32px;

    display: inline-flex;
    vertical-align: middle;
  }

  :host([size="sm"]) { --_size: 24px; }
  :host([size="md"]) { --_size: 32px; }
  :host([size="lg"]) { --_size: 44px; }

  :host([hidden]) { display: none; }

  .control {
    position: relative;
    width: var(--_size);
    height: var(--_size);
    padding: 0;
    border: 0;
    border-radius: var(--fx-radius-pill, 999px);
    background: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .control:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
    border-radius: var(--fx-radius-sm, 6px);
  }

  .swatch {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: transparent;
    box-shadow:
      inset 0 0 0 1px rgba(0, 0, 0, 0.14),
      inset 0 0 0 1.5px rgba(255, 255, 255, 0.1);
  }

  .ring {
    position: absolute;
    inset: -4px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 2px solid var(--fx-accent, #5e6ad2);
    opacity: 0;
    transform: scale(0.86);
    pointer-events: none;
    will-change: transform, opacity;
  }

  :host([disabled]) .control {
    cursor: not-allowed;
    opacity: 0.45;
  }
`;

const content = `
  <button class="control" part="control" type="button">
    <span class="swatch" part="swatch" aria-hidden="true"></span>
    <span class="ring" part="ring" aria-hidden="true"></span>
  </button>
`;

export class FxColorSwatch extends FxElement {
  static get observedAttributes(): string[] {
    return ['color', 'label', 'size', 'selected', 'disabled'];
  }

  private control!: HTMLButtonElement;
  private swatch!: HTMLSpanElement;
  private ring!: HTMLSpanElement;
  private lastSelected = false;
  private didInit = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.control = this.query<HTMLButtonElement>('.control');
    this.swatch = this.query<HTMLSpanElement>('.swatch');
    this.ring = this.query<HTMLSpanElement>('.ring');

    this.control.addEventListener('click', this.onClick);
  }

  public get color(): string {
    return this.getAttribute('color') ?? '';
  }

  private safeSize(): SwatchSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as SwatchSize) ? (raw as SwatchSize) : 'md';
  }

  protected sync(): void {
    if (!this.control) return;

    const color = this.color;
    const label = this.getAttribute('label') ?? '';
    const selected = this.flag('selected');
    const disabled = this.flag('disabled');

    if (!this.hasAttribute('size') || !SIZES.includes(this.getAttribute('size') as SwatchSize)) {
      this.setAttribute('size', this.safeSize());
    }

    this.swatch.style.background = color || 'transparent';
    this.control.disabled = disabled;
    this.control.setAttribute('aria-label', label || (color ? `Color ${color}` : 'Color swatch'));
    this.control.setAttribute('aria-pressed', String(selected));
    this.control.setAttribute('aria-disabled', String(disabled));

    if (!this.didInit) {
      this.didInit = true;
      this.lastSelected = selected;
      this.renderRing(selected, false);
      return;
    }

    if (selected !== this.lastSelected) {
      this.lastSelected = selected;
      this.renderRing(selected, true);
    }
  }

  private renderRing(selected: boolean, animate: boolean): void {
    if (!animate || prefersReducedMotion()) {
      gsap.set(this.ring, { scale: selected ? 1 : 0.86, opacity: selected ? 1 : 0 });
      return;
    }

    const spring = springVars('snappy');
    gsap.to(this.ring, {
      scale: selected ? 1 : 0.86,
      opacity: selected ? 1 : 0,
      duration: selected ? spring.duration : duration('fast'),
      ease: selected ? spring.ease : 'power2.in',
      overwrite: 'auto',
    });
  }

  private onClick = (): void => {
    if (this.flag('disabled') || !this.color) return;

    if (!this.flag('selected')) this.setAttribute('selected', '');
    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { color: this.color },
        bubbles: true,
        composed: true,
      }),
    );
  };
}

if (!customElements.get('fx-color-swatch')) {
  customElements.define('fx-color-swatch', FxColorSwatch);
}
