import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { DRAWER_MOTION, prefersReducedMotion, spatialVars } from '../tokens/motion';
import { DRAWER_DETENT_MOTION, drawerDetentSpringOptions } from '../tokens/motion';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-close-button';

/** One pointer sample in a short history buffer used to derive release velocity. */
interface DragSample {
  y: number;
  t: number;
}

type DrawerSide = 'right' | 'left' | 'top' | 'bottom';
type DrawerSize = 'sm' | 'md' | 'lg';

const SIDES: readonly DrawerSide[] = ['right', 'left', 'top', 'bottom'];
const SIZES: readonly DrawerSize[] = ['sm', 'md', 'lg'];
type RequestCloseReason = 'escape' | 'backdrop' | 'close-button' | 'drag';

const deepActiveElement = (): HTMLElement | null => {
  if (typeof document === 'undefined') return null;
  let active: Element | null = document.activeElement;
  while (active && active.shadowRoot && active.shadowRoot.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active instanceof HTMLElement ? active : null;
};

/**
 * Detent syntax: comma-separated viewport ratios in `(0.15, 0.98]`, optionally
 * using the `half` (0.5) and `full` (0.92) keywords.
 * e.g. `detents="half,full"` or `detents="0.4,0.75,0.92"`.
 */
const DETENT_KEYWORDS: Readonly<Record<string, number>> = {
  half: 0.5,
  full: 0.92,
};

const parseDetents = (raw: string | null): number[] => {
  if (!raw) return [];
  const values = raw
    .split(',')
    .map((part) => {
      const token = part.trim().toLowerCase();
      if (token in DETENT_KEYWORDS) return DETENT_KEYWORDS[token];
      return Number.parseFloat(token);
    })
    .filter((num) => Number.isFinite(num) && num > 0.15 && num <= 0.98);
  return Array.from(new Set(values)).sort((a, b) => a - b);
};

const styles = `
  :host {
    display: contents;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .dialog {
    --_w: 400px;
    --_kb-offset: 0px;

    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--fx-ink);
    overflow: hidden;
  }

  :host([size="sm"]) .dialog { --_w: 320px; }
  :host([size="md"]) .dialog { --_w: 400px; }
  :host([size="lg"]) .dialog { --_w: 480px; }

  .dialog::backdrop {
    background: color-mix(in srgb, #050608 50%, transparent);
    backdrop-filter: blur(0px);
    animation: fx-drawer-backdrop-in 460ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
  }

  .dialog[data-closing]::backdrop {
    animation: fx-drawer-backdrop-out 220ms ease forwards;
  }

  :host([modal="false"]) .dialog {
    pointer-events: none;
    z-index: 40;
  }

  :host([modal="false"]) .dialog::backdrop {
    display: none;
  }

  @keyframes fx-drawer-backdrop-in {
    from { opacity: 0; backdrop-filter: blur(0px); }
    to { opacity: 1; backdrop-filter: blur(4px); }
  }

  @keyframes fx-drawer-backdrop-out {
    from { opacity: 1; backdrop-filter: blur(4px); }
    to { opacity: 0; backdrop-filter: blur(0px); }
  }

  .panel {
    position: absolute;
    top: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    width: min(90vw, var(--_w));
    height: 100%;
    border-left: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    box-shadow: var(--fx-shadow-md, -12px 0 32px rgba(0, 0, 0, 0.4));
    overflow: hidden;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    pointer-events: auto;
    will-change: transform, height;
  }

  :host([side="left"]) .panel {
    right: auto;
    left: 0;
    border-left: 0;
    border-right: 1px solid var(--fx-border-strong);
    box-shadow: var(--fx-shadow-md, 12px 0 32px rgba(0, 0, 0, 0.4));
  }

  :host([side="top"]) .panel {
    top: 0;
    right: 0;
    bottom: auto;
    left: 0;
    width: 100%;
    height: auto;
    max-height: 85vh;
    border-left: 0;
    border-bottom: 1px solid var(--fx-border-strong);
    border-radius: 0 0 var(--fx-radius-lg, 16px) var(--fx-radius-lg, 16px);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
  }

  :host([side="bottom"]) .panel {
    top: auto;
    right: 0;
    bottom: var(--_kb-offset, 0px);
    left: 0;
    width: 100%;
    height: auto;
    max-height: 98vh;
    border-left: 0;
    border-top: 1px solid var(--fx-border-strong);
    border-radius: var(--fx-radius-lg, 16px) var(--fx-radius-lg, 16px) 0 0;
    box-shadow: var(--fx-shadow-md, 0 -12px 32px rgba(0, 0, 0, 0.4));
  }

  :host([side="bottom"]:not([detents])) .panel {
    max-height: 85vh;
  }

  .handle {
    display: none;
    align-items: center;
    justify-content: center;
    min-height: 28px;
    /* 4px inset keeps the outer focus ring inside the clipped panel edge. */
    margin: 4px 4px 0;
    padding: 10px 0 4px;
    border-radius: var(--fx-radius-md, 10px);
    cursor: grab;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
  }

  :host([side="bottom"]) .handle {
    display: flex;
  }

  .handle:active {
    cursor: grabbing;
  }

  .handle:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .grip {
    display: block;
    width: 44px;
    height: 4px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-border-strong);
  }

  .header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px 14px 10px 20px;
  }

  :host([side="bottom"]) .header {
    padding-top: 6px;
  }

  .title {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.3;
  }

  .close {
    flex: none;
    margin: -4px -2px 0 0;
  }

  /* Narrow phones always get a 44px close target, even when coarse-pointer
     media emulation is unavailable. --fx-close-size on the host still wins. */
  @media (max-width: 480px) {
    .close {
      --_size: 44px;
      --_icon: 16px;
    }
  }

  .body {
    flex: 1;
    min-height: 0;
    padding: 2px 20px 20px;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    overflow-wrap: break-word;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.55;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    padding: 14px 20px 18px;
    border-top: 1px solid var(--fx-border);
  }

  @media (prefers-reduced-motion: reduce) {
    .dialog::backdrop {
      animation: none;
      opacity: 1;
      backdrop-filter: blur(3px);
    }

    .dialog[data-closing]::backdrop {
      animation: none;
    }

    .handle {
      cursor: default;
    }
  }
`;

const content = `
  <dialog class="dialog" part="dialog">
    <div class="panel" part="panel">
      <div class="handle" part="handle"><span class="grip"></span></div>
      <header class="header" part="header">
        <h2 class="title" part="title"></h2>
        <fx-close-button class="close" part="close" size="sm" label="Close drawer"></fx-close-button>
      </header>
      <div class="body" part="body"><slot></slot></div>
      <footer class="footer" part="footer" hidden><slot name="footer"></slot></footer>
    </div>
  </dialog>
`;

export class FxDrawer extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'open',
      'side',
      'heading',
      'title',
      'size',
      'dismissible',
      'detents',
      'active-detent',
      'modal',
    ];
  }

  private dialog!: HTMLDialogElement;
  private panel!: HTMLDivElement;
  private handle!: HTMLDivElement;
  private header!: HTMLElement;
  private titleEl!: HTMLHeadingElement;
  private closeButton!: HTMLElement;
  private footer!: HTMLElement;
  private footerSlot!: HTMLSlotElement;

  private readonly uid = nextUid('fx-drawer');
  private isOpenState = false;
  private closing = false;
  private didInit = false;

  private previousFocus: HTMLElement | null = null;

  private dragging = false;
  private dragStartY = 0;
  private dragStartTime = 0;
  private dragOffset = 0;
  private dragStartHeight = 0;
  private dragDownOffset = 0;

  /* Recent (y, timestamp) samples + spatial SpringValue instances so drag
     releases conserve velocity for both single-height dismiss and multi-detent snaps. */
  private dragSamples: DragSample[] = [];
  private dragSpring: SpringValue | null = null;
  private detentSpring: SpringValue | null = null;
  private dragHeight = 1;
  private viewportListening = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.dialog = this.query<HTMLDialogElement>('.dialog');
    this.panel = this.query<HTMLDivElement>('.panel');
    this.handle = this.query<HTMLDivElement>('.handle');
    this.header = this.query<HTMLElement>('.header');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.closeButton = this.query<HTMLElement>('.close');
    this.footer = this.query<HTMLElement>('.footer');
    this.footerSlot = this.query<HTMLSlotElement>('slot[name="footer"]');

    this.titleEl.id = `${this.uid}-title`;

    this.closeButton.addEventListener('fx-close', this.onCloseClick);
    this.dialog.addEventListener('keydown', this.onKeyDown);
    this.dialog.addEventListener('cancel', this.onCancel);
    this.dialog.addEventListener('click', this.onBackdropClick);
    this.dialog.addEventListener('close', this.onNativeClose);
    this.footerSlot.addEventListener('slotchange', this.updateFooter);

    this.handle.addEventListener('pointerdown', this.onPointerDown);
    this.handle.addEventListener('pointermove', this.onPointerMove);
    this.handle.addEventListener('pointerup', this.onPointerUp);
    this.handle.addEventListener('pointercancel', this.onPointerUp);
    this.handle.addEventListener('keydown', this.onHandleKeyDown);
  }

  public get open(): boolean {
    return this.flag('open');
  }

  public set open(next: boolean) {
    if (next) this.setAttribute('open', '');
    else this.removeAttribute('open');
  }

  public get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  public set heading(next: string) {
    if (next) this.setAttribute('heading', next);
    else this.removeAttribute('heading');
  }

  public show(): void {
    if (this.isOpenState && !this.closing) return;
    this.setAttribute('open', '');
  }

  public hide(reason = 'api'): void {
    if (!this.isOpenState) return;
    this.requestClose(reason, false);
  }

  public close(reason = 'api'): void {
    this.hide(reason);
  }

  public get isOpen(): boolean {
    return this.isOpenState;
  }

  public get activeDetent(): number {
    const detents = this.detentList();
    if (detents.length === 0) return 0;
    return this.clampDetentIndex(this.readActiveDetentAttr(), detents.length);
  }

  public snapToDetent(index: number): void {
    const detents = this.detentList();
    if (detents.length === 0 || this.safeSide() !== 'bottom') return;

    const clamped = this.clampDetentIndex(index, detents.length);
    const prev = this.activeDetent;
    if (this.getAttribute('active-detent') !== String(clamped)) {
      this.setAttribute('active-detent', String(clamped));
    }

    if (this.isOpenState && !this.closing) {
      this.animateToDetent(clamped, 0);
    }

    if (clamped !== prev) {
      this.emitDetentChange(clamped, detents[clamped]);
    }
  }

  private detentList(): number[] {
    return parseDetents(this.getAttribute('detents'));
  }

  private readActiveDetentAttr(): number {
    const raw = this.getAttribute('active-detent');
    const parsed = raw === null ? 0 : Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private clampDetentIndex(index: number, count: number): number {
    if (count <= 0) return 0;
    return Math.min(count - 1, Math.max(0, Math.round(index)));
  }

  private detentLabel(fraction: number | undefined): string {
    if (fraction === undefined) return '';
    if (Math.abs(fraction - DETENT_KEYWORDS.half) < 0.001) return 'Half height';
    if (Math.abs(fraction - DETENT_KEYWORDS.full) < 0.001) return 'Full height';
    return `${Math.round(fraction * 100)}% height`;
  }

  /**
   * The drag handle is a real keyboard control only when a bottom drawer has
   * detents to move between; otherwise it stays a pointer-only affordance.
   */
  private syncHandle(detents: number[]): void {
    if (!this.handle) return;
    const interactive = this.safeSide() === 'bottom' && detents.length > 0;
    if (!interactive) {
      this.handle.removeAttribute('role');
      this.handle.removeAttribute('tabindex');
      this.handle.removeAttribute('aria-label');
      this.handle.removeAttribute('aria-orientation');
      this.handle.removeAttribute('aria-valuemin');
      this.handle.removeAttribute('aria-valuemax');
      this.handle.removeAttribute('aria-valuenow');
      this.handle.removeAttribute('aria-valuetext');
      return;
    }

    const index = this.activeDetent;
    this.handle.tabIndex = 0;
    this.handle.setAttribute('role', 'slider');
    this.handle.setAttribute('aria-label', 'Resize drawer');
    this.handle.setAttribute('aria-orientation', 'vertical');
    this.handle.setAttribute('aria-valuemin', '0');
    this.handle.setAttribute('aria-valuemax', String(detents.length - 1));
    this.handle.setAttribute('aria-valuenow', String(index));
    this.handle.setAttribute('aria-valuetext', this.detentLabel(detents[index]));
  }

  private viewportHeight(): number {
    if (typeof window === 'undefined') return 800;
    return window.visualViewport?.height ?? window.innerHeight ?? 800;
  }

  private detentHeightPx(index: number, detents: number[]): number {
    const clamped = this.clampDetentIndex(index, detents.length);
    const fraction = detents[clamped] ?? 0.5;
    return Math.round(this.viewportHeight() * fraction);
  }

  private isModal(): boolean {
    return this.getAttribute('modal') !== 'false';
  }

  private isDismissible(): boolean {
    return this.getAttribute('dismissible') !== 'false';
  }

  private safeSide(): DrawerSide {
    const raw = this.getAttribute('side');
    return SIDES.includes(raw as DrawerSide) ? (raw as DrawerSide) : 'right';
  }

  private safeSize(): DrawerSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as DrawerSize) ? (raw as DrawerSize) : 'md';
  }

  protected sync(): void {
    if (!this.dialog) return;

    const title = this.getAttribute('heading') || this.getAttribute('title') || '';
    const dismissible = this.isDismissible();

    this.titleEl.textContent = title;
    this.titleEl.hidden = title.length === 0;
    this.closeButton.hidden = !dismissible;
    this.header.hidden = title.length === 0 && !dismissible;

    if (title) this.dialog.setAttribute('aria-labelledby', this.titleEl.id);
    else this.dialog.removeAttribute('aria-labelledby');

    const side = this.safeSide();
    if (this.getAttribute('side') !== side) this.setAttribute('side', side);

    const size = this.safeSize();
    if (this.getAttribute('size') !== size) this.setAttribute('size', size);

    const detents = this.detentList();
    this.syncHandle(detents);

    if (this.isOpenState && !this.closing && side === 'bottom' && detents.length > 0 && !this.dragging) {
      const idx = this.activeDetent;
      if (this.getAttribute('active-detent') !== String(idx)) {
        this.setAttribute('active-detent', String(idx));
      }
      this.animateToDetent(idx, 0);
    } else if (side !== 'bottom' || detents.length === 0) {
      this.panel.style.height = '';
    }

    const want = this.flag('open');

    if (!this.didInit) {
      this.didInit = true;
      if (want) this.openUp(false);
      return;
    }

    if (want) {
      if (this.closing) this.cancelClose();
      else if (!this.isOpenState) this.openUp(true);
    } else if (this.isOpenState && !this.closing) {
      this.requestClose('programmatic', false);
    }
  }

  private updateFooter = (): void => {
    this.footer.hidden = this.footerSlot.assignedNodes({ flatten: true }).length === 0;
  };

  private openUp(animate: boolean): void {
    if (this.isOpenState) return;
    this.isOpenState = true;
    this.dragging = false;
    this.dragOffset = 0;
    this.dragDownOffset = 0;
    this.previousFocus = deepActiveElement();
    this.dialog.removeAttribute('data-closing');

    const modal = this.isModal();
    try {
      if (!this.dialog.open) {
        if (modal) this.dialog.showModal();
        else this.dialog.show();
      }
    } catch {
      this.dialog.setAttribute('open', '');
    }

    const side = this.safeSide();
    const detents = this.detentList();
    if (side === 'bottom' && detents.length > 0) {
      const idx = this.activeDetent;
      this.panel.style.height = `${this.detentHeightPx(idx, detents)}px`;
    } else {
      this.panel.style.height = '';
    }

    this.attachViewportListeners();

    gsap.killTweensOf(this.panel);

    if (!animate || prefersReducedMotion()) {
      gsap.set(this.panel, { xPercent: 0, yPercent: 0, x: 0, y: 0 });
    } else {
      const from =
        side === 'bottom'
          ? { yPercent: 100, xPercent: 0 }
          : side === 'top'
            ? { yPercent: -100, xPercent: 0 }
            : { xPercent: side === 'right' ? 100 : -100, yPercent: 0 };

      gsap.fromTo(
        this.panel,
        from,
        {
          xPercent: 0,
          yPercent: 0,
          duration: DRAWER_MOTION.enterDuration,
          ease: DRAWER_MOTION.enterEase,
          overwrite: 'auto',
        },
      );
    }

    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-open', { bubbles: true, composed: true }),
    );
  }

  private animateToDetent(index: number, initialVelocityPxPerSec: number): void {
    const detents = this.detentList();
    if (detents.length === 0) return;

    const targetPx = this.detentHeightPx(index, detents);
    const currentPx = this.panel.offsetHeight || targetPx;

    this.panel.style.transform = '';

    if (prefersReducedMotion()) {
      this.detentSpring?.destroy();
      this.detentSpring = null;
      this.panel.style.height = `${targetPx}px`;
      return;
    }

    this.detentSpring?.destroy();
    this.detentSpring = new SpringValue(
      currentPx,
      drawerDetentSpringOptions({
        onUpdate: (h) => {
          if (this.panel && this.isOpenState && !this.closing) {
            this.panel.style.height = `${Math.max(80, h).toFixed(2)}px`;
          }
        },
      }),
    );
    this.detentSpring.snap(currentPx);
    this.detentSpring.setTarget(targetPx, initialVelocityPxPerSec);
  }

  private emitDetentChange(index: number, detent: number): void {
    this.syncHandle(this.detentList());
    this.dispatchEvent(
      new CustomEvent('fx-detent-change', {
        detail: { index, detent },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onHandleKeyDown = (event: KeyboardEvent): void => {
    const detents = this.detentList();
    if (detents.length === 0 || this.safeSide() !== 'bottom') return;
    if (!this.isOpenState || this.closing) return;

    const current = this.activeDetent;
    let next = -1;
    if (event.key === 'ArrowUp') next = Math.min(detents.length - 1, current + 1);
    else if (event.key === 'ArrowDown') next = Math.max(0, current - 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = detents.length - 1;
    else if (event.key === 'Enter' || event.key === ' ') {
      next = current < detents.length - 1 ? current + 1 : 0;
    } else return;

    event.preventDefault();
    if (next !== current) this.snapToDetent(next);
  };

  private requestClose(reason: string, drag: boolean): void {
    if (!this.isOpenState || this.closing) return;
    this.closing = true;
    this.dialog.dataset.closing = '';

    this.dragSpring?.destroy();
    this.dragSpring = null;
    this.detentSpring?.destroy();
    this.detentSpring = null;

    const finish = (): void => this.finishClose(reason);

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    gsap.killTweensOf(this.panel);

    if (drag) {
      gsap.to(this.panel, {
        y: this.panel.offsetHeight,
        duration: DRAWER_MOTION.exitDuration,
        ease: DRAWER_MOTION.exitEase,
        overwrite: 'auto',
        onComplete: finish,
      });
      return;
    }

    const side = this.safeSide();
    const to =
      side === 'bottom'
        ? { yPercent: 100 }
        : side === 'top'
          ? { yPercent: -100 }
          : { xPercent: side === 'right' ? 100 : -100 };

    gsap.to(this.panel, {
      ...to,
      duration: DRAWER_MOTION.exitDuration,
      ease: DRAWER_MOTION.exitEase,
      overwrite: 'auto',
      onComplete: finish,
    });
  }

  private cancelClose(): void {
    this.closing = false;
    this.dialog.removeAttribute('data-closing');
    gsap.killTweensOf(this.panel);
    const vars = spatialVars();
    gsap.to(this.panel, {
      xPercent: 0,
      yPercent: 0,
      y: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  private finishClose(reason: string): void {
    this.closing = false;
    this.isOpenState = false;
    this.dialog.removeAttribute('data-closing');
    this.detachViewportListeners();
    this.dialog.style.removeProperty('--_kb-offset');
    this.panel.style.height = '';
    gsap.set(this.panel, { clearProps: 'transform' });

    if (this.dialog.open) this.dialog.close();
    if (this.hasAttribute('open')) this.removeAttribute('open');

    const restore = this.previousFocus;
    this.previousFocus = null;
    if (restore && restore.isConnected) {
      try {
        restore.focus({ preventScroll: true });
      } catch {
        // Ignore if element is no longer focusable.
      }
    }

    this.dispatchEvent(
      new CustomEvent('fx-close', {
        detail: { reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private dispatchRequestClose(reason: RequestCloseReason): boolean {
    const reqEvent = new CustomEvent('fx-request-close', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { reason },
    });
    return this.dispatchEvent(reqEvent);
  }

  private attachViewportListeners(): void {
    if (this.viewportListening || this.safeSide() !== 'bottom') return;
    if (typeof window === 'undefined' || !window.visualViewport) return;
    this.viewportListening = true;
    window.visualViewport.addEventListener('resize', this.onViewportChange);
    window.visualViewport.addEventListener('scroll', this.onViewportChange);
    this.onViewportChange();
  }

  private detachViewportListeners(): void {
    if (!this.viewportListening) return;
    this.viewportListening = false;
    if (typeof window !== 'undefined' && window.visualViewport) {
      window.visualViewport.removeEventListener('resize', this.onViewportChange);
      window.visualViewport.removeEventListener('scroll', this.onViewportChange);
    }
  }

  private onViewportChange = (): void => {
    if (!this.isOpenState || this.safeSide() !== 'bottom') return;
    const vv = window.visualViewport;
    if (!vv) return;
    const offset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    this.dialog.style.setProperty('--_kb-offset', `${offset}px`);
  };

  private onCloseClick = (event: Event): void => {
    event.stopPropagation();
    if (!this.dispatchRequestClose('close-button')) return;
    this.requestClose('close-button', false);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    if (event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    if (!this.isDismissible()) return;
    if (!this.dispatchRequestClose('escape')) return;
    this.requestClose('escape', false);
  };

  private onCancel = (event: Event): void => {
    event.preventDefault();
    if (!this.isDismissible()) return;
    if (!this.dispatchRequestClose('escape')) return;
    this.requestClose('escape', false);
  };

  private onBackdropClick = (event: MouseEvent): void => {
    if (!this.isModal()) return;
    if (event.target === this.dialog && this.isDismissible()) {
      if (!this.dispatchRequestClose('backdrop')) return;
      this.requestClose('backdrop', false);
    }
  };

  private onNativeClose = (): void => {
    if (this.isOpenState && !this.closing) {
      this.isOpenState = false;
      this.detachViewportListeners();
      if (this.hasAttribute('open')) this.removeAttribute('open');
      const restore = this.previousFocus;
      this.previousFocus = null;
      if (restore && restore.isConnected) {
        try {
          restore.focus({ preventScroll: true });
        } catch {
          // Ignore if element is no longer focusable.
        }
      }
    }
  };

  disconnectedCallback(): void {
    this.dragSpring?.destroy();
    this.dragSpring = null;
    this.detentSpring?.destroy();
    this.detentSpring = null;
    this.detachViewportListeners();
    this.dragging = false;
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (!this.isOpenState || this.closing || this.safeSide() !== 'bottom') return;

    this.dragging = true;
    this.dragOffset = 0;
    this.dragDownOffset = 0;
    this.dragStartY = event.clientY;
    this.dragStartTime = performance.now();
    this.dragHeight = this.panel.offsetHeight || 1;
    this.dragStartHeight = this.dragHeight;
    this.dragSamples = [{ y: event.clientY, t: this.dragStartTime }];

    this.detentSpring?.destroy();
    this.detentSpring = null;

    try {
      this.handle.setPointerCapture(event.pointerId);
    } catch {
      // Pointer already released; the move/up handlers will no-op.
    }

    const detents = this.detentList();
    if (detents.length === 0) {
      // Legacy single-height bottom-sheet drag-to-dismiss.
      this.dragSpring?.destroy();
      this.dragSpring = new SpringValue(0, {
        preset: 'spatial',
        restDelta: 0.5,
        restVelocity: 0.5,
        onUpdate: (value) => {
          if (this.panel) this.panel.style.transform = `translateY(${Math.max(0, value).toFixed(2)}px)`;
        },
        onRest: () => {
          if (this.panel && this.dragSpring?.target === 0) this.panel.style.transform = '';
        },
      });
    }

    gsap.killTweensOf(this.panel);
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.dragging) return;
    const now = performance.now();
    const rawDelta = event.clientY - this.dragStartY;

    this.dragSamples.push({ y: event.clientY, t: now });
    while (this.dragSamples.length > 2 && now - this.dragSamples[0].t > 90) {
      this.dragSamples.shift();
    }

    const detents = this.detentList();
    if (detents.length > 0) {
      const minH = this.detentHeightPx(0, detents);
      const maxH = this.detentHeightPx(detents.length - 1, detents);
      const targetH = this.dragStartHeight - rawDelta;

      if (targetH >= minH) {
        const clampedH =
          targetH > maxH ? maxH + (targetH - maxH) * 0.25 : targetH;
        this.dragDownOffset = 0;
        this.panel.style.height = `${clampedH.toFixed(2)}px`;
        this.panel.style.transform = '';
      } else {
        const overDown = minH - targetH;
        const downPx = this.isDismissible() ? overDown : overDown * 0.25;
        this.dragDownOffset = downPx;
        this.panel.style.height = `${minH}px`;
        this.panel.style.transform = `translateY(${downPx.toFixed(2)}px)`;
      }
      return;
    }

    const offset = Math.max(0, rawDelta);
    this.dragOffset = offset;
    this.panel.style.transform = `translateY(${offset.toFixed(2)}px)`;
  };

  /** Signed release velocity in px/s (+ downward, - upward). */
  private signedReleaseVelocity(): number {
    if (this.dragSamples.length < 2) return 0;
    const first = this.dragSamples[0];
    const last = this.dragSamples[this.dragSamples.length - 1];
    const dt = (last.t - first.t) / 1000;
    if (dt <= 0) return 0;
    return (last.y - first.y) / dt;
  }

  private onPointerUp = (): void => {
    if (!this.dragging) return;
    this.dragging = false;

    const detents = this.detentList();
    if (detents.length > 0) {
      this.handleDetentPointerUp(detents);
      return;
    }

    const height = this.dragHeight || this.panel.offsetHeight || 1;
    const velocity = Math.max(0, this.signedReleaseVelocity());
    const flickPxPerSec = DRAWER_MOTION.flickVelocity * 1000;

    const shouldDismiss =
      this.isDismissible() &&
      (this.dragOffset > height * DRAWER_MOTION.dragDismissRatio ||
        velocity > flickPxPerSec);

    if (shouldDismiss && this.dispatchRequestClose('drag')) {
      this.dragSpring?.destroy();
      this.dragSpring = null;
      this.requestClose('drag', true);
      return;
    }

    if (prefersReducedMotion() || !this.dragSpring) {
      this.dragSpring?.destroy();
      this.dragSpring = null;
      this.panel.style.transform = '';
      return;
    }

    this.dragSpring.snap(this.dragOffset);
    this.dragSpring.setTarget(0, velocity);
  };

  private handleDetentPointerUp(detents: number[]): void {
    const velocity = this.signedReleaseVelocity();
    const flickThreshold = DRAWER_DETENT_MOTION.flickVelocity * 1000;
    const currentIdx = this.activeDetent;
    const minH = this.detentHeightPx(0, detents);

    if (velocity < -flickThreshold) {
      const nextIdx = Math.min(detents.length - 1, currentIdx + 1);
      this.commitDetentDrag(nextIdx, detents, -velocity);
      return;
    }

    if (velocity > flickThreshold) {
      if (currentIdx > 0) {
        this.commitDetentDrag(currentIdx - 1, detents, -velocity);
        return;
      }
      if (this.isDismissible() && this.dispatchRequestClose('drag')) {
        this.requestClose('drag', true);
        return;
      }
      this.commitDetentDrag(0, detents, 0);
      return;
    }

    if (
      this.dragDownOffset > minH * DRAWER_DETENT_MOTION.dragDismissRatio &&
      this.isDismissible() &&
      this.dispatchRequestClose('drag')
    ) {
      this.requestClose('drag', true);
      return;
    }

    const currentFrac = (this.panel.offsetHeight || minH) / Math.max(1, this.viewportHeight());
    let closestIdx = 0;
    let closestDist = Infinity;
    detents.forEach((d, i) => {
      const dist = Math.abs(d - currentFrac);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    });

    this.commitDetentDrag(closestIdx, detents, -velocity);
  }

  private commitDetentDrag(
    nextIdx: number,
    detents: number[],
    heightVelocityPxPerSec: number,
  ): void {
    const prev = this.activeDetent;
    if (this.getAttribute('active-detent') !== String(nextIdx)) {
      this.setAttribute('active-detent', String(nextIdx));
    }
    this.animateToDetent(nextIdx, heightVelocityPxPerSec);
    if (nextIdx !== prev) {
      this.emitDetentChange(nextIdx, detents[nextIdx]);
    }
  }
}

if (!customElements.get('fx-drawer')) {
  customElements.define('fx-drawer', FxDrawer);
}
