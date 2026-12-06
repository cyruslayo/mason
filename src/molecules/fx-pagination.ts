import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { PAGINATION_MOTION, prefersReducedMotion } from '../tokens/motion';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-icon';

type PaginationVariant = 'dots' | 'numbered';

interface Rect {
  x: number;
  width: number;
}

const VARIANTS: readonly PaginationVariant[] = ['dots', 'numbered'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const pageList = (
  total: number,
  page: number,
  siblings: number,
): Array<number | 'ellipsis'> => {
  const pages = new Set<number>([1, total]);
  for (let i = page - siblings; i <= page + siblings; i += 1) {
    if (i >= 1 && i <= total) pages.add(i);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const entries: Array<number | 'ellipsis'> = [];
  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) entries.push('ellipsis');
    entries.push(value);
  });
  return entries;
};

const styles = `
  :host {
    display: inline-block;
    max-width: 100%;
  }

  :host([hidden]) {
    display: none;
  }

  .pager {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    max-width: 100%;
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  /* ---- dots ---------------------------------------------------------- */

  .dots {
    position: relative;
    display: inline-flex;
    align-items: center;
  }

  .dot {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: ${PAGINATION_MOTION.step}px;
    height: 40px;
    padding: 0;
    border: 0;
    border-radius: var(--fx-radius-pill, 999px);
    background: transparent;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .dot:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px var(--fx-accent-glow);
  }

  .dot:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }

  .dot-mark {
    width: 8px;
    height: 8px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-ink);
    opacity: 0.28;
    transition: opacity 160ms ease;
  }

  .dot:hover:not(:disabled) .dot-mark {
    opacity: 0.5;
  }

  .dot[aria-current="page"] .dot-mark {
    opacity: 0;
  }

  .pill {
    position: absolute;
    left: 0;
    top: calc(50% - ${PAGINATION_MOTION.pillHeight / 2}px);
    height: ${PAGINATION_MOTION.pillHeight}px;
    width: ${PAGINATION_MOTION.baseWidth}px;
    border-radius: ${PAGINATION_MOTION.pillRadius}px;
    background: var(--fx-accent);
    box-shadow: 0 1px 2px color-mix(in srgb, var(--fx-accent) 40%, transparent);
    pointer-events: none;
    will-change: transform, width;
  }

  /* ---- numbered ------------------------------------------------------ */

  .bar {
    position: relative;
    display: inline-flex;
    align-items: stretch;
    gap: 2px;
    max-width: 100%;
    padding: 4px;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
    border: 1px solid var(--fx-border);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18));
  }

  .indicator {
    position: absolute;
    top: 4px;
    left: 0;
    height: calc(100% - 8px);
    width: 0;
    border-radius: calc(var(--fx-radius-md, 10px) - 4px);
    background: var(--fx-accent);
    box-shadow:
      var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.2)),
      inset 0 1px 0 rgba(255, 255, 255, 0.18);
    opacity: 0;
    pointer-events: none;
    z-index: 0;
    will-change: transform, width;
  }

  .pages {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: stretch;
    gap: 2px;
  }

  .page,
  .step {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    height: 32px;
    min-width: 32px;
    padding: 0 9px;
    border: 0;
    border-radius: calc(var(--fx-radius-md, 10px) - 4px);
    background: transparent;
    color: var(--fx-ink-muted);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    line-height: 1;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      color 160ms ease,
      background-color 160ms ease;
  }

  .page:hover:not([aria-current="page"]):not(:disabled),
  .step:hover:not(:disabled) {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .page[aria-current="page"] {
    color: var(--fx-on-accent);
  }

  .page:disabled,
  .step:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }

  .page:focus-visible,
  .step:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .step.prev fx-icon {
    transform: rotate(180deg);
  }

  .gap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-sm, 0.8125rem);
    user-select: none;
  }
`;

const content = `
  <div class="pager" part="pager"></div>
  <span class="sr" part="status" role="status" aria-live="polite"></span>
`;

