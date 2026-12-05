import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playSuccess, playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  RATING_MOTION,
  ratingOffVars,
  ratingOnOpacityVars,
  ratingOnRotationVars,
  ratingOnScaleVars,
} from '../tokens/motion-3a';

type RatingSize = 'sm' | 'md' | 'lg';

const SIZES: readonly RatingSize[] = ['sm', 'md', 'lg'];

const STAR_PATH =
  'M0 -12.5 L3.75 -4.38 L12.5 -3.75 L5.75 2 L7.75 10.75 L0 6.13 L-7.75 10.75 L-5.75 2 L-12.5 -3.75 L-3.75 -4.38 Z';

const STAR_MARKUP = `
  <svg class="ghost" viewBox="-15 -15 30 30" aria-hidden="true" focusable="false">
    <path d="${STAR_PATH}"></path>
  </svg>
  <svg class="on" viewBox="-15 -15 30 30" aria-hidden="true" focusable="false">
    <path d="${STAR_PATH}"></path>
  </svg>
`;

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  .star {
    --_s: 28px;

    position: relative;
    display: grid;
    place-items: center;
    width: var(--_s);
    height: var(--_s);
    padding: 0;
    border-radius: var(--fx-radius-sm, 6px);
    background: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    line-height: 0;
    will-change: transform;
  }

  .star svg {
    grid-area: 1 / 1;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .ghost {
    opacity: 0.14;
  }

  .ghost path {
    fill: var(--fx-ink);
  }

  .on {
    opacity: 0;
    transform: scale(0.5);
    transform-box: fill-box;
    transform-origin: center;
    will-change: transform, opacity;
  }

  .on path {
    fill: var(--fx-accent);
  }

  .star:focus-visible {
    outline: 2px solid var(--fx-accent);
    outline-offset: 2px;
  }

  :host([size="sm"]) .star {
    --_s: 20px;
  }

  :host([size="md"]) .star {
    --_s: 28px;
  }

  :host([size="lg"]) .star {
    --_s: 38px;
  }

  :host([readonly]) .star {
    cursor: default;
  }

  :host([disabled]) {
    opacity: 0.5;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .on {
      transform: none;
    }
  }
`;

const content = `
  <div class="group" part="group" role="radiogroup"></div>
`;

interface StarRef {
  button: HTMLButtonElement;
  on: SVGElement;
}

export class FxRating extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'max', 'size', 'readonly', 'disabled', 'label'];
  }

  private group!: HTMLDivElement;
  private stars: StarRef[] = [];
  private maxValue = 5;
  private currentValue = 0;
  private focusIndex = 0;
  private committedLit: boolean[] = [];
  private visualLit: boolean[] = [];
  private lastValue: number | null = null;
  private didSync = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.group = this.query<HTMLDivElement>('.group');
    this.group.addEventListener('keydown', this.onKeyDown);
    this.group.addEventListener('pointerleave', this.onPointerLeave);
    this.buildStars(5);
  }

  public get value(): number {
    return this.currentValue;
  }

  public set value(next: number) {
    setAttr(this, 'value', String(next));
  }

  private safeMax(): number {
    const raw = this.getAttribute('max');
    const parsed = raw === null ? 5 : Number(raw);
    if (!Number.isFinite(parsed) || parsed < 1) return 5;
    return Math.min(10, Math.floor(parsed));
  }

  private safeSize(): RatingSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as RatingSize) ? (raw as RatingSize) : 'md';
  }

  private clampValue(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.max(0, Math.min(this.maxValue, Math.round(value)));
  }

  private buildStars(max: number): void {
    this.maxValue = max;
    this.stars = [];
    this.group.replaceChildren();
    this.group.setAttribute('role', 'radiogroup');

    for (let i = 0; i < max; i += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'star';
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', 'false');
      button.setAttribute('aria-label', `${i + 1} of ${max}`);
      button.dataset.index = String(i);
      button.innerHTML = STAR_MARKUP;

      button.addEventListener('click', () => this.onStarClick(i));
      button.addEventListener('pointerenter', () => this.onStarEnter(i));

      this.group.append(button);

      const on = button.querySelector('.on') as SVGElement;
      this.stars.push({ button, on });
    }

    this.committedLit = new Array(max).fill(false);
    this.visualLit = new Array(max).fill(false);
    this.currentValue = 0;
    this.focusIndex = 0;
    this.lastValue = null;
  }

  private snapshot(target: number): boolean[] {
    return this.stars.map((_star, index) => index < target);
  }

  private setRest(element: SVGElement, lit: boolean): void {
    gsap.set(
      element,
      lit
        ? { opacity: 1, scale: RATING_MOTION.scaleTo, rotate: RATING_MOTION.rotationTo }
        : { opacity: 0, scale: RATING_MOTION.offScaleTo, rotate: 0 },
    );
  }

  private animateOn(element: SVGElement, delay: number): void {
    gsap.killTweensOf(element);

    const opacity = ratingOnOpacityVars();
    const scale = ratingOnScaleVars();
    const rotation = ratingOnRotationVars();

    gsap
      .timeline({ delay })
      .fromTo(
        element,
        { opacity: 0 },
        { opacity: 1, duration: opacity.duration, ease: opacity.ease },
        0,
      )
      .fromTo(
        element,
        { scale: RATING_MOTION.scaleFrom },
        { scale: RATING_MOTION.scaleTo, duration: scale.duration, ease: scale.ease },
        0,
      )
      .fromTo(
        element,
        { rotate: RATING_MOTION.rotationFrom },
        { rotate: RATING_MOTION.rotationTo, duration: rotation.duration, ease: rotation.ease },
        0,
      );
  }

  private animateOff(element: SVGElement): void {
    gsap.killTweensOf(element);
    const vars = ratingOffVars();
    gsap.to(element, {
      opacity: 0,
      scale: RATING_MOTION.offScaleTo,
      duration: vars.duration,
      ease: vars.ease,
    });
  }

  /**
   * Paint the stars to `target`, comparing against `prev`. Committed changes
   * compare against the real value while hover previews compare against what is
   * currently on screen, so a click that lands on a previewed star still plays
   * the reference reveal instead of being swallowed.
   */
  private paint(target: number, prev: boolean[], animate: boolean, stagger: number): void {
    this.stars.forEach((star, index) => {
      const desired = index < target;
      if (prev[index] === desired) return;

      if (!animate || prefersReducedMotion()) {
        this.setRest(star.on, desired);
        return;
      }

      if (desired) this.animateOn(star.on, index * stagger);
      else this.animateOff(star.on);
    });

    this.visualLit = this.snapshot(target);
  }

  private updateAria(value: number): void {
    const readonly = this.flag('readonly');
    const disabled = this.flag('disabled');

    this.stars.forEach((star, index) => {
      star.button.setAttribute('aria-checked', String(index === value - 1));
      star.button.setAttribute('aria-disabled', String(disabled));
      star.button.disabled = disabled;
      const focusable = !readonly && !disabled && index === this.focusIndex;
      star.button.tabIndex = focusable ? 0 : -1;
    });
  }

  private updateGroup(): void {
    const label = this.getAttribute('label') || 'Rating';
    this.group.setAttribute('aria-label', label);
    this.group.toggleAttribute('aria-readonly', this.flag('readonly'));
    this.group.toggleAttribute('aria-disabled', this.flag('disabled'));
  }

  private applyValue(next: number, animate: boolean): void {
    const previous = this.currentValue;

    // Snap any hover preview back to the actual value first, so the commit
    // animation always starts from the real state.
    this.paint(previous, this.visualLit.slice(), false, 0);
    this.paint(next, this.committedLit.slice(), animate, 0);

    this.committedLit = this.snapshot(next);
    this.currentValue = next;
    if (next > 0) this.focusIndex = next - 1;

    this.updateAria(next);
  }

  protected sync(): void {
    if (!this.group) return;

    const max = this.safeMax();
    const resized = max !== this.maxValue;
    if (resized) this.buildStars(max);

    const size = this.safeSize();
    if (this.getAttribute('size') !== size) this.setAttribute('size', size);

    this.updateGroup();

    const raw = this.getAttribute('value');
    const value = this.clampValue(raw === null ? 0 : Number(raw));

    if (resized || value !== this.lastValue) {
      const animate = this.didSync && !resized;
      this.lastValue = value;
      this.applyValue(value, animate);
    } else {
      this.updateAria(value);
    }

    this.didSync = true;
  }

  private select(next: number): void {
    if (this.flag('readonly') || this.flag('disabled')) return;

    const target = Math.max(1, Math.min(this.maxValue, next));
    this.focusIndex = target - 1;

    if (target === this.currentValue) {
      this.updateAria(this.currentValue);
      this.stars[this.focusIndex]?.button.focus();
      return;
    }

    setAttr(this, 'value', String(target));
    this.stars[this.focusIndex]?.button.focus();

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: target },
        bubbles: true,
        composed: true,
      }),
    );

    if (target === this.maxValue) playSuccess();
    else playTick();
  }

  private onStarClick(index: number): void {
    this.select(index + 1);
  }

  private onStarEnter(index: number): void {
    if (this.flag('readonly') || this.flag('disabled')) return;
    this.paint(index + 1, this.visualLit.slice(), true, RATING_MOTION.hoverStagger);
  }

  private onPointerLeave = (): void => {
    if (this.flag('readonly') || this.flag('disabled')) return;
    this.paint(this.currentValue, this.visualLit.slice(), true, RATING_MOTION.hoverStagger);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('readonly') || this.flag('disabled')) return;

    const current = this.currentValue;

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        this.select(Math.min(this.maxValue, current + 1));
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this.select(Math.max(1, current - 1));
        break;
      case 'Home':
        event.preventDefault();
        this.select(1);
        break;
      case 'End':
        event.preventDefault();
        this.select(this.maxValue);
        break;
      default:
        break;
    }
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.stars.map((star) => star.on));
  }
}

if (!customElements.get('fx-rating')) {
  customElements.define('fx-rating', FxRating);
}
