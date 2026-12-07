import { gsap } from 'gsap';

import { prefersReducedMotion, springVars } from '../tokens/motion';
import { FxElement } from './base';
import './fx-icon';

type LinkVariant = 'default' | 'muted' | 'accent';
type LinkUnderline = 'hover' | 'always' | 'none';

const VARIANTS: readonly LinkVariant[] = ['default', 'muted', 'accent'];
const UNDERLINES: readonly LinkUnderline[] = ['hover', 'always', 'none'];

const styles = `
  :host {
    display: inline;
  }

  :host([hidden]) { display: none; }

  .anchor {
    position: relative;
    display: inline-flex;
    align-items: baseline;
    gap: 3px;
    max-width: 100%;
    color: var(--fx-ink);
    font: inherit;
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    border-radius: 3px;
  }

  :host([variant="muted"]) .anchor {
    color: var(--fx-ink-muted);
  }

  :host([variant="accent"]) .anchor {
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .text {
    display: inline;
  }

  .anchor::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -2px;
    height: 1px;
    background: currentColor;
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 220ms cubic-bezier(0.2, 0.9, 0.3, 1);
    pointer-events: none;
    opacity: 0.9;
  }

  .anchor:hover::after,
  .anchor:focus-visible::after {
    transform: scaleX(1);
  }

  :host([underline="always"]) .anchor::after {
    transform: scaleX(1);
  }

  :host([underline="none"]) .anchor::after {
    display: none;
  }

  .anchor:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .ext {
    display: inline-flex;
    align-self: center;
    will-change: transform;
    pointer-events: none;
  }

  :host(:not([external])) .ext {
    display: none;
  }
`;

const content = `
  <a class="anchor" part="anchor">
    <span class="text" part="text"><slot></slot></span>
    <fx-icon class="ext" part="icon" name="arrow-up-right" size="xs"></fx-icon>
  </a>
`;

export class FxLink extends FxElement {
  static readonly delegatesFocus: boolean = true;

  static get observedAttributes(): string[] {
    return ['href', 'external', 'variant', 'underline'];
  }

  private anchor!: HTMLAnchorElement;
  private icon!: HTMLElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.anchor = this.query<HTMLAnchorElement>('.anchor');
    this.icon = this.query<HTMLElement>('.ext');

    this.anchor.addEventListener('pointerenter', this.onPointerEnter);
    this.anchor.addEventListener('pointerleave', this.onPointerLeave);
    this.anchor.addEventListener('blur', this.onBlur);
  }

  protected sync(): void {
    if (!this.anchor) return;

    const href = this.getAttribute('href');
    if (href) this.anchor.setAttribute('href', href);
    else this.anchor.removeAttribute('href');

    const variant = this.getAttribute('variant');
    if (!VARIANTS.includes(variant as LinkVariant)) this.setAttribute('variant', 'default');

    const underline = this.getAttribute('underline');
    if (!UNDERLINES.includes(underline as LinkUnderline)) this.setAttribute('underline', 'hover');

    if (this.flag('external')) {
      this.anchor.setAttribute('target', '_blank');
      this.anchor.setAttribute('rel', 'noopener noreferrer');
    } else {
      this.anchor.removeAttribute('target');
      this.anchor.removeAttribute('rel');
      gsap.set(this.icon, { x: 0, y: 0 });
    }
  }

  private onPointerEnter = (): void => {
    if (!this.flag('external') || prefersReducedMotion()) return;
    const vars = springVars('snappy');
    gsap.to(this.icon, {
      x: 2,
      y: -2,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onPointerLeave = (): void => {
    if (!this.flag('external') || prefersReducedMotion()) return;
    const vars = springVars('snappy');
    gsap.to(this.icon, {
      x: 0,
      y: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onBlur = (): void => {
    gsap.to(this.icon, { x: 0, y: 0, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
  };
}

if (!customElements.get('fx-link')) {
  customElements.define('fx-link', FxLink);
}
