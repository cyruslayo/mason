import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-icon';
import { prefersReducedMotion } from '../tokens/motion';
import { FEATURED_ICON_MOTION, featuredIconHoverVars } from '../tokens/motion-3x';

type Size = 'sm' | 'md' | 'lg' | 'xl';
type Variant = 'darkroom' | 'outline' | 'glass' | 'modern';
type Color = 'accent' | 'neutral' | 'success' | 'warning' | 'danger';

const SIZES: readonly Size[] = ['sm', 'md', 'lg', 'xl'];
const VARIANTS: readonly Variant[] = ['darkroom', 'outline', 'glass', 'modern'];
const COLORS: readonly Color[] = ['accent', 'neutral', 'success', 'warning', 'danger'];

const styles = `
  :host {
    --_box: 56px;
    --_icon: 26px;
    --_radius: var(--fx-radius-lg, 14px);
    --_tone: var(--fx-accent);
    --_tone-glow: var(--fx-accent-glow);

    display: inline-flex;
    vertical-align: middle;
  }

  :host([hidden]) { display: none; }

  :host([size="sm"]) { --_box: 40px; --_icon: 18px; --_radius: var(--fx-radius-md, 10px); }
  :host([size="md"]) { --_box: 56px; --_icon: 26px; --_radius: var(--fx-radius-lg, 14px); }
  :host([size="lg"]) { --_box: 72px; --_icon: 34px; --_radius: 18px; }
  :host([size="xl"]) { --_box: 96px; --_icon: 44px; --_radius: 22px; }

  :host([color="neutral"]) {
    --_tone: var(--fx-ink);
    --_tone-glow: color-mix(in srgb, var(--fx-ink) 22%, transparent);
  }
  :host([color="success"]) {
    --_tone: var(--fx-success);
    --_tone-glow: color-mix(in srgb, var(--fx-success) 32%, transparent);
  }
  :host([color="warning"]) {
    --_tone: color-mix(in srgb, #f5a623 72%, var(--fx-ink));
    --_tone-glow: color-mix(in srgb, #f5a623 34%, transparent);
  }
  :host([color="danger"]) {
    --_tone: var(--fx-danger);
    --_tone-glow: color-mix(in srgb, var(--fx-danger) 30%, transparent);
  }

  .box {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_box);
    height: var(--_box);
    border-radius: var(--_radius);
    color: var(--_tone);
    will-change: transform;
  }

  .box::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
    pointer-events: none;
    z-index: 1;
  }

  /* Darkroom — elevated near-black tile with an accent glow underneath. */
  :host([variant="darkroom"]) .box,
  :host(:not([variant])) .box {
    background:
      radial-gradient(
        120% 120% at 50% 0%,
        color-mix(in srgb, var(--_tone) 16%, transparent) 0%,
        transparent 62%
      ),
      var(--fx-surface-elevated);
    border: 1px solid var(--fx-border-strong);
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--_tone-glow) 40%, transparent),
      var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.15));
  }

  /* Outline — transparent with concentric subtle rings. */
  :host([variant="outline"]) .box {
    background: transparent;
    border: 1px solid color-mix(in srgb, var(--_tone) 42%, var(--fx-border-strong));
  }

  :host([variant="outline"]) .box::before {
    content: "";
    position: absolute;
    inset: -6px;
    border-radius: calc(var(--_radius) + 6px);
    border: 1px solid color-mix(in srgb, var(--_tone) 20%, transparent);
    pointer-events: none;
  }

  :host([variant="outline"]) .box::after {
    inset: 6px;
    border-radius: calc(var(--_radius) - 4px);
    border: 1px solid color-mix(in srgb, var(--_tone) 14%, transparent);
    box-shadow: none;
  }

  /* Glass — translucent blurred pane over whatever sits behind it. */
  :host([variant="glass"]) .box {
    background: color-mix(in srgb, var(--fx-surface-elevated) 55%, transparent);
    border: 1px solid var(--fx-border-strong);
    backdrop-filter: blur(10px) saturate(140%);
    -webkit-backdrop-filter: blur(10px) saturate(140%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }

  /* Modern — Precision Darkroom squircle with top-edge sheen + 1px hairline. */
  :host([variant="modern"]) .box {
    border-radius: 30%;
    background:
      linear-gradient(180deg, color-mix(in srgb, #fff 10%, transparent), transparent 46%),
      var(--fx-surface-elevated);
    border: 1px solid var(--fx-border);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.14),
      var(--fx-shadow-sm);
  }

  :host([variant="modern"]) .box::before {
    content: "";
    position: absolute;
    top: 1px;
    left: 12%;
    right: 12%;
    height: 1px;
    border-radius: var(--fx-radius-pill, 999px);
    background: color-mix(in srgb, var(--_tone) 70%, transparent);
    opacity: 0.7;
    pointer-events: none;
  }

  .glyph {
    position: relative;
    z-index: 2;
    width: var(--_icon);
    height: var(--_icon);
    color: var(--_tone);
  }

  .custom {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_icon);
    height: var(--_icon);
    color: var(--_tone);
  }

  .custom[hidden] { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .box { transition: none; }
  }
`;

