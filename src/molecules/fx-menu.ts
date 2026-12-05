import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { MENU_MOTION } from '../tokens/motion-3b';
import '../atoms/fx-icon';
import '../atoms/fx-kbd';

type MenuPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

interface MenuItem {
  id: string;
  label?: string;
  icon?: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
}

const PLACEMENTS: readonly MenuPlacement[] = [
  'bottom-start',
  'bottom-end',
  'top-start',
  'top-end',
];

const parseItems = (raw: string | null): MenuItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index): MenuItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<MenuItem>;

      if (candidate.divider) {
        return [
          {
            id:
              typeof candidate.id === 'string' ? candidate.id : `divider-${index}`,
            divider: true,
          },
        ];
      }

      if (typeof candidate.id !== 'string' || typeof candidate.label !== 'string') {
        return [];
      }

      return [
        {
          id: candidate.id,
          label: candidate.label,
          icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
          shortcut:
            typeof candidate.shortcut === 'string' ? candidate.shortcut : undefined,
          danger: candidate.danger === true,
          disabled: candidate.disabled === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
    ? CSS.supports('top: anchor(bottom)') && CSS.supports('position-anchor: --x')
    : false;

const styles = `
  :host {
    display: inline-block;
    position: relative;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .anchor {
    display: inline-flex;
    anchor-name: --fx-menu-anchor;
  }

  .menu {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 4px;
    min-width: 208px;
    max-width: min(320px, calc(100vw - 20px));
    max-height: min(360px, 70vh);
    overflow-y: auto;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    transform-origin: top left;
    will-change: transform, opacity;
    overscroll-behavior: contain;
  }

  .menu::backdrop {
    background: transparent;
  }

  .menu[data-placement^="top"] {
    transform-origin: bottom left;
  }

  .menu[data-placement$="end"] {
    transform-origin: top right;
  }

  .menu[data-placement^="top"][data-placement$="end"] {
    transform-origin: bottom right;
  }

  @supports (top: anchor(bottom)) {
    .menu {
      position-anchor: --fx-menu-anchor;
      position-try-fallbacks: flip-block, flip-inline;
    }

    .menu[data-placement^="bottom"] {
      top: anchor(bottom);
      margin-block-start: 6px;
    }

    .menu[data-placement^="top"] {
      bottom: anchor(top);
      margin-block-end: 6px;
    }

    .menu[data-placement$="start"] {
      left: anchor(left);
    }

    .menu[data-placement$="end"] {
      right: anchor(right);
    }
  }

  .menu:focus-visible {
    outline: none;
  }

  .item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 10px;
    border: 0;
    border-radius: var(--fx-radius-sm, 6px);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  .item:hover:not(:disabled),
  .item[data-active] {
    background: var(--fx-surface-hover, #1a1c20);
  }

  .item:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .item:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .item[data-danger] {
    color: var(--fx-danger, #e5484d);
  }

  .item[data-danger]:hover:not(:disabled),
  .item[data-danger][data-active] {
    background: color-mix(in srgb, var(--fx-danger) 16%, transparent);
  }

  .item-icon {
    flex: none;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .item[data-danger] .item-icon {
    color: inherit;
  }

  .item-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.3;
  }

  .item-shortcut {
    flex: none;
  }

  .divider {
    height: 1px;
    margin: 4px 6px;
    background: var(--fx-border, rgba(255, 255, 255, 0.08));
  }
`;

const content = `
  <span class="anchor" part="anchor"><slot name="trigger"></slot></span>
  <div class="menu" part="menu" popover="auto" role="menu" tabindex="-1"></div>
`;

export class FxMenu extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['items', 'placement'];
  }

  private anchor!: HTMLSpanElement;
  private menu!: HTMLDivElement;
  private triggerSlot!: HTMLSlotElement;

  private entries: MenuItem[] = [];
  private itemNodes: HTMLButtonElement[] = [];
  private activeIndex = -1;
  private isOpenState = false;
  private lastItemsRaw: string | null = null;

  private readonly uid = Math.random().toString(36).slice(2, 9);

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.anchor = this.query<HTMLSpanElement>('.anchor');
    this.menu = this.query<HTMLDivElement>('.menu');
    this.triggerSlot = this.query<HTMLSlotElement>('slot[name="trigger"]');

    this.menu.id = `fx-menu-${this.uid}`;

    this.anchor.addEventListener('click', this.onTriggerClick);
    this.anchor.addEventListener('keydown', this.onTriggerKeyDown);
    this.menu.addEventListener('keydown', this.onMenuKeyDown);
    this.menu.addEventListener('click', this.onMenuClick as EventListener);
    this.menu.addEventListener('pointermove', this.onMenuPointerMove);
    this.menu.addEventListener('toggle', this.onToggle as EventListener);
  }

  public get isOpen(): boolean {
    return this.isOpenState;
  }

  protected sync(): void {
    if (!this.menu) return;

    const placement = this.safePlacement();
    this.menu.dataset.placement = placement;

    const raw = this.getAttribute('items');
    if (raw !== this.lastItemsRaw) {
      this.lastItemsRaw = raw;
      this.entries = parseItems(raw);
      this.render();
    }
  }

  private safePlacement(): MenuPlacement {
    const raw = this.getAttribute('placement');
    return PLACEMENTS.includes(raw as MenuPlacement)
      ? (raw as MenuPlacement)
      : 'bottom-start';
  }

  private render(): void {
    this.menu.replaceChildren();
    this.itemNodes = [];

    this.entries.forEach((entry, index) => {
      if (entry.divider) {
        const divider = document.createElement('div');
        divider.className = 'divider';
        divider.setAttribute('role', 'separator');
        this.menu.append(divider);
        return;
      }

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'item';
      button.dataset.index = String(index);
      button.setAttribute('role', 'menuitem');
      button.tabIndex = -1;
      if (entry.disabled) button.disabled = true;
      if (entry.danger) button.dataset.danger = '';

      if (entry.icon) {
        const icon = document.createElement('fx-icon');
        icon.className = 'item-icon';
        icon.setAttribute('name', entry.icon);
        icon.setAttribute('size', 'sm');
        button.append(icon);
      }

      const label = document.createElement('span');
      label.className = 'item-label';
      label.textContent = entry.label ?? '';
      button.append(label);

      if (entry.shortcut) {
        const shortcut = document.createElement('fx-kbd');
        shortcut.className = 'item-shortcut';
        shortcut.setAttribute('size', 'sm');
        shortcut.textContent = entry.shortcut;
        button.append(shortcut);
      }

      this.menu.append(button);
      this.itemNodes.push(button);
    });
  }

  private show(direction: 'first' | 'last' = 'first'): void {
    if (this.isOpenState) return;
    this.isOpenState = true;

    this.menu.dataset.placement = this.safePlacement();

    // A reopen can land mid-exit; cancel the dismiss tween before promoting.
    gsap.killTweensOf([this.menu, ...this.itemNodes]);
    gsap.set(this.menu, { clearProps: 'opacity,transform' });
    this.menu.removeAttribute('data-open');

    this.activeIndex = direction === 'last' ? this.lastEnabled() : this.firstEnabled();

    if (typeof this.menu.showPopover === 'function') {
      try {
        if (!this.menu.matches(':popover-open')) this.menu.showPopover();
      } catch {
        this.menu.setAttribute('data-open', '');
      }
    } else {
      this.menu.setAttribute('data-open', '');
    }

    this.place();
    this.animateIn();
    if (this.activeIndex >= 0) this.setActive(this.activeIndex, true);
    else this.menu.focus({ preventScroll: true });
    playTick();
  }

  private hide(returnFocus: boolean): void {
    if (!this.isOpenState) return;
    this.isOpenState = false;
    this.clearActive();

    if (prefersReducedMotion()) {
      this.finishHide();
      if (returnFocus) this.focusTrigger();
      return;
    }

    gsap.killTweensOf([this.menu, ...this.itemNodes]);
    gsap.to(this.menu, {
      opacity: 0,
      y: MENU_MOTION.travel * 0.5,
      scaleY: 0.98,
      duration: MENU_MOTION.closeDuration,
      ease: MENU_MOTION.closeEase,
      onComplete: () => {
        if (!this.isOpenState) this.finishHide();
        if (returnFocus && !this.isOpenState) this.focusTrigger();
      },
    });
  }

  private finishHide(): void {
    gsap.set(this.menu, { clearProps: 'all' });
    this.menu.removeAttribute('data-open');

    if (
      typeof this.menu.hidePopover === 'function' &&
      this.menu.matches(':popover-open')
    ) {
      try {
        this.menu.hidePopover();
      } catch {
        // Already dismissed by the UA.
      }
    }
  }

  private focusTrigger(): void {
    const trigger = this.triggerSlot.assignedElements()[0] as HTMLElement | undefined;
    trigger?.focus({ preventScroll: true });
  }

  private place(): void {
    if (supportsAnchorPositioning()) {
      this.menu.removeAttribute('style');
      return;
    }

    const anchorRect = this.anchor.getBoundingClientRect();
    const menuRect = this.menu.getBoundingClientRect();
    const placement = this.safePlacement();
    const gap = 6;
    const above = placement.startsWith('top');

    let top = above
      ? anchorRect.top - menuRect.height - gap
      : anchorRect.bottom + gap;

    if (
      !above &&
      top + menuRect.height > window.innerHeight &&
      anchorRect.top > menuRect.height + gap
    ) {
      top = anchorRect.top - menuRect.height - gap;
      this.menu.dataset.placement = placement.replace('bottom', 'top');
    } else if (
      above &&
      top < 0 &&
      window.innerHeight - anchorRect.bottom > menuRect.height + gap
    ) {
      top = anchorRect.bottom + gap;
      this.menu.dataset.placement = placement.replace('top', 'bottom');
    }

    const left = placement.endsWith('end')
      ? anchorRect.right - menuRect.width
      : anchorRect.left;
    const clampedLeft = Math.max(6, Math.min(left, window.innerWidth - menuRect.width - 6));

    this.menu.style.left = `${Math.round(clampedLeft)}px`;
    this.menu.style.top = `${Math.round(Math.max(6, top))}px`;
  }

  private animateIn(): void {
    if (prefersReducedMotion()) {
      gsap.set(this.menu, { opacity: 1, y: 0, scaleY: 1 });
      gsap.set(this.itemNodes, { opacity: 1, y: 0 });
      return;
    }

    const spring = MENU_MOTION.spring;
    const upward = this.safePlacement().startsWith('top');
    const offset = MENU_MOTION.travel * (upward ? -1 : 1);

    gsap.killTweensOf([this.menu, ...this.itemNodes]);

    gsap.fromTo(
      this.menu,
      { opacity: 0, y: offset, scaleY: MENU_MOTION.scaleFrom },
      {
        opacity: 1,
        y: 0,
        scaleY: 1,
        duration: spring.duration,
        ease: spring.ease,
        overwrite: 'auto',
      },
    );

    if (this.itemNodes.length > 0) {
      gsap.fromTo(
        this.itemNodes,
        { opacity: 0, y: MENU_MOTION.travel * 0.5 },
        {
          opacity: 1,
          y: 0,
          duration: 0.2,
          ease: 'power3.out',
          stagger: MENU_MOTION.stagger,
          delay: 0.04,
          overwrite: 'auto',
        },
      );
    }
  }

  private firstEnabled(): number {
    return this.itemNodes.findIndex((node) => !node.disabled);
  }

  private lastEnabled(): number {
    for (let i = this.itemNodes.length - 1; i >= 0; i -= 1) {
      if (!this.itemNodes[i].disabled) return i;
    }
    return -1;
  }

  private step(from: number, delta: number): number {
    const count = this.itemNodes.length;
    if (count === 0) return -1;
    let next = from;
    for (let i = 0; i < count; i += 1) {
      next = (next + delta + count) % count;
      if (!this.itemNodes[next].disabled) return next;
    }
    return from;
  }

  private setActive(index: number, focus: boolean): void {
    for (const node of this.itemNodes) node.removeAttribute('data-active');
    this.activeIndex = index;
    const node = this.itemNodes[index];
    if (!node) return;
    node.setAttribute('data-active', '');
    if (focus) node.focus({ preventScroll: true });
  }

  private clearActive(): void {
    for (const node of this.itemNodes) node.removeAttribute('data-active');
    this.activeIndex = -1;
  }

  private commit(index: number): void {
    const entry = this.entries[index];
    const node = this.itemNodes.find((item) => Number(item.dataset.index) === index);
    if (!entry || !node || node.disabled) return;

    this.hide(true);

    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { id: entry.id, item: entry },
        bubbles: true,
        composed: true,
      }),
    );

    playTick();
  }

  private onTriggerClick = (): void => {
    if (this.isOpenState) this.hide(true);
    else this.show();
  };

  private onTriggerKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.show('first');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.show('last');
    }
  };

  private onMenuKeyDown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.setActive(this.step(this.activeIndex, 1), true);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.setActive(this.step(this.activeIndex, -1), true);
        break;
      case 'Home':
        event.preventDefault();
        this.setActive(this.firstEnabled(), true);
        break;
      case 'End':
        event.preventDefault();
        this.setActive(this.lastEnabled(), true);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.hide(true);
        break;
      case 'Tab':
        this.hide(false);
        break;
      default:
        break;
    }
  };

  private onMenuClick = (event: MouseEvent): void => {
    const node = event.composedPath().find(
      (target): target is HTMLElement =>
        target instanceof HTMLElement && target.classList.contains('item'),
    );
    if (!node) return;
    this.commit(Number(node.dataset.index));
  };

  private onMenuPointerMove = (event: PointerEvent): void => {
    const node = event.composedPath().find(
      (target): target is HTMLElement =>
        target instanceof HTMLElement && target.classList.contains('item'),
    );
    if (!node) return;
    const index = this.itemNodes.indexOf(node as HTMLButtonElement);
    if (index >= 0 && index !== this.activeIndex) this.setActive(index, false);
  };

  private onToggle = (event: Event): void => {
    const toggle = event as Event & { newState?: string };
    if (toggle.newState === 'closed' && this.isOpenState) {
      this.isOpenState = false;
      this.clearActive();
      gsap.set(this.menu, { clearProps: 'all' });
      this.menu.removeAttribute('data-open');
    }
  };

  disconnectedCallback(): void {
    gsap.killTweensOf([this.menu, ...this.itemNodes]);
  }
}

if (!customElements.get('fx-menu')) {
  customElements.define('fx-menu', FxMenu);
}
