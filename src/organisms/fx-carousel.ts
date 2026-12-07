import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { CAROUSEL_MOTION, carouselControlVars } from '../tokens/motion-7b';
import '../atoms/fx-icon';
import '../molecules/fx-pagination';

type ArrowMode = 'auto' | 'always' | 'never';

const ARROW_MODES: readonly ArrowMode[] = ['auto', 'always', 'never'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const styles = `
  :host {
    display: block;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow: hidden;
    contain: inline-size;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .carousel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    max-width: 100%;
  }

  .carousel:focus-visible {
    outline: none;
    border-radius: var(--fx-radius-md, 10px);
    box-shadow: var(--fx-ring);
  }

  .stage {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    min-width: 0;
  }

  .track {
    display: flex;
    gap: var(--_gap, 16px);
    width: 100%;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }

  .track::-webkit-scrollbar {
    display: none;
  }

  ::slotted(*) {
    flex: 0 0 calc((100% - (var(--_per-view, 1) - 1) * var(--_gap, 16px)) / var(--_per-view, 1));
    scroll-snap-align: start;
    min-width: 0;
    box-sizing: border-box;
  }

  .nav {
    position: absolute;
    top: 50%;
    z-index: 2;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    width: 44px;
    height: 44px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border-strong);
    background: color-mix(in srgb, var(--fx-surface-elevated) 92%, transparent);
    color: var(--fx-ink);
    box-shadow: var(--fx-shadow-sm);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: opacity 150ms ease, background-color 150ms ease;
  }

  .nav.prev {
    left: 8px;
  }

  .nav.next {
    right: 8px;
  }

  .nav:hover:not(:disabled) {
    background: var(--fx-surface-hover);
  }

  .nav:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .nav:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .dots-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    .track {
      scroll-behavior: auto;
    }
  }
`;

const content = `
  <div class="carousel" part="carousel" role="region" aria-roledescription="carousel" aria-label="Carousel" tabindex="0">
    <div class="stage" part="stage">
      <button type="button" class="nav prev" part="prev" aria-label="Previous slide">
        <fx-icon name="chevron-left" size="md" aria-hidden="true"></fx-icon>
      </button>
      <div class="track" part="track"><slot></slot></div>
      <button type="button" class="nav next" part="next" aria-label="Next slide">
        <fx-icon name="chevron-right" size="md" aria-hidden="true"></fx-icon>
      </button>
    </div>
    <div class="dots-wrap" part="dots-wrap">
      <fx-pagination class="dots" part="dots" variant="dots"></fx-pagination>
    </div>
  </div>
`;

export class FxCarousel extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['index', 'per-view', 'gap', 'loop', 'autoplay', 'show-arrows', 'show-dots'];
  }

  private carouselEl!: HTMLDivElement;
  private trackEl!: HTMLDivElement;
  private slotEl!: HTMLSlotElement;
  private prevBtn!: HTMLButtonElement;
  private nextBtn!: HTMLButtonElement;
  private dotsWrap!: HTMLDivElement;
  private dotsEl!: HTMLElement;

  private slides: HTMLElement[] = [];
  private activeIndex = 0;
  private scrollTimer: number | null = null;
  private autoplayTimer: number | null = null;
  private isPaused = false;
  private programmaticScroll = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.carouselEl = this.query<HTMLDivElement>('.carousel');
    this.trackEl = this.query<HTMLDivElement>('.track');
    this.slotEl = this.query<HTMLSlotElement>('slot');
    this.prevBtn = this.query<HTMLButtonElement>('.nav.prev');
    this.nextBtn = this.query<HTMLButtonElement>('.nav.next');
    this.dotsWrap = this.query<HTMLDivElement>('.dots-wrap');
    this.dotsEl = this.query<HTMLElement>('.dots');

    this.slotEl.addEventListener('slotchange', this.onSlotChange);
    this.prevBtn.addEventListener('click', () => {
      this.animateControl(this.prevBtn);
      this.prev();
    });
    this.nextBtn.addEventListener('click', () => {
      this.animateControl(this.nextBtn);
      this.next();
    });
    this.dotsEl.addEventListener('fx-change', this.onDotsChange);
    this.trackEl.addEventListener('scroll', this.onTrackScroll, { passive: true });
    this.carouselEl.addEventListener('keydown', this.onKeyDown);
    this.carouselEl.addEventListener('pointerenter', this.onPause);
    this.carouselEl.addEventListener('pointerleave', this.onResume);
    this.carouselEl.addEventListener('focusin', this.onPause);
    this.carouselEl.addEventListener('focusout', this.onResume);

    this.collectSlides();
  }

  public get index(): number {
    return this.activeIndex;
  }

  public set index(val: number) {
    this.goTo(val);
  }

  public get count(): number {
    return this.slides.length;
  }

  public next(): void {
    const total = this.slides.length;
    if (total <= 1) return;
    if (this.activeIndex >= total - 1) {
      if (this.flag('loop')) this.goTo(0);
    } else {
      this.goTo(this.activeIndex + 1);
    }
  }

  public prev(): void {
    const total = this.slides.length;
    if (total <= 1) return;
    if (this.activeIndex <= 0) {
      if (this.flag('loop')) this.goTo(total - 1);
    } else {
      this.goTo(this.activeIndex - 1);
    }
  }

  public goTo(nextIndex: number): void {
    const total = this.slides.length;
    if (total === 0) return;
    const target = this.flag('loop')
      ? ((Math.round(nextIndex) % total) + total) % total
      : clamp(Math.round(nextIndex), 0, total - 1);

    const changed = target !== this.activeIndex;
    this.activeIndex = target;

    if (this.getAttribute('index') !== String(target)) {
      this.setAttribute('index', String(target));
    }

    this.scrollToSlide(target);
    this.syncControls();

    if (changed) {
      playTick();
      this.dispatchEvent(
        new CustomEvent('fx-slide-change', {
          detail: { index: target, count: total },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private safePerView(): number {
    const raw = Number.parseInt(this.getAttribute('per-view') ?? '1', 10);
    return Number.isFinite(raw) ? clamp(raw, 1, 4) : 1;
  }

  private safeArrows(): ArrowMode {
    const raw = this.getAttribute('show-arrows');
    return ARROW_MODES.includes(raw as ArrowMode) ? (raw as ArrowMode) : 'auto';
  }

  protected sync(): void {
    if (!this.carouselEl) return;

    const perView = this.safePerView();
    const gap = this.getAttribute('gap') ?? '16px';
    this.carouselEl.style.setProperty('--_per-view', String(perView));
    this.carouselEl.style.setProperty('--_gap', gap);

    const rawIdx = Number.parseInt(this.getAttribute('index') ?? '0', 10);
    const maxIdx = Math.max(0, this.slides.length - 1);
    const nextIdx = Number.isFinite(rawIdx) ? clamp(rawIdx, 0, maxIdx) : 0;
    if (nextIdx !== this.activeIndex) {
      this.activeIndex = nextIdx;
      this.scrollToSlide(nextIdx);
    }

    this.syncControls();
    this.resetAutoplay();
  }

  private collectSlides(): void {
    const assigned = this.slotEl
      .assignedElements({ flatten: true })
      .filter((el): el is HTMLElement => el instanceof HTMLElement);
    this.slides = assigned;
    const maxIdx = Math.max(0, this.slides.length - 1);
    this.activeIndex = clamp(this.activeIndex, 0, maxIdx);
    this.syncControls();
  }

  private syncControls(): void {
    const total = this.slides.length;
    const loop = this.flag('loop');
    const arrowMode = this.safeArrows();
    const hideArrows = arrowMode === 'never' || total <= 1;

    this.prevBtn.hidden = hideArrows;
    this.nextBtn.hidden = hideArrows;
    this.prevBtn.disabled = !loop && this.activeIndex <= 0;
    this.nextBtn.disabled = !loop && this.activeIndex >= total - 1;

    const showDots = this.getAttribute('show-dots') !== 'false' && total > 1;
    this.dotsWrap.hidden = !showDots;
    if (showDots) {
      this.dotsEl.setAttribute('total', String(total));
      this.dotsEl.setAttribute('page', String(this.activeIndex + 1));
    }
  }

  private scrollToSlide(idx: number): void {
    const slide = this.slides[idx];
    if (!slide || !this.trackEl) return;
    this.programmaticScroll = true;
    const left = slide.offsetLeft - this.trackEl.offsetLeft;
    this.trackEl.scrollTo({
      left,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    window.setTimeout(() => {
      this.programmaticScroll = false;
    }, 350);
  }

  private animateControl(btn: HTMLButtonElement): void {
    if (prefersReducedMotion()) return;
    const vars = carouselControlVars();
    gsap.fromTo(
      btn,
      { scale: CAROUSEL_MOTION.pressScale },
      { scale: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );
  }

  private onSlotChange = (): void => {
    this.collectSlides();
  };

  private onDotsChange = (event: Event): void => {
    event.stopPropagation();
    const detail = (event as CustomEvent<{ page: number }>).detail;
    if (detail && typeof detail.page === 'number') {
      this.goTo(detail.page - 1);
    }
  };

  private onTrackScroll = (): void => {
    if (this.programmaticScroll || this.slides.length === 0) return;
    if (this.scrollTimer !== null) window.clearTimeout(this.scrollTimer);
    this.scrollTimer = window.setTimeout(() => {
      this.scrollTimer = null;
      this.syncFromScroll();
    }, 90);
  };

  private syncFromScroll(): void {
    if (!this.trackEl || this.slides.length === 0) return;
    const scrollLeft = this.trackEl.scrollLeft;
    const baseLeft = this.trackEl.offsetLeft;
    let closest = 0;
    let minDist = Infinity;

    this.slides.forEach((slide, idx) => {
      const dist = Math.abs(slide.offsetLeft - baseLeft - scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });

    if (closest !== this.activeIndex) {
      this.activeIndex = closest;
      if (this.getAttribute('index') !== String(closest)) {
        this.setAttribute('index', String(closest));
      }
      this.syncControls();
      this.dispatchEvent(
        new CustomEvent('fx-slide-change', {
          detail: { index: closest, count: this.slides.length },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    }
  };

  private resetAutoplay(): void {
    if (this.autoplayTimer !== null) {
      window.clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
    const ms = Number.parseInt(this.getAttribute('autoplay') ?? '0', 10);
    if (!Number.isFinite(ms) || ms <= 0 || prefersReducedMotion() || this.isPaused) {
      return;
    }
    this.autoplayTimer = window.setInterval(() => {
      if (this.slides.length > 1) {
        if (this.activeIndex >= this.slides.length - 1) this.goTo(0);
        else this.next();
      }
    }, Math.max(500, ms));
  }

  private onPause = (): void => {
    this.isPaused = true;
    this.resetAutoplay();
  };

  private onResume = (): void => {
    this.isPaused = false;
    this.resetAutoplay();
  };

  disconnectedCallback(): void {
    if (this.scrollTimer !== null) {
      window.clearTimeout(this.scrollTimer);
      this.scrollTimer = null;
    }
    if (this.autoplayTimer !== null) {
      window.clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }
}

if (!customElements.get('fx-carousel')) {
  customElements.define('fx-carousel', FxCarousel);
}
