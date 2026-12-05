import { gsap } from 'gsap';

import { FxBatch2CElement } from './batch-2c-base';
import { prefersReducedMotion } from '../tokens/motion';
import { LOADING_DOTS_MOTION } from '../tokens/motion-2c';

type SpinnerVariant = 'ring' | 'dots';
type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg';

const VARIANTS: readonly SpinnerVariant[] = ['ring', 'dots'];
const SIZES: readonly SpinnerSize[] = ['xs', 'sm', 'md', 'lg'];

const styles = `
  :host {
    --_size: 20px;
    --_tone: var(--fx-accent, #5e6ad2);

    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_size);
    height: var(--_size);
    vertical-align: middle;
    color: var(--_tone);
  }

  :host([hidden]) { display: none; }

  :host([size="xs"]) { --_size: 14px; }
  :host([size="sm"]) { --_size: 18px; }
  :host([size="md"]) { --_size: 24px; }
  :host([size="lg"]) { --_size: 36px; }

  /* ---- ring ---- */
  .ring {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
    overflow: visible;
  }

  .ring-track {
    fill: none;
    stroke: color-mix(in srgb, currentColor 18%, transparent);
    stroke-width: 2.5;
  }

  .ring-arc {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-dasharray: 14 56.55;
    transform-origin: 50% 50%;
    will-change: transform;
  }

  :host([variant="ring"]) .ring { display: block; }
  :host([variant="ring"]) .dots { display: none; }

  /* ---- dots ---- */
  .dots {
    display: none;
    align-items: center;
    justify-content: center;
    gap: calc(var(--_size) * 0.18);
    width: 100%;
    height: 100%;
  }

  :host([variant="dots"]) .dots { display: flex; }
  :host([variant="dots"]) .ring { display: none; }

  .dot {
    width: calc(var(--_size) * 0.28);
    height: calc(var(--_size) * 0.28);
    border-radius: var(--fx-radius-pill, 999px);
    background: currentColor;
    will-change: transform, opacity;
  }

  @media (prefers-reduced-motion: reduce) {
    .ring-arc { transform: none; }
  }
`;

const content = `
  <svg class="ring" part="ring" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle class="ring-track" cx="12" cy="12" r="9"></circle>
    <circle class="ring-arc" cx="12" cy="12" r="9"></circle>
  </svg>
  <div class="dots" part="dots" aria-hidden="true">
    <span class="dot"></span>
    <span class="dot"></span>
    <span class="dot"></span>
  </div>
`;

export class FxSpinner extends FxBatch2CElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['variant', 'size', 'label'];
  }

  private ringArc!: SVGCircleElement;
  private dots: HTMLSpanElement[] = [];
  private ringTween: gsap.core.Timeline | null = null;
  private dotTweens: gsap.core.Timeline[] = [];

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.ringArc = this.query<SVGCircleElement>('.ring-arc');
    this.dots = Array.from(this.root.querySelectorAll<HTMLSpanElement>('.dot'));
  }

  private safeVariant(): SpinnerVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as SpinnerVariant) ? (raw as SpinnerVariant) : 'ring';
  }

  private safeSize(): SpinnerSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as SpinnerSize) ? (raw as SpinnerSize) : 'md';
  }

  protected sync(): void {
    if (!this.ringArc) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) this.setAttribute('variant', variant);

    const size = this.safeSize();
    if (this.getAttribute('size') !== size) this.setAttribute('size', size);

    const label = this.getAttribute('label') ?? 'Loading';
    this.setAttribute('role', 'status');
    this.setAttribute('aria-label', label);

    this.stopAll();
    if (variant === 'dots') this.startDots();
    else this.startRing();
  }

  private startRing(): void {
    if (prefersReducedMotion()) {
      gsap.set(this.ringArc, { rotate: 0, opacity: 0.65 });
      return;
    }
    if (this.ringTween) return;

    this.ringTween = gsap.timeline({ repeat: -1 }).to(this.ringArc, {
      rotate: 360,
      duration: 0.9,
      ease: 'none',
      transformOrigin: '50% 50%',
    });
  }

  /**
   * Flash-style hop. Each dot runs the loader.exode hop (rise → apex squash →
   * fall → landing dip → settle) shifted by the reference stagger.
   */
  private startDots(): void {
    const { duration, stagger, rise, apexStretchY, apexSquashX, landingDip, landingStretchX, landingSquashY } =
      LOADING_DOTS_MOTION;

    if (prefersReducedMotion()) {
      this.dots.forEach((dot, i) => {
        gsap.set(dot, { opacity: i === 0 ? 1 : 0.4, scale: 1, y: 0 });
      });
      return;
    }

    const hop = duration * 0.64; // 0.704s of a 1.1s loop
    this.dotTweens = this.dots.map((dot, index) => {
      const timeline = gsap
        .timeline({ repeat: -1, repeatDelay: duration - hop, delay: index * stagger })
        .to(dot, { y: -rise, duration: hop * 0.4, ease: 'sine.out' }, 0)
        .to(
          dot,
          {
            scaleY: apexStretchY,
            scaleX: apexSquashX,
            duration: hop * 0.4,
            ease: 'sine.inOut',
          },
          0,
        )
        .to(dot, { y: 0, duration: hop * 0.4, ease: 'sine.in' }, hop * 0.4)
        .to(
          dot,
          {
            scaleY: landingSquashY,
            scaleX: landingStretchX,
            duration: hop * 0.12,
            ease: 'power2.out',
          },
          hop * 0.8,
        )
        .to(dot, { y: landingDip, duration: hop * 0.12, ease: 'none' }, hop * 0.8)
        .to(
          dot,
          {
            y: 0,
            scaleX: 1,
            scaleY: 1,
            duration: hop * 0.2,
            ease: 'elastic.out(1, 0.6)',
          },
          hop * 0.92,
        );
      return timeline;
    });
  }

  private stopAll(): void {
    if (this.ringTween) {
      this.ringTween.kill();
      this.ringTween = null;
    }
    this.dotTweens.forEach((tween) => tween.kill());
    this.dotTweens = [];
    gsap.set(this.ringArc, { clearProps: 'all' });
    this.dots.forEach((dot) => gsap.set(dot, { clearProps: 'all' }));
  }

  disconnectedCallback(): void {
    this.stopAll();
  }
}

if (!customElements.get('fx-spinner')) {
  customElements.define('fx-spinner', FxSpinner);
}
