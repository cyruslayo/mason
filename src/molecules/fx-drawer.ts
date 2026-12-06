import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { DRAWER_MOTION, prefersReducedMotion, spatialVars } from '../tokens/motion';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-close-button';

/** One pointer sample in a short history buffer used to derive release velocity. */
interface DragSample {
  y: number;
  t: number;
}

type DrawerSide = 'right' | 'left' | 'bottom';
type DrawerSize = 'sm' | 'md' | 'lg';

const SIDES: readonly DrawerSide[] = ['right', 'left', 'bottom'];
const SIZES: readonly DrawerSize[] = ['sm', 'md', 'lg'];

const styles = `
  :host {
    display: contents;
  }

  :host([hidden]) {
    display: none;
  }

  .dialog {
    --_w: 400px;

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
    will-change: transform;
  }

  :host([side="left"]) .panel {
    right: auto;
    left: 0;
    border-left: 0;
    border-right: 1px solid var(--fx-border-strong);
    box-shadow: var(--fx-shadow-md, 12px 0 32px rgba(0, 0, 0, 0.4));
  }

  :host([side="bottom"]) .panel {
    top: auto;
    right: 0;
    bottom: 0;
    left: 0;
    width: 100%;
    height: auto;
    max-height: 85vh;
    border-left: 0;
    border-top: 1px solid var(--fx-border-strong);
    border-radius: var(--fx-radius-lg, 16px) var(--fx-radius-lg, 16px) 0 0;
    box-shadow: var(--fx-shadow-md, 0 -12px 32px rgba(0, 0, 0, 0.4));
  }

  .handle {
    display: none;
    align-items: center;
    justify-content: center;
    height: 22px;
    padding-top: 8px;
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

  .header[hidden] {
    display: none;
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

  .body {
    padding: 2px 20px 20px;
    overflow-y: auto;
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

  .footer[hidden] {
    display: none;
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
    return ['open', 'side', 'title', 'size', 'dismissible'];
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

  private dragging = false;
  private dragStartY = 0;
  private dragStartTime = 0;
  private dragOffset = 0;

  /* Recent (y, timestamp) samples + a spatial SpringValue so an under-threshold
     release springs back with the real release velocity conserved, while a fast
     flick or past-threshold drag dismisses along the fling trajectory. */
  private dragSamples: DragSample[] = [];
  private dragSpring: SpringValue | null = null;
  private dragHeight = 1;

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
    this.dialog.addEventListener('cancel', this.onCancel);
    this.dialog.addEventListener('click', this.onBackdropClick);
    this.dialog.addEventListener('close', this.onNativeClose);
    this.footerSlot.addEventListener('slotchange', this.updateFooter);

    this.handle.addEventListener('pointerdown', this.onPointerDown);
    this.handle.addEventListener('pointermove', this.onPointerMove);
    this.handle.addEventListener('pointerup', this.onPointerUp);
    this.handle.addEventListener('pointercancel', this.onPointerUp);
  }

  public show(): void {
    if (this.isOpenState && !this.closing) return;
    this.setAttribute('open', '');
  }

  public hide(reason = 'api'): void {
    if (!this.isOpenState) return;
    this.requestClose(reason, false);
  }

  public get isOpen(): boolean {
    return this.isOpenState;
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

    const title = this.getAttribute('title') ?? '';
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
    this.dialog.removeAttribute('data-closing');

    try {
      if (!this.dialog.open) this.dialog.showModal();
    } catch {
      this.dialog.setAttribute('open', '');
    }

    gsap.killTweensOf(this.panel);

    if (!animate || prefersReducedMotion()) {
      gsap.set(this.panel, { xPercent: 0, yPercent: 0, x: 0, y: 0 });
    } else {
      const side = this.safeSide();
      const from =
        side === 'bottom'
          ? { yPercent: 100, xPercent: 0 }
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

  private requestClose(reason: string, drag: boolean): void {
    if (!this.isOpenState || this.closing) return;
    this.closing = true;
    this.dialog.dataset.closing = '';

    // Hand control of y from the drag spring to the GSAP exit.
    this.dragSpring?.destroy();
    this.dragSpring = null;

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
      side === 'bottom' ? { yPercent: 100 } : { xPercent: side === 'right' ? 100 : -100 };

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
    gsap.set(this.panel, { clearProps: 'transform' });

    if (this.dialog.open) this.dialog.close();
    if (this.hasAttribute('open')) this.removeAttribute('open');

    this.dispatchEvent(
      new CustomEvent('fx-close', {
        detail: { reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onCloseClick = (event: Event): void => {
    event.stopPropagation();
    this.requestClose('close', false);
  };

  private onCancel = (event: Event): void => {
    event.preventDefault();
    if (this.isDismissible()) this.requestClose('escape', false);
  };

  private onBackdropClick = (event: MouseEvent): void => {
    if (event.target === this.dialog && this.isDismissible()) {
      this.requestClose('backdrop', false);
    }
  };

  private onNativeClose = (): void => {
    if (this.isOpenState && !this.closing) {
      this.isOpenState = false;
      if (this.hasAttribute('open')) this.removeAttribute('open');
    }
  };

  disconnectedCallback(): void {
    this.dragSpring?.destroy();
    this.dragSpring = null;
    this.dragging = false;
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (!this.isOpenState || this.closing || this.safeSide() !== 'bottom') return;

    this.dragging = true;
    this.dragOffset = 0;
    this.dragStartY = event.clientY;
    this.dragStartTime = performance.now();
    this.dragHeight = this.panel.offsetHeight || 1;
    this.dragSamples = [{ y: event.clientY, t: this.dragStartTime }];

    try {
      this.handle.setPointerCapture(event.pointerId);
    } catch {
      // Pointer already released; the move/up handlers will no-op.
    }

    // A live spring owns y from here on; destroy any prior one cleanly.
    this.dragSpring?.destroy();
    this.dragSpring = new SpringValue(0, {
      preset: 'spatial',
      restDelta: 0.5,
      restVelocity: 0.5,
      onUpdate: (value) => {
        if (this.panel) this.panel.style.transform = `translateY(${Math.max(0, value).toFixed(2)}px)`;
      },
      onRest: () => {
        // Springing back to rest — clear the inline transform once settled.
        if (this.panel && this.dragSpring?.target === 0) this.panel.style.transform = '';
      },
    });

    gsap.killTweensOf(this.panel);
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.dragging) return;
    const now = performance.now();
    const offset = Math.max(0, event.clientY - this.dragStartY);
    this.dragOffset = offset;

    // Keep a short trailing sample window (~90ms) for a stable release velocity.
    this.dragSamples.push({ y: event.clientY, t: now });
    while (this.dragSamples.length > 2 && now - this.dragSamples[0].t > 90) {
      this.dragSamples.shift();
    }

    this.panel.style.transform = `translateY(${offset.toFixed(2)}px)`;
  };

  /** Real downward release velocity in px/s from the trailing sample window. */
  private releaseVelocity(): number {
    if (this.dragSamples.length < 2) return 0;
    const first = this.dragSamples[0];
    const last = this.dragSamples[this.dragSamples.length - 1];
    const dt = (last.t - first.t) / 1000;
    if (dt <= 0) return 0;
    return Math.max(0, (last.y - first.y) / dt);
  };

  private onPointerUp = (): void => {
    if (!this.dragging) return;
    this.dragging = false;

    const height = this.dragHeight || this.panel.offsetHeight || 1;
    const velocity = this.releaseVelocity();
    // DRAWER_MOTION.flickVelocity is authored in px/ms; compare in px/s.
    const flickPxPerSec = DRAWER_MOTION.flickVelocity * 1000;

    const shouldDismiss =
      this.dragOffset > height * DRAWER_MOTION.dragDismissRatio ||
      velocity > flickPxPerSec;

    if (shouldDismiss) {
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

    // Under threshold: spring back to rest, conserving the real release velocity
    // (still travelling in the release direction) so it decelerates and returns
    // rather than snapping to rest.
    this.dragSpring.snap(this.dragOffset);
    this.dragSpring.setTarget(0, velocity);
  };
}

if (!customElements.get('fx-drawer')) {
  customElements.define('fx-drawer', FxDrawer);
}
