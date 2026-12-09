import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import {
  DIALOG_MOTION,
  overlayExitVars,
  prefersReducedMotion,
  spatialVars,
} from '../tokens/motion';
import '../atoms/fx-close-button';

type DialogSize = 'sm' | 'md' | 'lg';

const SIZES: readonly DialogSize[] = ['sm', 'md', 'lg'];
type RequestCloseReason = 'escape' | 'backdrop' | 'close-button' | 'drag';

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
    display: contents;
  }

  :host([hidden]) {
    display: none;
  }

  .dialog {
    --_w: 480px;

    padding: 0;
    border: 0;
    background: transparent;
    color: var(--fx-ink);
    max-width: calc(100vw - 24px);
    max-height: calc(100vh - 24px);
    margin: auto;
    overflow: visible;
  }

  :host([size="sm"]) .dialog { --_w: 360px; }
  :host([size="md"]) .dialog { --_w: 480px; }
  :host([size="lg"]) .dialog { --_w: 640px; }

  .dialog::backdrop {
    background: color-mix(in srgb, #050608 55%, transparent);
    backdrop-filter: blur(0px);
    animation: fx-dialog-backdrop-in 460ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
  }

  .dialog[data-closing]::backdrop {
    animation: fx-dialog-backdrop-out 200ms ease forwards;
  }

  @keyframes fx-dialog-backdrop-in {
    from { opacity: 0; backdrop-filter: blur(0px); }
    to { opacity: 1; backdrop-filter: blur(${DIALOG_MOTION.backdropBlur}px); }
  }

  @keyframes fx-dialog-backdrop-out {
    from { opacity: 1; backdrop-filter: blur(${DIALOG_MOTION.backdropBlur}px); }
    to { opacity: 0; backdrop-filter: blur(0px); }
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: min(92vw, var(--_w));
    max-height: min(88vh, 760px);
    border-radius: var(--fx-radius-lg, 16px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    overflow: hidden;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    will-change: transform, opacity;
  }

  .header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 18px 14px 12px 20px;
  }

  .header[hidden] {
    display: none;
  }

  .titles {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .title {
    margin: 0;
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.25;
  }

  .title[hidden] {
    display: none;
  }

  .description {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.5;
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .description[hidden] {
    display: none;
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
    padding: 4px 20px 20px;
    overflow-y: auto;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-md, 0.9375rem);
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
      backdrop-filter: blur(4px);
    }

    .dialog[data-closing]::backdrop {
      animation: none;
    }
  }
`;

const content = `
  <dialog class="dialog" part="dialog">
    <div class="panel" part="panel">
      <header class="header" part="header">
        <div class="titles">
          <h2 class="title" part="title"></h2>
          <p class="description" part="description"></p>
        </div>
        <fx-close-button class="close" part="close" size="sm" label="Close dialog"></fx-close-button>
      </header>
      <div class="body" part="body"><slot></slot></div>
      <footer class="footer" part="footer" hidden><slot name="footer"></slot></footer>
    </div>
  </dialog>
`;

export class FxDialog extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['open', 'heading', 'title', 'description', 'size', 'dismissible'];
  }

  private dialog!: HTMLDialogElement;
  private panel!: HTMLDivElement;
  private header!: HTMLElement;
  private titleEl!: HTMLHeadingElement;
  private descriptionEl!: HTMLParagraphElement;
  private closeButton!: HTMLElement;
  private footer!: HTMLElement;
  private footerSlot!: HTMLSlotElement;

  private readonly uid = nextUid('fx-dialog');
  private isOpenState = false;
  private closing = false;
  private didInit = false;
  private previousFocus: HTMLElement | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.dialog = this.query<HTMLDialogElement>('.dialog');
    this.panel = this.query<HTMLDivElement>('.panel');
    this.header = this.query<HTMLElement>('.header');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.descriptionEl = this.query<HTMLParagraphElement>('.description');
    this.closeButton = this.query<HTMLElement>('.close');
    this.footer = this.query<HTMLElement>('.footer');
    this.footerSlot = this.query<HTMLSlotElement>('slot[name="footer"]');

    this.titleEl.id = `${this.uid}-title`;
    this.descriptionEl.id = `${this.uid}-description`;

    this.closeButton.addEventListener('fx-close', this.onCloseClick);
    this.dialog.addEventListener('keydown', this.onKeyDown);
    this.dialog.addEventListener('cancel', this.onCancel);
    this.dialog.addEventListener('click', this.onBackdropClick);
    this.dialog.addEventListener('close', this.onNativeClose);
    this.footerSlot.addEventListener('slotchange', this.updateFooter);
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
    this.closeDown(reason);
  }

  public close(reason = 'api'): void {
    this.hide(reason);
  }

  public get isOpen(): boolean {
    return this.isOpenState;
  }

  private isDismissible(): boolean {
    return this.getAttribute('dismissible') !== 'false';
  }

  private safeSize(): DialogSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as DialogSize) ? (raw as DialogSize) : 'md';
  }

  protected sync(): void {
    if (!this.dialog) return;

    const title = this.getAttribute('heading') || this.getAttribute('title') || '';
    const description = this.getAttribute('description') ?? '';
    const dismissible = this.isDismissible();

    this.titleEl.textContent = title;
    this.titleEl.hidden = title.length === 0;
    this.descriptionEl.textContent = description;
    this.descriptionEl.hidden = description.length === 0;
    this.closeButton.hidden = !dismissible;
    this.header.hidden = title.length === 0 && description.length === 0 && !dismissible;

    if (title) this.dialog.setAttribute('aria-labelledby', this.titleEl.id);
    else this.dialog.removeAttribute('aria-labelledby');
    if (description) this.dialog.setAttribute('aria-describedby', this.descriptionEl.id);
    else this.dialog.removeAttribute('aria-describedby');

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
      this.closeDown('programmatic');
    }
  }

  private updateFooter = (): void => {
    this.footer.hidden = this.footerSlot.assignedNodes({ flatten: true }).length === 0;
  };

  private openUp(animate: boolean): void {
    if (this.isOpenState) return;
    this.isOpenState = true;
    this.previousFocus = deepActiveElement();
    this.dialog.removeAttribute('data-closing');

    try {
      if (!this.dialog.open) this.dialog.showModal();
    } catch {
      this.dialog.setAttribute('open', '');
    }

    gsap.killTweensOf(this.panel);

    if (!animate || prefersReducedMotion()) {
      gsap.set(this.panel, { opacity: 1, scale: 1, y: 0 });
    } else {
      const vars = spatialVars();
      gsap.fromTo(
        this.panel,
        { opacity: 0, scale: DIALOG_MOTION.scaleFrom, y: DIALOG_MOTION.yFrom },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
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
    this.dialog.dataset.closing = '';

    if (prefersReducedMotion()) {
      this.finishClose(reason);
      return;
    }

    const vars = overlayExitVars(DIALOG_MOTION.exitDuration);
    gsap.killTweensOf(this.panel);
    gsap.to(this.panel, {
      opacity: 0,
      scale: 0.98,
      y: 6,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
      onComplete: () => this.finishClose(reason),
    });
  }

  private cancelClose(): void {
    this.closing = false;
    this.dialog.removeAttribute('data-closing');
    gsap.killTweensOf(this.panel);
    const vars = spatialVars();
    gsap.to(this.panel, {
      opacity: 1,
      scale: 1,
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
    gsap.set(this.panel, { clearProps: 'opacity,transform' });

    if (this.dialog.open) this.dialog.close();
    if (this.hasAttribute('open')) this.removeAttribute('open');

    this.restoreFocus();

    this.dispatchEvent(
      new CustomEvent('fx-close', {
        detail: { reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private restoreFocus(): void {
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

  private dispatchRequestClose(reason: RequestCloseReason): boolean {
    const reqEvent = new CustomEvent('fx-request-close', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { reason },
    });
    return this.dispatchEvent(reqEvent);
  }

  private onCloseClick = (event: Event): void => {
    event.stopPropagation();
    if (!this.dispatchRequestClose('close-button')) return;
    this.closeDown('close-button');
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    if (event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    if (!this.isDismissible()) return;
    if (!this.dispatchRequestClose('escape')) return;
    this.closeDown('escape');
  };

  private onCancel = (event: Event): void => {
    event.preventDefault();
    if (!this.isDismissible()) return;
    if (!this.dispatchRequestClose('escape')) return;
    this.closeDown('escape');
  };

  private onBackdropClick = (event: MouseEvent): void => {
    if (event.target === this.dialog && this.isDismissible()) {
      if (!this.dispatchRequestClose('backdrop')) return;
      this.closeDown('backdrop');
    }
  };

  private onNativeClose = (): void => {
    if (this.isOpenState && !this.closing) {
      this.isOpenState = false;
      if (this.hasAttribute('open')) this.removeAttribute('open');
      this.restoreFocus();
    }
  };
}

if (!customElements.get('fx-dialog')) {
  customElements.define('fx-dialog', FxDialog);
}