const content = `
  <div class="box" part="box">
    <fx-icon class="glyph" part="icon" size="xl"></fx-icon>
    <span class="custom" part="custom" hidden><slot></slot></span>
  </div>
`;

export class FxFeaturedIcon extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['name', 'size', 'variant', 'color'];
  }

  private boxEl!: HTMLDivElement;
  private glyph!: HTMLElement;
  private customEl!: HTMLSpanElement;
  private slotEl!: HTMLSlotElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.boxEl = this.query<HTMLDivElement>('.box');
    this.glyph = this.query<HTMLElement>('.glyph');
    this.customEl = this.query<HTMLSpanElement>('.custom');
    this.slotEl = this.query<HTMLSlotElement>('slot');

    this.boxEl.addEventListener('pointerenter', this.onPointerEnter);
    this.boxEl.addEventListener('pointerleave', this.onPointerLeave);
    this.slotEl.addEventListener('slotchange', this.onSlotChange);
  }

  private safeSize(): Size {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as Size) ? (raw as Size) : 'md';
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'darkroom';
  }

  private safeColor(): Color {
    const raw = this.getAttribute('color');
    return COLORS.includes(raw as Color) ? (raw as Color) : 'accent';
  }

  private hasCustomContent(): boolean {
    return this.slotEl
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
  }

  protected sync(): void {
    if (!this.boxEl) return;

    const size = this.safeSize();
    if (this.getAttribute('size') !== size) setAttr(this, 'size', size);
    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) setAttr(this, 'variant', variant);
    const color = this.safeColor();
    if (this.getAttribute('color') !== color) setAttr(this, 'color', color);

    this.refreshContent();

    // Map the container size to an fx-icon size bucket so the glyph scales
    // with the box instead of staying at a fixed px.
    const iconSize = size === 'xl' ? 'xl' : size === 'lg' ? 'xl' : size === 'sm' ? 'md' : 'lg';
    this.glyph.setAttribute('size', iconSize);

    const name = this.getAttribute('name');
    if (name) {
      setAttr(this.glyph, 'name', name);
      this.glyph.hidden = false;
    } else if (!this.hasCustomContent()) {
      this.glyph.hidden = true;
    }
  }

  private refreshContent = (): void => {
    const custom = this.hasCustomContent();
    this.customEl.hidden = !custom;
    const name = this.getAttribute('name');
    this.glyph.hidden = custom ? true : name === null;
  };

  private onSlotChange = (): void => {
    this.refreshContent();
  };

  private onPointerEnter = (): void => {
    if (prefersReducedMotion()) return;
    const vars = featuredIconHoverVars();
    gsap.to(this.boxEl, {
      scale: FEATURED_ICON_MOTION.hoverScale,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onPointerLeave = (): void => {
    if (prefersReducedMotion()) return;
    const vars = featuredIconHoverVars();
    gsap.to(this.boxEl, {
      scale: 1,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.boxEl);
  }
}

if (!customElements.get('fx-featured-icon')) {
  customElements.define('fx-featured-icon', FxFeaturedIcon);
}
