import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid, setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  POPOVER_MOTION,
  popoverEnterVars,
  popoverExitVars,
} from '../tokens/motion-8a';

export type PopoverPlacement =
  | 'bottom-start'
  | 'bottom'
  | 'bottom-end'
  | 'top-start'
  | 'top'
  | 'top-end'
  | 'left'
  | 'right';

export type PopoverTriggerMode = 'click' | 'manual';

const PLACEMENTS: readonly PopoverPlacement[] = [
  'bottom-start',
  'bottom',
  'bottom-end',
  'top-start',
  'top',
  'top-end',
  'left',
  'right',
];

const VIEWPORT_MARGIN = 8;

const deepActiveElement = (): HTMLElement | null => {
  if (typeof document === 'undefined') return null;
  let active: Element | null = document.activeElement;
  while (active && active.shadowRoot && active.shadowRoot.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active instanceof HTMLElement ? active : null;
};

const styles = `
  :host {
    display: inline-block;
    position: relative;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .trigger-wrap {
    display: inline-flex;
    align-items: center;
  }

  .surface {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 0;
    display: none;
    min-width: 200px;
    max-width: min(360px, calc(100vw - 16px));
    max-height: min(480px, calc(100vh - 16px));
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    overflow: visible;
    will-change: transform, opacity;
  }

  .surface:popover-open,
  .surface[data-open] {
    display: flex;
    flex-direction: column;
  }

  .surface::backdrop {
    background: transparent;
  }

  .surface:focus-visible {
    outline: none;
  }

  .arrow {
    position: absolute;
    width: 10px;
    height: 10px;
    background: var(--fx-surface-elevated, #121316);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    transform: rotate(45deg);
    pointer-events: none;
    z-index: 0;
  }

  .surface[data-side="bottom"] .arrow {
    top: -6px;
    left: var(--_arrow-x, 50%);
    margin-left: -5px;
    border-right: 0;
    border-bottom: 0;
  }

  .surface[data-side="top"] .arrow {
    bottom: -6px;
    left: var(--_arrow-x, 50%);
    margin-left: -5px;
    border-left: 0;
    border-top: 0;
  }

  .surface[data-side="right"] .arrow {
    left: -6px;
    top: var(--_arrow-y, 50%);
    margin-top: -5px;
    border-right: 0;
    border-top: 0;
  }

  .surface[data-side="left"] .arrow {
    right: -6px;
    top: var(--_arrow-y, 50%);
    margin-top: -5px;
    border-left: 0;
    border-bottom: 0;
  }

  .inner {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    max-height: inherit;
    border-radius: inherit;
    background: var(--fx-surface-elevated, #121316);
    overflow: hidden;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 14px 10px;
    border-bottom: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  .heading {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink, #f7f8f8);
    line-height: 1.3;
  }

  .body {
    padding: 12px 14px;
    overflow-y: auto;
    color: var(--fx-ink, #f7f8f8);
    line-height: 1.5;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    padding: 10px 14px 12px;
    border-top: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }
`;

const content = `
  <span class="trigger-wrap" part="trigger"><slot name="trigger"></slot></span>
  <div class="surface" part="surface" popover="manual" role="dialog" tabindex="-1">
    <span class="arrow" part="arrow" hidden aria-hidden="true"></span>
    <div class="inner" part="inner">
      <header class="header" part="header" hidden>
        <span class="heading" part="heading"></span>
        <slot name="header"></slot>
      </header>
      <div class="body" part="body"><slot></slot></div>
      <footer class="footer" part="footer" hidden><slot name="footer"></slot></footer>
    </div>
  </div>
`;

export class FxPopover extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'open',
      'placement',
      'offset',
      'heading',
      'arrow',
      'close-on-outside',
      'close-on-escape',
      'trigger-mode',
    ];
  }

  private triggerSlot!: HTMLSlotElement;
  private headerSlot!: HTMLSlotElement;
  private footerSlot!: HTMLSlotElement;
  private surface!: HTMLDivElement;
  private arrowEl!: HTMLSpanElement;
  private headerEl!: HTMLElement;
  private headingEl!: HTMLSpanElement;
  private footerEl!: HTMLElement;

  private readonly uid = nextUid('fx-popover');
  private triggerEl: HTMLElement | null = null;
  private previousFocus: HTMLElement | null = null;
  private isOpenState = false;
  private closing = false;
  private didInit = false;
  private listenersAttached = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  private reconcilePreConnectProps(): void {
    const props = [
      'open',
      'placement',
      'offset',
      'heading',
      'arrow',
      'closeOnOutside',
      'closeOnEscape',
      'triggerMode',
    ] as const;
    for (const prop of props) {
      if (Object.prototype.hasOwnProperty.call(this, prop)) {
        const val = (this as unknown as Record<string, unknown>)[prop];
        delete (this as unknown as Record<string, unknown>)[prop];
        (this as unknown as Record<string, unknown>)[prop] = val;
      }
    }
  }

  protected init(): void {
    this.triggerSlot = this.query<HTMLSlotElement>('slot[name="trigger"]');
    this.headerSlot = this.query<HTMLSlotElement>('slot[name="header"]');
    this.footerSlot = this.query<HTMLSlotElement>('slot[name="footer"]');
    this.surface = this.query<HTMLDivElement>('.surface');
    this.arrowEl = this.query<HTMLSpanElement>('.arrow');
    this.headerEl = this.query<HTMLElement>('.header');
    this.headingEl = this.query<HTMLSpanElement>('.heading');
    this.footerEl = this.query<HTMLElement>('.footer');

    this.surface.id = `${this.uid}-surface`;
    this.headingEl.id = `${this.uid}-heading`;

    this.triggerSlot.addEventListener('slotchange', this.onTriggerSlotChange);
    this.headerSlot.addEventListener('slotchange', this.updateSlots);
    this.footerSlot.addEventListener('slotchange', this.updateSlots);

    this.reconcilePreConnectProps();
    this.onTriggerSlotChange();
    this.updateSlots();
  }

  public get open(): boolean {
    return this.flag('open');
  }

  public set open(next: boolean) {
    if (next) this.setAttribute('open', '');
    else this.removeAttribute('open');
  }

  public get placement(): PopoverPlacement {
    const raw = this.getAttribute('placement');
    return PLACEMENTS.includes(raw as PopoverPlacement)
      ? (raw as PopoverPlacement)
      : 'bottom-start';
  }

  public set placement(next: PopoverPlacement) {
    setAttr(this, 'placement', next);
  }

  public get offset(): number {
    const raw = Number(this.getAttribute('offset'));
    return Number.isFinite(raw) ? raw : 8;
  }

  public set offset(next: number) {
    setAttr(this, 'offset', String(next));
  }

  public get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  public set heading(next: string) {
    if (next) setAttr(this, 'heading', next);
    else this.removeAttribute('heading');
  }

  public get arrow(): boolean {
    return this.flag('arrow');
  }

  public set arrow(next: boolean) {
    if (next) this.setAttribute('arrow', '');
    else this.removeAttribute('arrow');
  }

  public get closeOnOutside(): boolean {
    return this.getAttribute('close-on-outside') !== 'false';
  }

  public set closeOnOutside(next: boolean) {
    setAttr(this, 'close-on-outside', next ? 'true' : 'false');
  }

  public get closeOnEscape(): boolean {
    return this.getAttribute('close-on-escape') !== 'false';
  }

  public set closeOnEscape(next: boolean) {
    setAttr(this, 'close-on-escape', next ? 'true' : 'false');
  }

  public get triggerMode(): PopoverTriggerMode {
    return this.getAttribute('trigger-mode') === 'manual' ? 'manual' : 'click';
  }

  public set triggerMode(next: PopoverTriggerMode) {
    setAttr(this, 'trigger-mode', next);
  }

  public show(): void {
    if (this.isOpenState && !this.closing) return;
    this.setAttribute('open', '');
  }

  public hide(reason = 'api'): void {
    if (!this.isOpenState) {
      if (this.hasAttribute('open')) this.removeAttribute('open');
      return;
    }
    this.closeDown(reason);
  }

  public toggle(): void {
    if (this.isOpenState && !this.closing) this.hide('trigger');
    else this.show();
  }

  protected sync(): void {
    if (!this.surface) return;

    const heading = this.heading;
    this.headingEl.textContent = heading;
    this.headingEl.hidden = heading.length === 0;

    if (heading) this.surface.setAttribute('aria-labelledby', this.headingEl.id);
    else this.surface.removeAttribute('aria-labelledby');

    this.arrowEl.hidden = !this.arrow;
    this.updateSlots();

    const want = this.flag('open');
    if (!this.didInit) {
      this.didInit = true;
      if (want) this.openUp(false);
      return;
    }

    if (want) {
      if (this.closing) this.cancelClose();
      else if (!this.isOpenState) this.openUp(true);
      else this.place();
    } else if (this.isOpenState && !this.closing) {
      this.closeDown('api');
    }
  }

  private updateSlots = (): void => {
    if (!this.headerEl || !this.footerEl) return;
    const hasHeaderSlot = this.headerSlot.assignedNodes({ flatten: true }).length > 0;
    const hasFooterSlot = this.footerSlot.assignedNodes({ flatten: true }).length > 0;
    this.headerEl.hidden = this.heading.length === 0 && !hasHeaderSlot;
    this.footerEl.hidden = !hasFooterSlot;
  };

  private onTriggerSlotChange = (): void => {
    const nodes = this.triggerSlot.assignedElements({ flatten: true });
    const nextTrigger = (nodes[0] as HTMLElement | undefined) ?? null;

    if (this.triggerEl && this.triggerEl !== nextTrigger) {
      this.triggerEl.removeEventListener('click', this.onTriggerClick);
      this.triggerEl.removeAttribute('aria-haspopup');
      this.triggerEl.removeAttribute('aria-expanded');
      this.triggerEl.removeAttribute('aria-controls');
    }

    this.triggerEl = nextTrigger;
    if (this.triggerEl) {
      this.triggerEl.setAttribute('aria-haspopup', 'dialog');
      this.triggerEl.setAttribute('aria-expanded', String(this.isOpenState));
      this.triggerEl.setAttribute('aria-controls', this.surface.id);
      this.triggerEl.addEventListener('click', this.onTriggerClick);
    }
  };

  private onTriggerClick = (event: MouseEvent): void => {
    if (this.triggerMode !== 'click') return;
    event.stopPropagation();
    this.toggle();
  };

  private openUp(animate: boolean): void {
    if (this.isOpenState) return;
    this.isOpenState = true;
    this.closing = false;
    const active = deepActiveElement();
    this.previousFocus =
      active && active !== document.body && active !== document.documentElement
        ? active
        : this.triggerEl;

    if (this.triggerEl) {
      this.triggerEl.setAttribute('aria-expanded', 'true');
    }

    gsap.killTweensOf(this.surface);
    gsap.set(this.surface, { clearProps: 'opacity,transform,translate,scale' });

    if (typeof this.surface.showPopover === 'function') {
      try {
        if (!this.surface.matches(':popover-open')) this.surface.showPopover();
      } catch {
        this.surface.setAttribute('data-open', '');
      }
    } else {
      this.surface.setAttribute('data-open', '');
    }

    this.place();
    this.attachGlobalListeners();

    if (!animate || prefersReducedMotion()) {
      gsap.set(this.surface, { opacity: 1, scale: 1, x: 0, y: 0 });
    } else {
      const vars = popoverEnterVars();
      const side = this.surface.dataset.side ?? 'bottom';
      const offset = POPOVER_MOTION.offset;
      const fromX = side === 'left' ? offset : side === 'right' ? -offset : 0;
      const fromY = side === 'top' ? offset : side === 'bottom' ? -offset : 0;

      gsap.fromTo(
        this.surface,
        { opacity: 0, scale: POPOVER_MOTION.scaleFrom, x: fromX, y: fromY },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        },
      );
    }

    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-open', { bubbles: true, composed: true }),
    );
  }

  private closeDown(reason: string): void {
    if (!this.isOpenState || this.closing) return;
    this.closing = true;
    this.detachGlobalListeners();

    if (this.triggerEl) {
      this.triggerEl.setAttribute('aria-expanded', 'false');
    }

    if (prefersReducedMotion()) {
      this.finishClose(reason);
      return;
    }

    const vars = popoverExitVars();
    gsap.killTweensOf(this.surface);
    gsap.to(this.surface, {
      opacity: 0,
      scale: POPOVER_MOTION.scaleFrom,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
      onComplete: () => this.finishClose(reason),
    });
  }

  private cancelClose(): void {
    this.closing = false;
    this.attachGlobalListeners();
    if (this.triggerEl) {
      this.triggerEl.setAttribute('aria-expanded', 'true');
    }
    gsap.killTweensOf(this.surface);
    const vars = popoverEnterVars();
    gsap.to(this.surface, {
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  private finishClose(reason: string): void {
    this.closing = false;
    this.isOpenState = false;
    gsap.set(this.surface, { clearProps: 'opacity,transform' });
    this.surface.removeAttribute('data-open');

    if (
      typeof this.surface.hidePopover === 'function' &&
      this.surface.matches(':popover-open')
    ) {
      try {
        this.surface.hidePopover();
      } catch {
        // Already closed by UA.
      }
    }

    if (this.hasAttribute('open')) this.removeAttribute('open');

    const restore =
      reason === 'escape' || reason === 'api' || reason === 'trigger'
        ? this.previousFocus ?? this.triggerEl
        : null;
    this.previousFocus = null;
    if (restore && restore.isConnected) {
      restore.focus({ preventScroll: true });
    }

    this.dispatchEvent(
      new CustomEvent('fx-close', {
        detail: { reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private place = (): void => {
    const anchor = this.triggerEl ?? this;
    const anchorRect = anchor.getBoundingClientRect();
    const surfRect = this.surface.getBoundingClientRect();
    const surfW = surfRect.width || 240;
    const surfH = surfRect.height || 160;
    const gap = this.offset;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let placement = this.placement;
    const [primary, align = 'center'] = placement.split('-') as [
      'top' | 'bottom' | 'left' | 'right',
      'start' | 'end' | 'center' | undefined,
    ];

    let side = primary;
    if (
      side === 'bottom' &&
      anchorRect.bottom + gap + surfH > vh - VIEWPORT_MARGIN &&
      anchorRect.top - gap - surfH >= VIEWPORT_MARGIN
    ) {
      side = 'top';
    } else if (
      side === 'top' &&
      anchorRect.top - gap - surfH < VIEWPORT_MARGIN &&
      anchorRect.bottom + gap + surfH <= vh - VIEWPORT_MARGIN
    ) {
      side = 'bottom';
    } else if (
      side === 'right' &&
      anchorRect.right + gap + surfW > vw - VIEWPORT_MARGIN &&
      anchorRect.left - gap - surfW >= VIEWPORT_MARGIN
    ) {
      side = 'left';
    } else if (
      side === 'left' &&
      anchorRect.left - gap - surfW < VIEWPORT_MARGIN &&
      anchorRect.right + gap + surfW <= vw - VIEWPORT_MARGIN
    ) {
      side = 'right';
    }

    let left = 0;
    let top = 0;

    if (side === 'bottom' || side === 'top') {
      top =
        side === 'bottom'
          ? anchorRect.bottom + gap
          : anchorRect.top - gap - surfH;
      if (align === 'start') left = anchorRect.left;
      else if (align === 'end') left = anchorRect.right - surfW;
      else left = anchorRect.left + (anchorRect.width - surfW) / 2;
    } else {
      left =
        side === 'right'
          ? anchorRect.right + gap
          : anchorRect.left - gap - surfW;
      top = anchorRect.top + (anchorRect.height - surfH) / 2;
    }

    left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(left, vw - surfW - VIEWPORT_MARGIN),
    );
    top = Math.max(
      VIEWPORT_MARGIN,
      Math.min(top, vh - surfH - VIEWPORT_MARGIN),
    );

    this.surface.style.left = `${Math.round(left)}px`;
    this.surface.style.top = `${Math.round(top)}px`;
    this.surface.dataset.side = side;

    if (this.arrow) {
      const anchorCenterX = anchorRect.left + anchorRect.width / 2;
      const anchorCenterY = anchorRect.top + anchorRect.height / 2;
      const arrowX = Math.max(14, Math.min(surfW - 14, anchorCenterX - left));
      const arrowY = Math.max(14, Math.min(surfH - 14, anchorCenterY - top));
      this.surface.style.setProperty('--_arrow-x', `${Math.round(arrowX)}px`);
      this.surface.style.setProperty('--_arrow-y', `${Math.round(arrowY)}px`);
    }
  };

  private attachGlobalListeners(): void {
    if (this.listenersAttached) return;
    this.listenersAttached = true;
    document.addEventListener('pointerdown', this.onDocumentPointerDown, true);
    document.addEventListener('keydown', this.onDocumentKeyDown, true);
    window.addEventListener('scroll', this.place, true);
    window.addEventListener('resize', this.place);
  }

  private detachGlobalListeners(): void {
    if (!this.listenersAttached) return;
    this.listenersAttached = false;
    document.removeEventListener('pointerdown', this.onDocumentPointerDown, true);
    document.removeEventListener('keydown', this.onDocumentKeyDown, true);
    window.removeEventListener('scroll', this.place, true);
    window.removeEventListener('resize', this.place);
  }

  private onDocumentPointerDown = (event: PointerEvent): void => {
    if (!this.isOpenState || !this.closeOnOutside) return;
    const path = event.composedPath();
    for (const item of path) {
      if (!(item instanceof Node)) continue;
      if (item === this || item === this.surface) return;
      if (this.contains(item) || this.surface.contains(item)) return;
    }
    this.hide('outside');
  };

  private onDocumentKeyDown = (event: KeyboardEvent): void => {
    if (!this.isOpenState || !this.closeOnEscape) return;
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.hide('escape');
  };

  disconnectedCallback(): void {
    this.detachGlobalListeners();
    gsap.killTweensOf(this.surface);
    if (this.triggerEl) {
      this.triggerEl.removeEventListener('click', this.onTriggerClick);
    }
  }
}

if (!customElements.get('fx-popover')) {
  customElements.define('fx-popover', FxPopover);
}
