import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { BOTTOM_NAV_MOTION, bottomNavIconPopVars } from '../tokens/motion-7a';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-icon';

export interface BottomNavItem {
  id: string;
  label: string;
  icon: string;
  badge?: string | number;
  dot?: boolean;
  disabled?: boolean;
}

type BottomNavVariant = 'bar' | 'floating';

interface Rect {
  x: number;
  width: number;
}

interface ItemRefs {
  button: HTMLButtonElement;
  iconWrap: HTMLSpanElement;
  icon: HTMLElement;
  badge: HTMLSpanElement;
  dot: HTMLSpanElement;
  label: HTMLSpanElement;
}

const parseItems = (raw: string | null): BottomNavItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): BottomNavItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<BottomNavItem>;
      if (
        typeof candidate.id !== 'string' ||
        typeof candidate.label !== 'string' ||
        typeof candidate.icon !== 'string'
      ) {
        return [];
      }
      return [
        {
          id: candidate.id,
          label: candidate.label,
          icon: candidate.icon,
          badge:
            typeof candidate.badge === 'string' || typeof candidate.badge === 'number'
              ? candidate.badge
              : undefined,
          dot: candidate.dot === true,
          disabled: candidate.disabled === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: block;
    width: 100%;
    position: relative;
    z-index: 40;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .nav {
    position: relative;
    width: 100%;
    padding: 6px 8px;
    background: color-mix(in srgb, var(--fx-surface-elevated) 92%, transparent);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-top: 1px solid var(--fx-border);
    transition:
      transform ${BOTTOM_NAV_MOTION.autoHideDuration}s ${BOTTOM_NAV_MOTION.autoHideCssEase},
      opacity ${BOTTOM_NAV_MOTION.autoHideDuration}s ${BOTTOM_NAV_MOTION.autoHideCssEase};
  }

  :host(:not([safe-area="false"])) .nav {
    padding-bottom: calc(6px + env(safe-area-inset-bottom, 0px));
  }

  :host([variant="floating"]) {
    padding: 0 12px 12px;
  }

  :host([variant="floating"]:not([safe-area="false"])) {
    padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  }

  :host([variant="floating"]) .nav {
    max-width: 440px;
    margin: 0 auto;
    padding: 6px;
    border: 1px solid var(--fx-border-strong);
    border-radius: var(--fx-radius-pill, 999px);
    box-shadow: var(--fx-shadow-md);
  }

  :host([data-scroll-hidden]) .nav {
    transform: translateY(calc(100% + 24px));
    opacity: 0;
    pointer-events: none;
  }

  .list {
    position: relative;
    display: flex;
    align-items: stretch;
    gap: 4px;
    width: 100%;
  }

  .indicator {
    position: absolute;
    top: 2px;
    bottom: 2px;
    left: 0;
    width: 0;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-accent-subtle, rgba(79, 70, 229, 0.14));
    pointer-events: none;
    opacity: 0;
    z-index: 0;
    will-change: transform, width;
  }

  :host([variant="floating"]) .indicator {
    border-radius: var(--fx-radius-pill, 999px);
  }

  .item {
    position: relative;
    z-index: 1;
    flex: 1 1 0;
    min-width: 44px;
    min-height: 48px;
    padding: 6px 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    border-radius: var(--fx-radius-md, 10px);
    color: var(--fx-ink-muted);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: color 150ms ease, background-color 150ms ease;
  }

  :host([variant="floating"]) .item {
    border-radius: var(--fx-radius-pill, 999px);
  }

  .item:hover:not(:disabled):not([aria-current="page"]) {
    color: var(--fx-ink);
    background: var(--fx-highlight);
  }

  .item[aria-current="page"] {
    color: var(--fx-accent-text);
    font-weight: var(--fx-weight-semibold, 600);
  }

  .item:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }

  .item:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .icon-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    will-change: transform;
  }

  .badge {
    position: absolute;
    top: -5px;
    right: -10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent);
    color: var(--fx-on-accent);
    font-size: 10px;
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 1;
    font-variant-numeric: tabular-nums;
    border: 1.5px solid var(--fx-surface-elevated);
  }

  .dot {
    position: absolute;
    top: -2px;
    right: -3px;
    width: 7px;
    height: 7px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-danger);
    border: 1.5px solid var(--fx-surface-elevated);
  }

  .label {
    font-size: 11px;
    line-height: 1.15;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
`;

const content = `
  <nav class="nav" part="nav" aria-label="Bottom navigation">
    <div class="list" part="list">
      <div class="indicator" part="indicator" aria-hidden="true"></div>
    </div>
  </nav>
`;

export class FxBottomNav extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'items', 'safe-area', 'variant', 'hide-on-scroll'];
  }

  private navEl!: HTMLElement;
  private listEl!: HTMLElement;
  private indicatorEl!: HTMLElement;

  private itemsData: BottomNavItem[] = [];
  private lastItemsRaw: string | null = null;
  private itemRefs: ItemRefs[] = [];
  private activeIndex = -1;
  private didInitLayout = false;
  private traveling = false;

  private springX: SpringValue | null = null;
  private springW: SpringValue | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private lastListWidth = 0;
  private lastScrollY = 0;
  private scrollBound = false;

  get items(): BottomNavItem[] {
    return this.itemsData.slice();
  }

  set items(next: BottomNavItem[]) {
    this.itemsData = Array.isArray(next)
      ? next.filter(
          (item): item is BottomNavItem =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.label === 'string' &&
            typeof item.icon === 'string',
        )
      : [];
    this.lastItemsRaw = null;
    if (this.listEl) {
      this.reconcileItems();
      this.syncActiveState(true);
    }
  }

  get value(): string {
    return this.getAttribute('value') ?? '';
  }

  set value(next: string) {
    const str = String(next ?? '');
    if (str) this.setAttribute('value', str);
    else this.removeAttribute('value');
  }

  get variant(): BottomNavVariant {
    return this.getAttribute('variant') === 'floating' ? 'floating' : 'bar';
  }

  set variant(next: BottomNavVariant) {
    this.setAttribute('variant', next === 'floating' ? 'floating' : 'bar');
  }

  get safeArea(): boolean {
    return this.getAttribute('safe-area') !== 'false';
  }

  set safeArea(next: boolean) {
    if (next) this.removeAttribute('safe-area');
    else this.setAttribute('safe-area', 'false');
  }

  get hideOnScroll(): boolean {
    return this.hasAttribute('hide-on-scroll') && this.getAttribute('hide-on-scroll') !== 'false';
  }

  set hideOnScroll(next: boolean) {
    if (next) this.setAttribute('hide-on-scroll', '');
    else this.removeAttribute('hide-on-scroll');
  }

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.navEl = this.query<HTMLElement>('.nav');
    this.listEl = this.query<HTMLElement>('.list');
    this.indicatorEl = this.query<HTMLElement>('.indicator');

    this.springX = new SpringValue(0, {
      ...BOTTOM_NAV_MOTION.indicatorPhysics,
      restDelta: 0.05,
      restVelocity: 0.05,
      onUpdate: (x) => this.paintIndicator(x, this.springW?.value ?? 0),
      onRest: () => this.onIndicatorRest(),
    });

    this.springW = new SpringValue(0, {
      ...BOTTOM_NAV_MOTION.indicatorPhysics,
      restDelta: 0.05,
      restVelocity: 0.05,
      onUpdate: (w) => this.paintIndicator(this.springX?.value ?? 0, w),
      onRest: () => this.onIndicatorRest(),
    });

    this.listEl.addEventListener('click', this.onListClick as EventListener);
    this.listEl.addEventListener('keydown', this.onListKeyDown as EventListener);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.relayout());
      this.resizeObserver.observe(this.listEl);
    }

    if (this.itemsData.length > 0 && this.itemRefs.length === 0) {
      this.reconcileItems();
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncScrollListener();
  }

  disconnectedCallback(): void {
    this.springX?.destroy();
    this.springW?.destroy();
    this.springX = null;
    this.springW = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.teardownScrollListener();
  }

  protected sync(): void {
    if (!this.navEl) return;

    const rawItems = this.getAttribute('items');
    if (rawItems !== null && rawItems !== this.lastItemsRaw) {
      this.lastItemsRaw = rawItems;
      this.itemsData = parseItems(rawItems);
      this.reconcileItems();
    }

    this.syncScrollListener();
    this.syncActiveState(this.didInitLayout);
  }

  private syncScrollListener(): void {
    const shouldListen = this.hideOnScroll && this.isConnected;
    if (shouldListen && !this.scrollBound && typeof window !== 'undefined') {
      this.lastScrollY = window.scrollY;
      window.addEventListener('scroll', this.onWindowScroll, { passive: true });
      this.scrollBound = true;
    } else if (!shouldListen && this.scrollBound) {
      this.teardownScrollListener();
      this.removeAttribute('data-scroll-hidden');
    }
  }

  private teardownScrollListener(): void {
    if (this.scrollBound && typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.onWindowScroll);
      this.scrollBound = false;
    }
  }

  private onWindowScroll = (): void => {
    if (!this.hideOnScroll || typeof window === 'undefined') return;
    const currentY = window.scrollY;
    const delta = currentY - this.lastScrollY;
    if (Math.abs(delta) < BOTTOM_NAV_MOTION.scrollThreshold) return;
    if (delta > 0 && currentY > 40) {
      this.setAttribute('data-scroll-hidden', '');
    } else if (delta < 0) {
      this.removeAttribute('data-scroll-hidden');
    }
    this.lastScrollY = currentY;
  };

  /** Repaint existing button nodes in place (House Rule 3) whenever possible. */
  private reconcileItems(): void {
    const count = this.itemsData.length;

    while (this.itemRefs.length > count) {
      const removed = this.itemRefs.pop();
      removed?.button.remove();
    }

    for (let i = 0; i < count; i += 1) {
      const item = this.itemsData[i];
      let refs = this.itemRefs[i];

      if (!refs) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'item';
        button.setAttribute('part', 'item');

        const iconWrap = document.createElement('span');
        iconWrap.className = 'icon-wrap';

        const icon = document.createElement('fx-icon');
        icon.setAttribute('size', 'lg');
        icon.setAttribute('aria-hidden', 'true');

        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.hidden = true;

        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.hidden = true;

        iconWrap.append(icon, badge, dot);

        const label = document.createElement('span');
        label.className = 'label';

        button.append(iconWrap, label);
        this.listEl.append(button);

        refs = { button, iconWrap, icon, badge, dot, label };
        this.itemRefs.push(refs);
      }

      refs.button.dataset.id = item.id;
      refs.button.dataset.index = String(i);
      refs.button.disabled = item.disabled === true;
      refs.icon.setAttribute('name', item.icon);
      refs.label.textContent = item.label;

      if (item.badge !== undefined && String(item.badge).length > 0) {
        refs.badge.textContent = String(item.badge);
        refs.badge.hidden = false;
        refs.dot.hidden = true;
      } else {
        refs.badge.hidden = true;
        refs.dot.hidden = item.dot !== true;
      }
    }
  }

  private resolveActiveIndex(): number {
    if (this.itemsData.length === 0) return -1;
    const current = this.value;
    if (current) {
      const found = this.itemsData.findIndex((item) => item.id === current);
      if (found >= 0) return found;
    }
    const firstEnabled = this.itemsData.findIndex((item) => !item.disabled);
    return firstEnabled >= 0 ? firstEnabled : 0;
  }

  private syncActiveState(animate: boolean): void {
    const nextIndex = this.resolveActiveIndex();
    const changed = nextIndex !== this.activeIndex;
    this.activeIndex = nextIndex;

    for (let i = 0; i < this.itemRefs.length; i += 1) {
      const { button } = this.itemRefs[i];
      const active = i === nextIndex;
      if (active) {
        button.setAttribute('aria-current', 'page');
        button.tabIndex = 0;
      } else {
        button.removeAttribute('aria-current');
        button.tabIndex = -1;
      }
    }

    if (!this.didInitLayout) {
      this.didInitLayout = true;
      requestAnimationFrame(() => this.placeIndicator(this.measureActive()));
      return;
    }

    if (animate && changed) {
      this.animateIndicator();
    } else {
      this.placeIndicator(this.measureActive());
    }
  }

  private measureActive(): Rect | null {
    const refs = this.itemRefs[this.activeIndex];
    if (!refs || !this.listEl) return null;
    const listRect = this.listEl.getBoundingClientRect();
    const btnRect = refs.button.getBoundingClientRect();
    if (listRect.width === 0 || btnRect.width === 0) return null;
    return {
      x: btnRect.left - listRect.left,
      width: btnRect.width,
    };
  }

  private paintIndicator(x: number, width: number): void {
    if (!this.indicatorEl) return;
    this.indicatorEl.style.transform = `translateX(${x.toFixed(2)}px)`;
    this.indicatorEl.style.width = `${Math.max(0, width).toFixed(2)}px`;
  }

  private onIndicatorRest(): void {
    if (this.springX?.isSettled && this.springW?.isSettled) {
      this.traveling = false;
    }
  }

  private placeIndicator(rect: Rect | null): void {
    if (!this.indicatorEl) return;
    if (!rect) {
      this.indicatorEl.style.opacity = '0';
      this.traveling = false;
      return;
    }
    this.indicatorEl.style.opacity = '1';
    this.traveling = false;
    this.springX?.snap(rect.x);
    this.springW?.snap(rect.width);
    this.paintIndicator(rect.x, rect.width);
  }

  private animateIndicator(): void {
    const rect = this.measureActive();
    if (!rect) return;
    if (prefersReducedMotion() || !this.springX || !this.springW) {
      this.placeIndicator(rect);
      return;
    }
    this.indicatorEl.style.opacity = '1';
    this.traveling = true;
    this.springX.setTarget(rect.x);
    this.springW.setTarget(rect.width);
  }

  private relayout(): void {
    if (!this.listEl) return;
    const width = Math.round(this.listEl.getBoundingClientRect().width);
    if (width === 0) return;
    if (this.traveling && width === this.lastListWidth) return;
    this.lastListWidth = width;
    this.placeIndicator(this.measureActive());
  }

  private popIcon(index: number): void {
    const refs = this.itemRefs[index];
    if (!refs || prefersReducedMotion()) return;
    const vars = bottomNavIconPopVars();
    gsap.fromTo(
      refs.iconWrap,
      { scale: BOTTOM_NAV_MOTION.iconPressScale },
      {
        scale: 1,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      },
    );
  }

  private selectIndex(index: number, focus: boolean): void {
    const item = this.itemsData[index];
    const refs = this.itemRefs[index];
    if (!item || !refs || item.disabled) return;
    if (focus) refs.button.focus();

    playTick();
    this.popIcon(index);

    if (this.value !== item.id) {
      this.value = item.id;
    } else if (index !== this.activeIndex) {
      this.syncActiveState(true);
    }

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: item.id, item },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onListClick = (event: MouseEvent): void => {
    const target = event
      .composedPath()
      .find(
        (node): node is HTMLButtonElement =>
          node instanceof Node && node instanceof HTMLButtonElement && node.classList.contains('item'),
      );
    if (!target) return;
    const index = Number.parseInt(target.dataset.index ?? '', 10);
    if (!Number.isFinite(index)) return;
    this.selectIndex(index, false);
  };

  private onListKeyDown = (event: KeyboardEvent): void => {
    const count = this.itemsData.length;
    if (count === 0) return;

    const current = this.activeIndex >= 0 ? this.activeIndex : 0;
    let step = 0;
    let targetIndex = -1;

    if (event.key === 'ArrowRight') step = 1;
    else if (event.key === 'ArrowLeft') step = -1;
    else if (event.key === 'Home') targetIndex = 0;
    else if (event.key === 'End') targetIndex = count - 1;
    else return;

    event.preventDefault();

    if (targetIndex === -1) {
      for (let offset = 1; offset <= count; offset += 1) {
        const candidate = (current + step * offset + count) % count;
        if (!this.itemsData[candidate]?.disabled) {
          targetIndex = candidate;
          break;
        }
      }
    } else {
      const dir = event.key === 'Home' ? 1 : -1;
      for (let offset = 0; offset < count; offset += 1) {
        const candidate = (targetIndex + dir * offset + count) % count;
        if (!this.itemsData[candidate]?.disabled) {
          targetIndex = candidate;
          break;
        }
      }
    }

    if (targetIndex >= 0) {
      this.selectIndex(targetIndex, true);
    }
  };
}

if (!customElements.get('fx-bottom-nav')) {
  customElements.define('fx-bottom-nav', FxBottomNav);
}
