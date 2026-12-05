import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { MOTION, duration, prefersReducedMotion, springVars } from '../tokens/motion';

type TabVariant = 'segmented' | 'underline';

interface TabItem {
  value: string;
  label: string;
}

interface Rect {
  x: number;
  width: number;
}

const VARIANTS: readonly TabVariant[] = ['segmented', 'underline'];

const parseItems = (raw: string | null): TabItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): TabItem[] => {
      if (typeof entry === 'string') return [{ value: entry, label: entry }];
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<TabItem>;
      if (typeof candidate.value === 'string' && typeof candidate.label === 'string') {
        return [{ value: candidate.value, label: candidate.label }];
      }
      return [];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_height: 36px;
    --_pad: 4px;

    display: inline-block;
    max-width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .bar {
    position: relative;
    display: inline-flex;
    align-items: stretch;
    max-width: 100%;
    padding: var(--_pad);
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated, #121316);
    border: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18));
    overflow: hidden;
    isolation: isolate;
  }

  :host([variant="underline"]) .bar {
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    overflow: visible;
    border-bottom: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  /* Travelling pill. x/width are written from measured layout in JS. */
  .indicator {
    position: absolute;
    top: var(--_pad);
    left: 0;
    height: calc(100% - var(--_pad) * 2);
    width: 0;
    border-radius: calc(var(--fx-radius-md, 10px) - var(--_pad));
    background: var(--fx-accent, #5e6ad2);
    box-shadow:
      var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.2)),
      inset 0 1px 0 rgba(255, 255, 255, 0.18);
    pointer-events: none;
    opacity: 0;
    z-index: 0;
    will-change: transform, width;
    transform-origin: center center;
  }

  :host([variant="underline"]) .indicator {
    top: auto;
    bottom: -1px;
    height: 2px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent, #5e6ad2);
    box-shadow: none;
  }

  .tabs {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: stretch;
    gap: 2px;
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .tabs::-webkit-scrollbar {
    display: none;
  }

  .tab {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    height: var(--_height);
    padding: 0 14px;
    border: 0;
    border-radius: calc(var(--fx-radius-md, 10px) - var(--_pad));
    background: transparent;
    color: var(--fx-ink-muted, #8a8f98);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      color 180ms ease,
      background-color 180ms ease;
    will-change: transform;
  }

  :host([variant="underline"]) .tab {
    height: 40px;
    border-radius: 0;
    padding: 0 16px;
  }

  .tab:hover:not([aria-selected="true"]) {
    color: var(--fx-ink, #f7f8f8);
  }

  :host(:not([variant="underline"])) .tab:hover:not([aria-selected="true"]) {
    background: var(--fx-highlight, rgba(255, 255, 255, 0.06));
  }

  .tab[aria-selected="true"] {
    color: var(--fx-on-accent, #fff);
  }

  :host([variant="underline"]) .tab[aria-selected="true"] {
    color: var(--fx-ink, #f7f8f8);
  }

  .tab:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  :host([variant="underline"]) .tab:focus-visible {
    box-shadow: inset 0 -2px 0 var(--fx-accent), var(--fx-ring);
  }

  :host([disabled]) .tab {
    cursor: not-allowed;
    opacity: 0.45;
  }

  @media (prefers-reduced-motion: reduce) {
    .tab {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <div class="bar" part="bar">
    <div class="indicator" part="indicator" aria-hidden="true"></div>
    <div class="tabs" part="tablist" role="tablist"><slot></slot></div>
  </div>
`;

export class FxTabs extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'variant', 'items', 'disabled'];
  }

  private bar!: HTMLDivElement;
  private indicator!: HTMLDivElement;
  private tablist!: HTMLDivElement;
  private resizeObserver: ResizeObserver | null = null;
  private tabs: HTMLElement[] = [];
  private activeIndex = -1;
  private lastValue = '';
  private lastRect: Rect | null = null;
  private lastItemsRaw: string | null = null;
  private didInit = false;
  private traveling = false;
  private barWidth = -1;
  private barHeight = -1;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.bar = this.query<HTMLDivElement>('.bar');
    this.indicator = this.query<HTMLDivElement>('.indicator');
    this.tablist = this.query<HTMLDivElement>('.tabs');

    this.tablist.addEventListener('click', this.onClick);
    this.tablist.addEventListener('keydown', this.onKeyDown);
    this.tablist.addEventListener('pointerdown', this.onPointerDown);
    this.tablist.addEventListener('pointerup', this.onPointerUp);
    this.tablist.addEventListener('pointercancel', this.onPointerUp);
    this.tablist.addEventListener('pointerleave', this.onPointerUp);

    this.root.querySelector('slot')?.addEventListener('slotchange', this.onSlotChange);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.relayout());
      this.resizeObserver.observe(this.bar);
    }

    if (typeof document !== 'undefined' && document.fonts) {
      // Custom fonts change tab widths; re-measure once they land.
      void document.fonts.ready.then(() => this.relayout());
    }
  }

  public get value(): string {
    return this.tabs[this.activeIndex]?.dataset.value ?? this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    this.setAttribute('value', next);
  }

  protected sync(): void {
    if (!this.bar) return;

    if (!this.hasAttribute('variant')) this.setAttribute('variant', this.safeVariant());

    this.resolveTabs();

    const requested = this.getAttribute('value');
    let index = requested ? this.tabs.findIndex((tab) => tab.dataset.value === requested) : -1;
    if (index < 0) index = this.activeIndex >= 0 && this.activeIndex < this.tabs.length ? this.activeIndex : 0;
    if (index >= this.tabs.length) index = this.tabs.length - 1;

    this.activeIndex = index;
    this.applyState(index);

    const nextValue = this.tabs[index]?.dataset.value ?? '';
    const changed = this.didInit && nextValue !== this.lastValue;
    const first = !this.didInit;
    this.didInit = true;
    this.lastValue = nextValue;

    if (nextValue && this.getAttribute('value') !== nextValue) {
      this.setAttribute('value', nextValue);
    }

    if (first) {
      this.recordBarSize();
      this.place(this.measure());
      return;
    }
    if (changed) {
      this.animateIndicator();
    } else {
      this.place(this.measure());
    }
  }

  private recordBarSize(): void {
    const rect = this.bar.getBoundingClientRect();
    this.barWidth = Math.round(rect.width);
    this.barHeight = Math.round(rect.height);
  }

  private safeVariant(): TabVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as TabVariant) ? (raw as TabVariant) : 'segmented';
  }

  /**
   * Tabs come from pre-existing slotted buttons or the `items` JSON attribute
   * (which generates buttons inside the shadow tablist). Generated buttons are
   * tagged so a re-sync can rebuild just them.
   */
  private resolveTabs(): void {
    // Rebuilding the generated buttons would destroy a focused tab and reset
    // the browser's focus to <body>, so only rebuild when `items` really changed.
    const raw = this.getAttribute('items');
    if (raw !== this.lastItemsRaw) {
      this.lastItemsRaw = raw;
      for (const generated of Array.from(
        this.tablist.querySelectorAll<HTMLButtonElement>('.tab[data-generated]'),
      )) {
        generated.remove();
      }

      for (const item of parseItems(raw)) {
        const button = document.createElement('button');
        button.className = 'tab';
        button.type = 'button';
        button.setAttribute('part', 'tab');
        button.dataset.value = item.value;
        button.dataset.generated = '';
        button.textContent = item.label;
        this.tablist.append(button);
      }
    }

    const slotted = Array.from(this.querySelectorAll<HTMLElement>('[data-value]')).filter(
      (node): node is HTMLElement => node.matches('button, [role="tab"]'),
    );

    this.tabs = [
      ...slotted,
      ...Array.from(this.tablist.querySelectorAll<HTMLButtonElement>('.tab')),
    ];
  }

  private applyState(index: number): void {
    const disabled = this.flag('disabled');

    this.tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (tab instanceof HTMLButtonElement) {
        tab.disabled = disabled;
      } else {
        tab.setAttribute('aria-disabled', String(disabled));
      }
    });

    this.tablist.setAttribute('aria-orientation', 'horizontal');
    if (disabled) this.bar.setAttribute('aria-disabled', 'true');
    else this.bar.removeAttribute('aria-disabled');
  }

  /** Walk to the next enabled tab, wrapping in both directions. */
  private step(from: number, delta: number): number {
    const count = this.tabs.length;
    if (count === 0) return -1;
    let next = from;
    for (let i = 0; i < count; i += 1) {
      next = (next + delta + count) % count;
      if (!this.isDisabled(next)) return next;
    }
    return from;
  }

  private isDisabled(index: number): boolean {
    const tab = this.tabs[index];
    return !tab || tab.hasAttribute('disabled') || tab.getAttribute('aria-disabled') === 'true';
  }

  private select(index: number, focus: boolean): void {
    const tab = this.tabs[index];
    if (!tab || this.flag('disabled') || this.isDisabled(index)) return;

    const value = tab.dataset.value ?? '';
    if (focus) tab.focus();
    if (value === this.lastValue && index === this.activeIndex) return;

    this.activeIndex = index;
    this.applyState(index);

    // Writing the attribute routes through sync(), which owns lastValue and
    // starts the travel. If the attribute already matched, sync() will not run,
    // so animate directly.
    if (this.getAttribute('value') !== value) {
      this.setAttribute('value', value);
    } else {
      this.lastValue = value;
      this.animateIndicator();
    }

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value, index },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Measure the active tab in the bar's own coordinate space. */
  private measure(): Rect | null {
    const tab = this.tabs[this.activeIndex];
    if (!tab || !this.bar) return null;

    const barRect = this.bar.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const border = parseFloat(getComputedStyle(this.bar).borderLeftWidth) || 0;

    return { x: tabRect.left - barRect.left - border, width: tabRect.width };
  }

  private relayout(): void {
    if (!this.didInit) return;

    // A travel tween owns the pill's transform. Re-placing mid-flight would
    // overwrite the in-progress position (and zero out the stretch), which is
    // exactly what a late ResizeObserver/font-load callback did on first paint.
    if (this.traveling) return;

    // ResizeObserver fires once on observe even when nothing changed. Only act
    // when the bar's box actually moved size.
    const rect = this.bar.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (width === this.barWidth && height === this.barHeight) return;
    this.barWidth = width;
    this.barHeight = height;

    this.place(this.measure());
  }

  /** Static placement, used for first paint, resizes and non-changing syncs. */
  private place(rect: Rect | null): void {
    // Never interrupt a travel tween: it owns the transform until it completes.
    if (this.traveling) return;

    if (!rect) {
      this.indicator.style.opacity = '0';
      this.lastRect = null;
      return;
    }

    this.lastRect = rect;
    this.indicator.style.opacity = '1';
    this.indicator.style.transformOrigin = 'center center';
    gsap.set(this.indicator, { x: rect.x, width: rect.width, scaleX: 1 });
  }

  /**
   * One travel envelope for the pill: it moves with the target width, stretches
   * along the travel axis mid-flight (velocity-calibrated), and settles on
   * SPRINGS.tactile. Origin sits on the leading edge during the stretch so the
   * leading edge lands on the destination tab.
   */
  private animateIndicator(): void {
    const rect = this.measure();
    if (!rect) return;

    const previous = this.lastRect;
    this.lastRect = rect;
    this.indicator.style.opacity = '1';

    if (prefersReducedMotion() || !previous) {
      this.place(rect);
      return;
    }

    const travel = Math.abs(rect.x - previous.x);
    const ratio = travel / Math.max(1, rect.width);
    const stretch = 1 + (MOTION.tabLensStretch - 1) * Math.min(1, ratio);
    const direction = rect.x >= previous.x ? 1 : -1;

    gsap.killTweensOf(this.indicator);
    this.indicator.style.transformOrigin = direction > 0 ? 'left center' : 'right center';
    gsap.set(this.indicator, { x: previous.x, width: rect.width, scaleX: 1 });

    const spring = springVars('tactile');
    this.traveling = true;

    gsap
      .timeline({
        defaults: { overwrite: 'auto' },
        onComplete: () => {
          this.traveling = false;
          this.indicator.style.transformOrigin = 'center center';
          gsap.set(this.indicator, { scaleX: 1 });
        },
      })
      .to(this.indicator, {
        scaleX: stretch,
        duration: 0.1,
        ease: 'power2.out',
      })
      .to(
        this.indicator,
        {
          x: rect.x,
          duration: spring.duration,
          ease: spring.ease,
        },
        0,
      )
      .to(
        this.indicator,
        {
          scaleX: 1,
          duration: spring.duration,
          ease: spring.ease,
        },
        0.1,
      );

    playTick();
  }

  private onSlotChange = (): void => {
    this.sync();
  };

  private onClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement | null;
    const tab = target?.closest<HTMLButtonElement>('.tab, [role="tab"]');
    if (!tab) return;
    const index = this.tabs.indexOf(tab);
    if (index < 0) return;
    this.select(index, false);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    const count = this.tabs.length;
    if (count === 0) return;

    const focused = this.tabs.findIndex(
      (tab) => tab === event.target || tab === this.root.activeElement,
    );
    const current = focused >= 0 ? focused : this.activeIndex;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        this.select(this.step(current, 1), true);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        this.select(this.step(current, -1), true);
        break;
      case 'Home':
        event.preventDefault();
        this.select(this.step(-1, 1), true);
        break;
      case 'End':
        event.preventDefault();
        this.select(this.step(0, -1), true);
        break;
      case 'Enter':
      case ' ': {
        const target = event.target as HTMLElement | null;
        const tab = target?.closest<HTMLButtonElement>('.tab, [role="tab"]');
        if (!tab) return;
        const index = this.tabs.indexOf(tab);
        if (index < 0) return;
        event.preventDefault();
        this.select(index, true);
        break;
      }
      default:
        break;
    }
  };

  private onPointerDown = (event: PointerEvent): void => {
    const target = event.target as HTMLElement | null;
    const tab = target?.closest<HTMLElement>('.tab, [role="tab"]');
    if (!tab || this.flag('disabled') || prefersReducedMotion()) return;
    gsap.to(tab, {
      scale: MOTION.tabPressScale,
      duration: duration('tabPress'),
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  private onPointerUp = (): void => {
    if (prefersReducedMotion()) return;
    for (const tab of this.tabs) {
      gsap.to(tab, {
        scale: 1,
        duration: duration('tabRelease'),
        ease: 'back.out(2.2)',
        overwrite: 'auto',
      });
    }
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.indicator);
    this.traveling = false;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }
}

if (!customElements.get('fx-tabs')) {
  customElements.define('fx-tabs', FxTabs);
}
