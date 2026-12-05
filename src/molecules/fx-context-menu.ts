import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { CONTEXT_MENU_MOTION, contextMenuCloseVars, contextMenuOpenVars } from '../tokens/motion-3z';
import '../atoms/fx-icon';
import '../atoms/fx-kbd';

interface ContextItem {
  id: string;
  label?: string;
  icon?: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
}

const parseItems = (raw: string | null): ContextItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index): ContextItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<ContextItem>;

      if (candidate.divider) {
        return [{ id: typeof candidate.id === 'string' ? candidate.id : `divider-${index}`, divider: true }];
      }
      if (typeof candidate.id !== 'string' || typeof candidate.label !== 'string') return [];

      return [
        {
          id: candidate.id,
          label: candidate.label,
          icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
          shortcut: typeof candidate.shortcut === 'string' ? candidate.shortcut : undefined,
          danger: candidate.danger === true,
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
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .target {
    display: block;
    min-width: 0;
  }

  .menu {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 4px;
    min-width: 208px;
    max-width: min(320px, calc(100vw - 16px));
    max-height: min(360px, calc(100vh - 16px));
    overflow-y: auto;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    box-shadow: var(--fx-shadow-md, 0 16px 40px rgba(0, 0, 0, 0.5));
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    transform-origin: top left;
    will-change: transform, opacity;
    overscroll-behavior: contain;
    z-index: 2147483000;
  }

  .menu::backdrop {
    background: transparent;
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
    opacity: 0.42;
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

  .item[data-danger] .item-icon { color: inherit; }

  .item-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.3;
  }

  .item-shortcut { flex: none; }

  .divider {
    height: 1px;
    margin: 4px 6px;
    background: var(--fx-border, rgba(255, 255, 255, 0.08));
  }
`;

const content = `
  <div class="target" part="target"><slot></slot></div>
  <div class="menu" part="menu" popover="auto" role="menu" tabindex="-1"></div>
`;

export class FxContextMenu extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['items', 'disabled'];
  }

  private target!: HTMLDivElement;
  private menu!: HTMLDivElement;

  private entries: ContextItem[] = [];
  private itemNodes: HTMLButtonElement[] = [];
  private activeIndex = -1;
  private open = false;
  private lastItemsRaw: string | null = null;
  private anchorX = 0;
  private anchorY = 0;
  private readonly uid = Math.random().toString(36).slice(2, 9);

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.target = this.query<HTMLDivElement>('.target');
    this.menu = this.query<HTMLDivElement>('.menu');
    this.menu.id = `fx-context-menu-${this.uid}`;

    this.target.addEventListener('contextmenu', this.onContextMenu as EventListener);
    this.target.addEventListener('keydown', this.onTargetKeyDown);
    this.menu.addEventListener('keydown', this.onMenuKeyDown);
    this.menu.addEventListener('click', this.onMenuClick as EventListener);
    this.menu.addEventListener('pointermove', this.onMenuPointerMove);
    this.menu.addEventListener('toggle', this.onToggle as EventListener);
    this.menu.addEventListener('pointerdown', this.onMenuPointerDown as EventListener);
  }

  protected sync(): void {
    if (!this.menu) return;
    const raw = this.getAttribute('items');
    if (raw !== this.lastItemsRaw) {
      this.lastItemsRaw = raw;
      this.entries = parseItems(raw);
      this.render();
    }
  }

  public get isOpen(): boolean {
    return this.open;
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

  private show(x: number, y: number): void {
    if (this.flag('disabled')) return;
    if (this.entries.length === 0) return;
    if (this.open) this.finishHide();

    this.open = true;
    this.anchorX = x;
    this.anchorY = y;

    gsap.killTweensOf([this.menu, ...this.itemNodes]);
    gsap.set(this.menu, { clearProps: 'opacity,transform,transform-origin' });
    this.menu.removeAttribute('data-open');

    if (typeof this.menu.showPopover === 'function') {
      try {
        if (!this.menu.matches(':popover-open')) this.menu.showPopover();
      } catch {
        this.menu.setAttribute('data-open', '');
      }
    } else {
      this.menu.setAttribute('data-open', '');
    }

    this.place(x, y);
    this.animateIn();
    this.activeIndex = this.firstEnabled();
    if (this.activeIndex >= 0) this.setActive(this.activeIndex, true);
    else this.menu.focus({ preventScroll: true });
    playTick();
  }

  private hide(): void {
    if (!this.open) return;
    this.open = false;
    this.clearActive();

    if (prefersReducedMotion()) {
      this.finishHide();
      return;
    }

    const vars = contextMenuCloseVars();
    gsap.killTweensOf([this.menu, ...this.itemNodes]);
    gsap.to(this.menu, {
      opacity: 0,
      scale: 0.97,
      y: CONTEXT_MENU_MOTION.travel * 0.4,
      duration: vars.duration,
      ease: vars.ease,
      onComplete: () => {
        if (!this.open) this.finishHide();
      },
    });
  }

  private finishHide(): void {
    gsap.set(this.menu, { clearProps: 'all' });
    this.menu.removeAttribute('data-open');
    if (typeof this.menu.hidePopover === 'function' && this.menu.matches(':popover-open')) {
      try {
        this.menu.hidePopover();
      } catch {
        // Already dismissed by the UA.
      }
    }
  }

  private place(clientX: number, clientY: number): void {
    const margin = 8;
    const width = this.menu.offsetWidth;
    const height = this.menu.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const overRight = clientX + width + margin > vw;
    const overBottom = clientY + height + margin > vh;

    let left = overRight ? clientX - width : clientX;
    let top = overBottom ? clientY - height : clientY;

    left = Math.max(margin, Math.min(left, vw - width - margin));
    top = Math.max(margin, Math.min(top, vh - height - margin));

    this.menu.style.left = `${Math.round(left)}px`;
    this.menu.style.top = `${Math.round(top)}px`;

    // Origin adapts to the clamp side so the reveal always grows from the
    // cursor corner and never from an off-screen edge.
    const originX = overRight ? 'right' : 'left';
    const originY = overBottom ? 'bottom' : 'top';
    this.menu.style.transformOrigin = `${originY} ${originX}`;
    this.menu.dataset.origin = `${originY}-${originX}`;
  }

  private animateIn(): void {
    if (prefersReducedMotion()) {
      gsap.set(this.menu, { opacity: 1, scale: 1, y: 0 });
      gsap.set(this.itemNodes, { opacity: 1, y: 0 });
      return;
    }

    const vars = contextMenuOpenVars();
    const downward = this.menu.dataset.origin?.startsWith('top') ?? true;
    const offset = CONTEXT_MENU_MOTION.travel * (downward ? 1 : -1);

    gsap.killTweensOf([this.menu, ...this.itemNodes]);
    gsap.fromTo(
      this.menu,
      { opacity: 0, scale: CONTEXT_MENU_MOTION.scaleFrom, y: offset },
      { opacity: 1, scale: 1, y: 0, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );

    if (this.itemNodes.length > 0) {
      gsap.fromTo(
        this.itemNodes,
        { opacity: 0, y: CONTEXT_MENU_MOTION.travel * 0.6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.2,
          ease: 'power3.out',
          stagger: 0.024,
          delay: 0.03,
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

    const x = this.anchorX;
    const y = this.anchorY;
    this.hide();

    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { id: entry.id, item: entry, x, y },
        bubbles: true,
        composed: true,
      }),
    );
    playTick();
  }

  /** Open the menu from script (used by tests and composite hosts). */
  public openAt(x: number, y: number): void {
    this.show(x, y);
  }

  public close(): void {
    this.hide();
  }

  private onContextMenu = (event: MouseEvent): void => {
    if (this.flag('disabled')) return;
    event.preventDefault();
    this.show(event.clientX, event.clientY);
  };

  private onTargetKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;
    if (event.key === 'F10' && event.shiftKey) {
      event.preventDefault();
      const rect = this.target.getBoundingClientRect();
      this.show(rect.left + rect.width / 2, rect.top + rect.height / 2);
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
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.activeIndex >= 0) this.commit(this.activeIndex);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.hide();
        break;
      case 'Tab':
        this.hide();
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
    this.commit(Number((node as HTMLElement).dataset.index));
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

  private onMenuPointerDown = (event: PointerEvent): void => {
    event.stopPropagation();
  };

  private onToggle = (event: Event): void => {
    const toggle = event as Event & { newState?: string };
    if (toggle.newState === 'closed' && this.open) {
      this.open = false;
      this.clearActive();
      gsap.set(this.menu, { clearProps: 'all' });
      this.menu.removeAttribute('data-open');
    }
  };

  disconnectedCallback(): void {
    gsap.killTweensOf([this.menu, ...this.itemNodes]);
  }
}

if (!customElements.get('fx-context-menu')) {
  customElements.define('fx-context-menu', FxContextMenu);
}
