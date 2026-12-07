import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  computeRubberBandPull,
  PULL_REFRESH_MOTION,
  pullRefreshSpringOptions,
} from '../tokens/motion-7b';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-icon';
import '../atoms/fx-spinner';

const styles = `
  :host {
    display: block;
    width: 100%;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .viewport {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .indicator {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: ${PULL_REFRESH_MOTION.restingRefreshHeight}px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    pointer-events: none;
    opacity: 0;
    transition: opacity 140ms ease;
  }

  .pull-icon {
    transition: transform 160ms ease;
  }

  .pull-icon[data-ready="true"] {
    transform: rotate(180deg);
    color: var(--fx-accent-text);
  }

  .content {
    position: relative;
    width: 100%;
    height: 100%;
    overflow-y: auto;
    overscroll-behavior-y: contain;
    touch-action: pan-y;
    will-change: transform;
  }

  @media (prefers-reduced-motion: reduce) {
    .pull-icon,
    .indicator {
      transition: none;
    }
  }
`;

const content = `
  <div class="viewport" part="viewport">
    <div class="indicator" part="indicator" aria-live="polite">
      <fx-icon class="pull-icon" name="arrow-down" size="sm" aria-hidden="true"></fx-icon>
      <fx-spinner class="spinner" size="sm" hidden></fx-spinner>
      <span class="label" part="label"></span>
    </div>
    <div class="content" part="content"><slot></slot></div>
  </div>
`;

export class FxPullToRefresh extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'threshold',
      'refreshing',
      'pull-label',
      'release-label',
      'refreshing-label',
      'disabled',
    ];
  }

  private viewportEl!: HTMLDivElement;
  private indicatorEl!: HTMLDivElement;
  private pullIconEl!: HTMLElement;
  private spinnerEl!: HTMLElement;
  private labelEl!: HTMLSpanElement;
  private contentEl!: HTMLDivElement;

  private spring: SpringValue | null = null;
  private pullY = 0;
  private pointerActive = false;
  private startY = 0;
  private dragging = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.viewportEl = this.query<HTMLDivElement>('.viewport');
    this.indicatorEl = this.query<HTMLDivElement>('.indicator');
    this.pullIconEl = this.query<HTMLElement>('.pull-icon');
    this.spinnerEl = this.query<HTMLElement>('.spinner');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.contentEl = this.query<HTMLDivElement>('.content');

    this.spring = new SpringValue(
      0,
      pullRefreshSpringOptions({
        onUpdate: (y) => this.applyPull(y),
        onRest: (y) => {
          this.applyPull(y);
          if (Math.abs(y) < 0.5 && !this.refreshing) {
            this.contentEl.style.transform = '';
          }
        },
      }),
    );

    this.contentEl.addEventListener('pointerdown', this.onPointerDown);
    this.contentEl.addEventListener('pointermove', this.onPointerMove);
    this.contentEl.addEventListener('pointerup', this.onPointerUp);
    this.contentEl.addEventListener('pointercancel', this.onPointerUp);
  }

  public get threshold(): number {
    const raw = Number.parseFloat(this.getAttribute('threshold') ?? '');
    return Number.isFinite(raw) && raw > 0 ? raw : PULL_REFRESH_MOTION.threshold;
  }

  public set threshold(val: number) {
    this.setAttribute('threshold', String(val));
  }

  public get refreshing(): boolean {
    return this.flag('refreshing');
  }

  public set refreshing(val: boolean) {
    if (val) this.setAttribute('refreshing', '');
    else this.removeAttribute('refreshing');
  }

  public get disabled(): boolean {
    return this.flag('disabled');
  }

  public set disabled(val: boolean) {
    if (val) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  public triggerRefresh(): void {
    if (this.disabled || this.refreshing) return;
    this.beginRefresh();
  }

  public complete(): void {
    if (!this.refreshing && this.pullY <= 0.5) return;
    if (this.hasAttribute('refreshing')) {
      this.removeAttribute('refreshing');
    } else {
      this.sync();
    }
    this.springTo(0);
  }

  protected sync(): void {
    if (!this.viewportEl) return;

    const isRefreshing = this.refreshing;
    if (isRefreshing) {
      this.setAttribute('aria-busy', 'true');
      this.viewportEl.setAttribute('aria-busy', 'true');
      this.pullIconEl.hidden = true;
      this.spinnerEl.hidden = false;
      this.labelEl.textContent = this.getAttribute('refreshing-label') ?? 'Refreshing…';
      this.indicatorEl.style.opacity = '1';
      if (!this.dragging) {
        this.springTo(PULL_REFRESH_MOTION.restingRefreshHeight);
      }
    } else {
      this.removeAttribute('aria-busy');
      this.viewportEl.removeAttribute('aria-busy');
      this.spinnerEl.hidden = true;
      this.pullIconEl.hidden = false;
      this.updateIndicatorState(this.pullY);
      if (!this.dragging) {
        this.springTo(0);
      }
    }
  }

  private applyPull(y: number): void {
    const clamped = Math.max(0, y);
    this.pullY = clamped;
    this.contentEl.style.transform = clamped > 0 ? `translateY(${clamped.toFixed(2)}px)` : '';
    this.updateIndicatorState(clamped);
  }

  private updateIndicatorState(y: number): void {
    if (this.refreshing) {
      this.indicatorEl.style.opacity = '1';
      return;
    }
    const thresh = this.threshold;
    const ready = y >= thresh;
    this.pullIconEl.dataset.ready = ready ? 'true' : 'false';
    this.labelEl.textContent = ready
      ? (this.getAttribute('release-label') ?? 'Release to refresh')
      : (this.getAttribute('pull-label') ?? 'Pull to refresh');
    this.indicatorEl.style.opacity = y > 4 ? String(Math.min(1, y / 28)) : '0';
  }

  private springTo(target: number): void {
    if (prefersReducedMotion() || !this.spring) {
      this.spring?.snap(target);
      this.applyPull(target);
      return;
    }
    this.spring.snap(this.pullY);
    this.spring.setTarget(target);
  }

  private beginRefresh(): void {
    this.setAttribute('refreshing', '');
    playTick();
    this.springTo(PULL_REFRESH_MOTION.restingRefreshHeight);
    this.dispatchEvent(
      new CustomEvent('fx-refresh', {
        detail: { complete: () => this.complete() },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (this.disabled || this.refreshing || event.button > 0) return;
    if (this.contentEl.scrollTop > 0) return;
    this.pointerActive = true;
    this.dragging = false;
    this.startY = event.clientY;
    this.spring?.stop();
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.pointerActive) return;
    const rawDelta = event.clientY - this.startY;
    if (!this.dragging) {
      if (rawDelta <= 4 || this.contentEl.scrollTop > 0) {
        if (rawDelta < -6) this.pointerActive = false;
        return;
      }
      this.dragging = true;
      try {
        this.contentEl.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if capture is unavailable.
      }
    }

    const pull = computeRubberBandPull(rawDelta);
    this.applyPull(pull);
  };

  private onPointerUp = (): void => {
    if (!this.pointerActive) return;
    this.pointerActive = false;
    if (!this.dragging) return;
    this.dragging = false;

    if (this.pullY >= this.threshold && !this.refreshing) {
      this.beginRefresh();
    } else if (!this.refreshing) {
      this.springTo(0);
    }
  };

  disconnectedCallback(): void {
    this.spring?.destroy();
    this.spring = null;
  }
}

if (!customElements.get('fx-pull-to-refresh')) {
  customElements.define('fx-pull-to-refresh', FxPullToRefresh);
}