export class FxPagination extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['total', 'page', 'variant', 'siblings', 'disabled'];
  }

  private pager!: HTMLDivElement;
  private live!: HTMLSpanElement;

  private variant: PaginationVariant = 'numbered';
  private total = 0;
  private siblings = 1;

  private dots: HTMLButtonElement[] = [];
  private pageButtons: HTMLButtonElement[] = [];
  private indicator: HTMLDivElement | null = null;
  private pagesEl: HTMLDivElement | null = null;
  private prevStep: HTMLButtonElement | null = null;
  private nextStep: HTMLButtonElement | null = null;

  private structureKey = '';
  private pageSig = '';
  private lastPage = -1;
  private lastRect: Rect | null = null;
  private didRender = false;
  private resizeObserver: ResizeObserver | null = null;

  /* Interruptible glide: x + width ride SpringValue instances so rapid
     multi-click jumps reverse with preserved momentum instead of restarting. */
  private springX: SpringValue | null = null;
  private springW: SpringValue | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.pager = this.query<HTMLDivElement>('.pager');
    this.live = this.query<HTMLSpanElement>('.sr');

    this.springX = new SpringValue(0, {
      preset: 'snappy',
      restDelta: 0.1,
      restVelocity: 0.1,
      onUpdate: (x, vx) => this.paintGlide(x, vx),
    });
    this.springW = new SpringValue(0, {
      preset: 'snappy',
      restDelta: 0.1,
      restVelocity: 0.1,
      onUpdate: () => this.paintGlideWidth(),
    });

    this.pager.addEventListener('click', this.onClick);
    this.pager.addEventListener('keydown', this.onKeyDown);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(this.relayout);
      this.resizeObserver.observe(this.pager);
    }

    if (typeof document !== 'undefined' && document.fonts) {
      void document.fonts.ready.then(() => this.relayout());
    }
  }

  protected sync(): void {
    if (!this.pager) return;

    const variant = this.safeVariant();
    const total = this.readInt('total', 1, 1, 1000);
    const siblings = this.readInt('siblings', 1, 0, 20);
    const page = clamp(this.readInt('page', 1, 1, total), 1, total);

    const key = `${variant}|${total}|${siblings}`;
    const structureChanged = key !== this.structureKey;

    this.variant = variant;
    this.total = total;
    this.siblings = siblings;

    if (structureChanged) {
      this.structureKey = key;
      this.build();
      this.didRender = false;
      this.lastPage = -1;
      this.lastRect = null;
    }

    const animate =
      !structureChanged && this.didRender && this.lastPage >= 1 && page !== this.lastPage;

    this.setActive(page, animate);

    this.lastPage = page;
    this.didRender = true;

    if (this.getAttribute('page') !== String(page)) {
      this.setAttribute('page', String(page));
    }
  }

  private readInt(name: string, fallback: number, min: number, max: number): number {
    const raw = this.getAttribute(name);
    const parsed = raw === null ? Number.NaN : Number.parseInt(raw, 10);
    const value = Number.isFinite(parsed) ? parsed : fallback;
    return clamp(value, min, max);
  }

  private safeVariant(): PaginationVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as PaginationVariant)
      ? (raw as PaginationVariant)
      : 'numbered';
  }

  private currentPage(): number {
    return clamp(this.readInt('page', 1, 1, Math.max(1, this.total)), 1, Math.max(1, this.total));
  }

  private build(): void {
    this.pager.replaceChildren();
    this.dots = [];
    this.pageButtons = [];
    this.indicator = null;
    this.pagesEl = null;
    this.prevStep = null;
    this.nextStep = null;
    this.pageSig = '';

    if (this.variant === 'dots') this.buildDots();
    else this.buildNumbered();
  }

  private buildDots(): void {
    const wrap = document.createElement('div');
    wrap.className = 'dots';
    wrap.setAttribute('part', 'dots');
    wrap.setAttribute('role', 'navigation');
    wrap.setAttribute('aria-label', 'Pagination');

    const pill = document.createElement('div');
    pill.className = 'pill';
    pill.setAttribute('part', 'pill');
    pill.setAttribute('aria-hidden', 'true');
    wrap.append(pill);

    for (let i = 0; i < this.total; i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('part', 'dot');
      dot.dataset.index = String(i);
      dot.setAttribute('aria-label', `Go to page ${i + 1}`);

      const mark = document.createElement('span');
      mark.className = 'dot-mark';
      dot.append(mark);

      wrap.append(dot);
      this.dots.push(dot);
    }

    this.pager.append(wrap);
    this.indicator = pill;
  }

  private buildNumbered(): void {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.setAttribute('part', 'bar');
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', 'Pagination');

    const indicator = document.createElement('div');
    indicator.className = 'indicator';
    indicator.setAttribute('aria-hidden', 'true');
    bar.append(indicator);

    this.prevStep = this.makeStep('prev');
    bar.append(this.prevStep);

    const pages = document.createElement('div');
    pages.className = 'pages';
    pages.setAttribute('part', 'pages');

    this.pagesEl = pages;
    bar.append(pages);

    this.nextStep = this.makeStep('next');
    bar.append(this.nextStep);

    this.pager.append(bar);
    this.indicator = indicator;

    this.updatePageButtons(this.currentPage());
  }

  private makeStep(direction: 'prev' | 'next'): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `step ${direction}`;
    button.setAttribute('part', 'step');
    button.setAttribute(
      'aria-label',
      direction === 'prev' ? 'Previous page' : 'Next page',
    );

    const icon = document.createElement('fx-icon');
    icon.setAttribute('name', 'chevron-right');
    icon.setAttribute('size', 'sm');
    button.append(icon);

    return button;
  }

  private updatePageButtons(page: number): void {
    if (!this.pagesEl) return;

    const entries = pageList(Math.max(1, this.total), page, this.siblings);
    const sig = entries.join(',');
    if (sig === this.pageSig) return;

    this.pageSig = sig;
    this.pagesEl.replaceChildren();
    this.pageButtons = [];

    for (const entry of entries) {
      if (entry === 'ellipsis') {
        const gap = document.createElement('span');
        gap.className = 'gap';
        gap.textContent = '…';
        gap.setAttribute('aria-hidden', 'true');
        this.pagesEl.append(gap);
        continue;
      }

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'page';
      button.setAttribute('part', 'page');
      button.dataset.page = String(entry);
      button.textContent = String(entry);
      this.pagesEl.append(button);
      this.pageButtons.push(button);
    }
  }

  private setActive(page: number, animate: boolean): void {
    this.applyDisabled(page);

    if (this.variant === 'dots') {
      this.dots.forEach((dot, index) => {
        if (index === page - 1) dot.setAttribute('aria-current', 'page');
        else dot.removeAttribute('aria-current');
      });

      if (animate) this.animateDots(page);
      else this.placeDots(page - 1);
    } else {
      this.updatePageButtons(page);

      this.pageButtons.forEach((button) => {
        if (Number(button.dataset.page) === page) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      });

      if (animate) this.animateIndicator(page);
      else this.placeIndicator(page);
    }

    this.live.textContent = `Page ${page} of ${Math.max(1, this.total)}`;
  }

  private applyDisabled(page: number): void {
    const disabled = this.flag('disabled');
    const total = Math.max(1, this.total);

    for (const dot of this.dots) dot.disabled = disabled;
    for (const button of this.pageButtons) button.disabled = disabled;

    if (this.prevStep) this.prevStep.disabled = disabled || page <= 1;
    if (this.nextStep) this.nextStep.disabled = disabled || page >= total;
  }

  private dotCenter(index: number): number {
    const dot = this.dots[index];
    if (!dot) return 0;
    return dot.offsetLeft + dot.offsetWidth / 2;
  }

  /**
   * Paint the travelling pill/highlight from the springs. `x` is the centre in
   * owner coordinates; the element is centred with `translateX(-50%)`. Width
   * expands with instantaneous speed (dash-stretch) so a fast jump reads as
   * mass while still landing on the exact dot centre.
   */
  private paintGlide(x: number, vx: number): void {
    const pill = this.indicator;
    if (!pill) return;

    if (this.variant === 'dots') {
      // Width is derived live from travel velocity (the pagination.exode dash
      // stretch), clamped to the reference maximum for a full-track jump.
      const speed = Math.abs(vx);
      const maxWidth = PAGINATION_MOTION.baseWidth + PAGINATION_MOTION.step * this.dots.length;
      const width = Math.min(maxWidth, PAGINATION_MOTION.baseWidth + speed * 0.03);
      pill.style.width = `${width.toFixed(2)}px`;
      pill.style.transformOrigin = vx >= 0 ? 'left center' : 'right center';
      pill.style.transform = `translateX(${x.toFixed(2)}px) translateX(-50%)`;
    } else {
      pill.style.transformOrigin = 'left center';
      pill.style.transform = `translateX(${x.toFixed(2)}px)`;
    }
  }

  private paintGlideWidth(): void {
    const pill = this.indicator;
    if (!pill || !this.springW) return;
    // Dots derive width from velocity; only the numbered highlight rides width.
    if (this.variant === 'dots') return;
    pill.style.width = `${this.springW.value.toFixed(2)}px`;
  }

  private placeDots(index: number): void {
    const pill = this.indicator;
    if (!pill) return;

    pill.style.opacity = '1';
    pill.style.transformOrigin = 'center center';
    this.lastRect = { x: this.dotCenter(index), width: PAGINATION_MOTION.baseWidth };

    this.springX?.snap(this.lastRect.x);
    this.springW?.snap(PAGINATION_MOTION.baseWidth);
    pill.style.transform = `translateX(${this.lastRect.x.toFixed(2)}px) translateX(-50%) scaleX(1)`;
    pill.style.width = `${PAGINATION_MOTION.baseWidth}px`;
  }

  private animateDots(page: number): void {
    const pill = this.indicator;
    if (!pill) return;

    const targetIndex = page - 1;
    const startIndex = this.lastPage - 1;

    if (
      prefersReducedMotion() ||
      startIndex < 0 ||
      startIndex >= this.dots.length ||
      targetIndex < 0 ||
      targetIndex >= this.dots.length
    ) {
      this.placeDots(targetIndex);
      return;
    }

    const targetCenter = this.dotCenter(targetIndex);
    pill.style.opacity = '1';
    this.lastRect = { x: targetCenter, width: PAGINATION_MOTION.baseWidth };

    // Retarget the live spring when mid-flight so a rapid 1 → 4 → 2 keeps its
    // momentum and reverses smoothly; otherwise seed at the start centre.
    if (this.springX && this.springW && !this.springX.isSettled) {
      this.springX.setTarget(targetCenter);
      this.springW.setTarget(PAGINATION_MOTION.baseWidth);
    } else {
      this.springX?.snap(this.dotCenter(startIndex));
      this.springW?.snap(PAGINATION_MOTION.baseWidth);
      this.springX?.setTarget(targetCenter);
      this.springW?.setTarget(PAGINATION_MOTION.baseWidth);
    }

    playTick();
  }

  private measurePage(page: number): Rect | null {
    const button = this.pageButtons.find((node) => Number(node.dataset.page) === page);
    const bar = this.indicator?.parentElement;
    if (!button || !bar) return null;

    const barRect = bar.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const border = Number.parseFloat(getComputedStyle(bar).borderLeftWidth) || 0;

    return { x: buttonRect.left - barRect.left - border, width: buttonRect.width };
  }

  private placeIndicator(page: number): void {
    const indicator = this.indicator;
    if (!indicator) return;

    const rect = this.measurePage(page);
    if (!rect) {
      indicator.style.opacity = '0';
      this.lastRect = null;
      return;
    }

    this.lastRect = rect;
    indicator.style.opacity = '1';
    indicator.style.transformOrigin = 'left center';
    this.springX?.snap(rect.x);
    this.springW?.snap(rect.width);
    indicator.style.transform = `translateX(${rect.x.toFixed(2)}px)`;
    indicator.style.width = `${rect.width.toFixed(2)}px`;
  }

  private animateIndicator(page: number): void {
    const indicator = this.indicator;
    if (!indicator) return;

    const rect = this.measurePage(page);
    if (!rect) {
      this.placeIndicator(page);
      return;
    }

    const previous = this.lastRect;
    this.lastRect = rect;
    indicator.style.opacity = '1';

    if (prefersReducedMotion() || !previous) {
      this.placeIndicator(page);
      return;
    }

    if (this.springX && this.springW && !this.springX.isSettled) {
      this.springX.setTarget(rect.x);
      this.springW.setTarget(rect.width);
    } else {
      this.springX?.snap(previous.x);
      this.springW?.snap(previous.width);
      this.springX?.setTarget(rect.x);
      this.springW?.setTarget(rect.width);
    }

    playTick();
  }

  private relayout = (): void => {
    if (!this.didRender || !this.indicator) return;
    if (this.springX && !this.springX.isSettled) return;

    if (this.variant === 'dots') this.placeDots(this.currentPage() - 1);
    else this.placeIndicator(this.currentPage());
  };

  private setPage(next: number): void {
    const total = Math.max(1, this.total);
    const page = clamp(next, 1, total);
    if (page === this.currentPage()) return;

    this.setAttribute('page', String(page));
    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { page },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private focusPage(page: number): void {
    if (this.variant === 'dots') {
      this.dots[page - 1]?.focus({ preventScroll: true });
      return;
    }
    this.pageButtons
      .find((button) => Number(button.dataset.page) === page)
      ?.focus({ preventScroll: true });
  }

  private onClick = (event: MouseEvent): void => {
    if (this.flag('disabled')) return;

    const target = event.composedPath().find(
      (node): node is HTMLButtonElement =>
        node instanceof HTMLButtonElement &&
        (node.classList.contains('dot') ||
          node.classList.contains('page') ||
          node.classList.contains('step')),
    );
    if (!target || target.disabled) return;

    if (target.classList.contains('dot')) {
      this.setPage(Number(target.dataset.index) + 1);
    } else if (target.classList.contains('page')) {
      this.setPage(Number(target.dataset.page));
    } else {
      const delta = target.classList.contains('prev') ? -1 : 1;
      this.setPage(this.currentPage() + delta);
    }
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;

    const total = Math.max(1, this.total);
    const current = this.currentPage();

    let next = current;
    if (event.key === 'ArrowLeft') next = current - 1;
    else if (event.key === 'ArrowRight') next = current + 1;
    else if (event.key === 'Home') next = 1;
    else next = total;

    next = clamp(next, 1, total);
    event.preventDefault();

    if (next !== current) this.setPage(next);
    this.focusPage(next);
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.indicator ?? []);
    this.springX?.destroy();
    this.springW?.destroy();
    this.springX = null;
    this.springW = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }
}

if (!customElements.get('fx-pagination')) {
  customElements.define('fx-pagination', FxPagination);
}
