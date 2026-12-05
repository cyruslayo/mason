import { gsap } from 'gsap';

import './fx-icon';
import { prefersReducedMotion } from '../tokens/motion';
import { FxElement } from './base';

const BROKEN_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="9" cy="9" r="1.4"/><path d="m4 4 16 16"/></svg>';

const RADIUS: Record<string, string> = {
  none: '0px',
  sm: 'var(--fx-radius-sm, 6px)',
  md: 'var(--fx-radius-md, 10px)',
  lg: 'var(--fx-radius-lg, 16px)',
};

const styles = `
  :host {
    display: block;
    width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .frame {
    position: relative;
    display: block;
    width: 100%;
    margin: 0;
    overflow: hidden;
    background: var(--fx-surface-hover);
    isolation: isolate;
  }

  .shimmer {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      100deg,
      transparent 20%,
      color-mix(in srgb, var(--fx-ink) 7%, transparent) 42%,
      transparent 64%
    );
    background-size: 220% 100%;
    animation: fx-image-shimmer 1.4s ease-in-out infinite;
    opacity: 0;
    transition: opacity 200ms ease;
    pointer-events: none;
  }

  .frame[data-loading] .shimmer {
    opacity: 1;
  }

  .img {
    display: block;
    width: 100%;
    height: 100%;
    opacity: 0;
    will-change: transform, opacity;
  }

  .frame[data-ready] .img {
    opacity: 1;
  }

  .img[hidden] {
    display: none;
  }

  .fallback {
    position: absolute;
    inset: 0;
    display: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 16px;
    background: var(--fx-surface-hover);
    color: var(--fx-ink-muted);
    text-align: center;
  }

  .frame[data-error] .fallback {
    display: flex;
  }

  .fallback-text {
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    font-family: var(--fx-font-mono);
  }

  @keyframes fx-image-shimmer {
    from {
      background-position: 180% 0;
    }
    to {
      background-position: -80% 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shimmer {
      animation: none;
    }
  }
`;

const content = `
  <figure class="frame" part="frame">
    <span class="shimmer" part="shimmer" aria-hidden="true"></span>
    <img class="img" part="img" alt="" decoding="async" />
    <span class="fallback" part="fallback" aria-hidden="true">
      <fx-icon class="broken" size="lg"></fx-icon>
      <span class="fallback-text">Image unavailable</span>
    </span>
  </figure>
`;

export class FxImage extends FxElement {
  static get observedAttributes(): string[] {
    return ['src', 'alt', 'aspect', 'fit', 'radius', 'lazy'];
  }

  private frame!: HTMLElement;
  private img!: HTMLImageElement;
  private broken!: HTMLElement;
  private lastSrc = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.frame = this.query<HTMLElement>('.frame');
    this.img = this.query<HTMLImageElement>('.img');
    this.broken = this.query<HTMLElement>('.broken');
    this.broken.innerHTML = BROKEN_ICON;

    this.img.addEventListener('load', this.onLoad);
    this.img.addEventListener('error', this.onError);
  }

  private lazyEnabled(): boolean {
    return this.getAttribute('lazy') !== 'false';
  }

  private aspectValue(): string {
    const raw = (this.getAttribute('aspect') ?? '').trim();
    return /^\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/.test(raw) ? raw : '16 / 9';
  }

  private load(src: string): void {
    this.frame.removeAttribute('data-ready');
    this.frame.removeAttribute('data-error');
    this.img.hidden = false;

    if (!src) {
      this.frame.removeAttribute('data-loading');
      this.frame.setAttribute('data-error', '');
      this.img.removeAttribute('src');
      return;
    }

    this.frame.setAttribute('data-loading', '');
    this.img.src = src;

    if (this.img.complete) {
      if (this.img.naturalWidth > 0) {
        this.onLoad();
      } else {
        this.onError();
      }
    }
  }

  private onLoad = (): void => {
    this.frame.removeAttribute('data-loading');
    this.frame.removeAttribute('data-error');
    this.frame.setAttribute('data-ready', '');
    this.img.hidden = false;

    gsap.killTweensOf(this.img);
    if (prefersReducedMotion()) {
      gsap.set(this.img, { opacity: 1, scale: 1 });
      return;
    }

    gsap.fromTo(
      this.img,
      { opacity: 0, scale: 1.02 },
      { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' },
    );
  };

  private onError = (): void => {
    this.frame.removeAttribute('data-loading');
    this.frame.removeAttribute('data-ready');
    this.frame.setAttribute('data-error', '');
    this.img.hidden = true;
    gsap.set(this.img, { opacity: 0, scale: 1 });
  };

  protected sync(): void {
    if (!this.img) return;

    const src = this.getAttribute('src') ?? '';
    const alt = this.getAttribute('alt') ?? '';
    const fit = this.getAttribute('fit') === 'contain' ? 'contain' : 'cover';
    const radius = this.getAttribute('radius') ?? 'md';

    this.frame.style.aspectRatio = this.aspectValue();
    this.frame.style.borderRadius = RADIUS[radius] ?? RADIUS.md;
    this.img.style.objectFit = fit;
    this.img.loading = this.lazyEnabled() ? 'lazy' : 'eager';
    this.img.alt = alt;
    this.frame.setAttribute('role', alt ? 'img' : 'presentation');
    if (alt) this.frame.setAttribute('aria-label', alt);
    else this.frame.removeAttribute('aria-label');

    if (src !== this.lastSrc) {
      this.lastSrc = src;
      this.load(src);
    }
  }

  disconnectedCallback(): void {
    gsap.killTweensOf(this.img);
  }
}

if (!customElements.get('fx-image')) {
  customElements.define('fx-image', FxImage);
}
