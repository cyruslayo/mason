import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid, setAttr } from '../atoms/form-utils';
import '../atoms/fx-icon';
import '../atoms/fx-input';
import './fx-featured-icon';
import { playError, playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  CONFIRM_DIALOG_MOTION,
  confirmEnterVars,
  confirmExitVars,
  shakeConfirmAction,
} from '../tokens/motion-8a';

export type ConfirmDialogVariant = 'default' | 'danger' | 'warning';

export interface ConfirmDialogOptions {
  heading: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmDialogVariant;
  icon?: string;
  confirmText?: string;
}

const VARIANTS: readonly ConfirmDialogVariant[] = ['default', 'danger', 'warning'];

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
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .dialog {
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--fx-ink, #f7f8f8);
    max-width: calc(100vw - 24px);
    max-height: calc(100vh - 24px);
    margin: auto;
    overflow: visible;
  }

  .dialog:not([open]) {
    display: none;
  }

  .dialog::backdrop {
    background: color-mix(in srgb, #050608 58%, transparent);
    backdrop-filter: blur(0px);
    animation: fx-confirm-backdrop-in 260ms ease forwards;
  }

  .dialog[data-closing]::backdrop {
    animation: fx-confirm-backdrop-out 180ms ease forwards;
  }

  @keyframes fx-confirm-backdrop-in {
    from { opacity: 0; backdrop-filter: blur(0px); }
    to { opacity: 1; backdrop-filter: blur(${CONFIRM_DIALOG_MOTION.backdropBlur}px); }
  }

  @keyframes fx-confirm-backdrop-out {
    from { opacity: 1; backdrop-filter: blur(${CONFIRM_DIALOG_MOTION.backdropBlur}px); }
    to { opacity: 0; backdrop-filter: blur(0px); }
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: min(92vw, 420px);
    padding: 20px;
    border-radius: var(--fx-radius-lg, 16px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    will-change: transform, opacity;
  }

  .top {
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .featured-icon {
    flex: none;
  }

  .copy {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
    min-width: 0;
  }

  .heading {
    margin: 0;
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.25;
    color: var(--fx-ink, #f7f8f8);
  }

  .message {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.5;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .gate {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .gate-label {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted, #8a8f98);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .gate-phrase {
    font-family: var(--fx-font-mono);
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink, #f7f8f8);
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 4px;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 36px;
    padding: 0 14px;
    border-radius: var(--fx-radius-md, 10px);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    cursor: pointer;
    transition: background-color 140ms ease, border-color 140ms ease, opacity 140ms ease;
  }

  .btn:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .cancel-btn {
    background: var(--fx-surface-elevated, #121316);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    color: var(--fx-ink, #f7f8f8);
  }

  .cancel-btn:hover:not(:disabled) {
    background: var(--fx-surface-hover, #1a1c20);
  }

  .confirm-btn {
    border: 1px solid transparent;
    background: var(--fx-accent, #4f46e5);
    color: var(--fx-on-accent, #ffffff);
  }

  .confirm-btn:hover:not(:disabled) {
    filter: brightness(1.06);
  }

  :host([variant="danger"]) .confirm-btn {
    background: color-mix(in srgb, var(--fx-danger, #e5484d) 82%, #000000);
    color: var(--fx-on-accent, #ffffff);
  }

  :host([variant="warning"]) .confirm-btn {
    background: #b45309;
    color: #ffffff;
  }

  @media (max-width: 639px) {
    .btn {
      min-height: 44px;
      padding: 0 16px;
    }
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

    .btn {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <dialog class="dialog" part="dialog">
    <div class="panel" part="panel">
      <div class="top" part="top">
        <fx-featured-icon class="featured-icon" part="featured-icon" size="sm" hidden>
          <fx-icon class="icon-glyph" size="md"></fx-icon>
        </fx-featured-icon>
        <div class="copy" part="copy">
          <h2 class="heading" part="heading"></h2>
          <p class="message" part="message" hidden></p>
        </div>
      </div>
      <div class="gate" part="gate" hidden>
        <span class="gate-label">Type <span class="gate-phrase"></span> to confirm</span>
        <fx-input class="confirm-input" part="confirm-input" autocomplete="off"></fx-input>
      </div>
      <footer class="footer" part="footer">
        <button class="btn cancel-btn" part="cancel-btn" type="button">Cancel</button>
        <button class="btn confirm-btn" part="confirm-btn" type="button">Confirm</button>
      </footer>
    </div>
  </dialog>
`;

export class FxConfirmDialog extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'open',
      'heading',
      'message',
      'confirm-label',
      'cancel-label',
      'variant',
      'icon',
      'confirm-text',
    ];
  }

  private dialog!: HTMLDialogElement;
  private panel!: HTMLDivElement;
  private featuredIcon!: HTMLElement;
  private iconGlyph!: HTMLElement;
  private headingEl!: HTMLHeadingElement;
  private messageEl!: HTMLParagraphElement;
  private gateEl!: HTMLDivElement;
  private gatePhrase!: HTMLSpanElement;
  private confirmInput!: HTMLElement;
  private cancelBtn!: HTMLButtonElement;
  private confirmBtn!: HTMLButtonElement;

  private readonly uid = nextUid('fx-confirm-dialog');
  private previousFocus: HTMLElement | null = null;
  private isOpenState = false;
  private closing = false;
  private didInit = false;
  private pendingResolve: ((confirmed: boolean) => void) | null = null;
  private pendingPromise: Promise<boolean> | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  private reconcilePreConnectProps(): void {
    const props = [
      'open',
      'heading',
      'message',
      'confirmLabel',
      'cancelLabel',
      'variant',
      'icon',
      'confirmText',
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
    this.dialog = this.query<HTMLDialogElement>('.dialog');
    this.panel = this.query<HTMLDivElement>('.panel');
    this.featuredIcon = this.query<HTMLElement>('.featured-icon');
    this.iconGlyph = this.query<HTMLElement>('.icon-glyph');
    this.headingEl = this.query<HTMLHeadingElement>('.heading');
    this.messageEl = this.query<HTMLParagraphElement>('.message');
    this.gateEl = this.query<HTMLDivElement>('.gate');
    this.gatePhrase = this.query<HTMLSpanElement>('.gate-phrase');
    this.confirmInput = this.query<HTMLElement>('.confirm-input');
    this.cancelBtn = this.query<HTMLButtonElement>('.cancel-btn');
    this.confirmBtn = this.query<HTMLButtonElement>('.confirm-btn');

    this.headingEl.id = `${this.uid}-heading`;
    this.messageEl.id = `${this.uid}-message`;
    this.dialog.setAttribute('aria-labelledby', this.headingEl.id);

    this.cancelBtn.addEventListener('click', this.onCancelClick);
    this.confirmBtn.addEventListener('click', this.onConfirmClick);
    this.confirmInput.addEventListener('fx-input', this.onGateInput);
    this.confirmInput.addEventListener('keydown', this.onGateKeyDown);
    this.dialog.addEventListener('cancel', this.onDialogCancel);
    this.dialog.addEventListener('keydown', this.onDialogKeyDown);
    this.dialog.addEventListener('click', this.onBackdropClick);

    this.reconcilePreConnectProps();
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
    if (next) setAttr(this, 'heading', next);
    else this.removeAttribute('heading');
  }

  public get message(): string {
    return this.getAttribute('message') ?? '';
  }

  public set message(next: string) {
    if (next) setAttr(this, 'message', next);
    else this.removeAttribute('message');
  }

  public get confirmLabel(): string {
    return this.getAttribute('confirm-label') ?? 'Confirm';
  }

  public set confirmLabel(next: string) {
    setAttr(this, 'confirm-label', next);
  }

  public get cancelLabel(): string {
    return this.getAttribute('cancel-label') ?? 'Cancel';
  }

  public set cancelLabel(next: string) {
    setAttr(this, 'cancel-label', next);
  }

  public get variant(): ConfirmDialogVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as ConfirmDialogVariant)
      ? (raw as ConfirmDialogVariant)
      : 'default';
  }

  public set variant(next: ConfirmDialogVariant) {
    setAttr(this, 'variant', next);
  }

  public get icon(): string {
    return this.getAttribute('icon') ?? '';
  }

  public set icon(next: string) {
    if (next) setAttr(this, 'icon', next);
    else this.removeAttribute('icon');
  }

  public get confirmText(): string {
    return this.getAttribute('confirm-text') ?? '';
  }

  public set confirmText(next: string) {
    if (next) setAttr(this, 'confirm-text', next);
    else this.removeAttribute('confirm-text');
  }

  public show(): Promise<boolean> {
    if (this.pendingPromise && this.isOpenState && !this.closing) {
      return this.pendingPromise;
    }
    this.pendingPromise = new Promise<boolean>((resolve) => {
      this.pendingResolve = resolve;
    });
    this.setAttribute('open', '');
    return this.pendingPromise;
  }

  public close(confirmed = false): void {
    if (!this.isOpenState) {
      this.resolvePending(confirmed);
      return;
    }
    this.closeDown(confirmed);
  }

  protected sync(): void {
    if (!this.dialog) return;

    const heading = this.heading;
    const message = this.message;
    const variant = this.variant;
    const iconName = this.icon;
    const phrase = this.confirmText;

    this.headingEl.textContent = heading;
    this.messageEl.textContent = message;
    this.messageEl.hidden = message.length === 0;
    if (message) this.dialog.setAttribute('aria-describedby', this.messageEl.id);
    else this.dialog.removeAttribute('aria-describedby');

    this.cancelBtn.textContent = this.cancelLabel;
    this.confirmBtn.textContent = this.confirmLabel;

    if (iconName) {
      this.featuredIcon.hidden = false;
      this.featuredIcon.setAttribute(
        'color',
        variant === 'danger' ? 'danger' : variant === 'warning' ? 'warning' : 'accent',
      );
      this.iconGlyph.setAttribute('name', iconName);
    } else {
      this.featuredIcon.hidden = true;
    }

    if (phrase) {
      this.gateEl.hidden = false;
      this.gatePhrase.textContent = phrase;
      this.confirmInput.setAttribute('placeholder', phrase);
      this.updateGateButton();
    } else {
      this.gateEl.hidden = true;
      this.confirmBtn.disabled = false;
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
      this.closeDown(false);
    }
  }

  private getGateValue(): string {
    const inner = this.confirmInput.shadowRoot?.querySelector<HTMLInputElement>('input');
    return inner ? inner.value : this.confirmInput.getAttribute('value') ?? '';
  }

  private resetGateInput(): void {
    this.confirmInput.setAttribute('value', '');
    const inner = this.confirmInput.shadowRoot?.querySelector<HTMLInputElement>('input');
    if (inner) inner.value = '';
    this.updateGateButton();
  }

  private updateGateButton(): void {
    const phrase = this.confirmText;
    if (!phrase) {
      this.confirmBtn.disabled = false;
      return;
    }
    this.confirmBtn.disabled = this.getGateValue() !== phrase;
  }

  private openUp(animate: boolean): void {
    if (this.isOpenState) return;
    this.isOpenState = true;
    this.closing = false;
    this.previousFocus = deepActiveElement();
    this.dialog.removeAttribute('data-closing');
    this.resetGateInput();

    try {
      if (!this.dialog.open) this.dialog.showModal();
    } catch {
      this.dialog.setAttribute('open', '');
    }

    if (this.confirmText) {
      const inner = this.confirmInput.shadowRoot?.querySelector<HTMLInputElement>('input');
      inner?.focus({ preventScroll: true });
    } else {
      this.cancelBtn.focus({ preventScroll: true });
    }

    gsap.killTweensOf(this.panel);
    if (!animate || prefersReducedMotion()) {
      gsap.set(this.panel, { opacity: 1, scale: 1 });
    } else {
      const vars = confirmEnterVars();
      gsap.fromTo(
        this.panel,
        { opacity: 0, scale: CONFIRM_DIALOG_MOTION.scaleFrom },
        {
          opacity: 1,
          scale: 1,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        },
      );
    }

    playTick();
  }

  private closeDown(confirmed: boolean): void {
    if (!this.isOpenState || this.closing) return;
    this.closing = true;
    this.dialog.dataset.closing = '';

    if (prefersReducedMotion()) {
      this.finishClose(confirmed);
      return;
    }

    const vars = confirmExitVars();
    gsap.killTweensOf(this.panel);
    gsap.to(this.panel, {
      opacity: 0,
      scale: CONFIRM_DIALOG_MOTION.scaleFrom,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
      onComplete: () => this.finishClose(confirmed),
    });
  }

  private cancelClose(): void {
    this.closing = false;
    this.dialog.removeAttribute('data-closing');
    gsap.killTweensOf(this.panel);
    const vars = confirmEnterVars();
    gsap.to(this.panel, {
      opacity: 1,
      scale: 1,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  private finishClose(confirmed: boolean): void {
    this.closing = false;
    this.isOpenState = false;
    this.dialog.removeAttribute('data-closing');
    gsap.set(this.panel, { clearProps: 'opacity,transform' });

    if (this.dialog.open) this.dialog.close();
    if (this.hasAttribute('open')) this.removeAttribute('open');

    const restore = this.previousFocus;
    this.previousFocus = null;
    if (restore && restore.isConnected) {
      restore.focus({ preventScroll: true });
    }

    this.dispatchEvent(
      new CustomEvent(confirmed ? 'fx-confirm' : 'fx-cancel', {
        bubbles: true,
        composed: true,
      }),
    );

    this.resolvePending(confirmed);
  }

  private resolvePending(confirmed: boolean): void {
    const resolve = this.pendingResolve;
    this.pendingResolve = null;
    this.pendingPromise = null;
    resolve?.(confirmed);
  }

  private onConfirmClick = (): void => {
    if (this.confirmBtn.disabled) {
      shakeConfirmAction(this.confirmBtn);
      playError();
      return;
    }
    this.closeDown(true);
  };

  private onCancelClick = (): void => {
    this.closeDown(false);
  };

  private onGateInput = (): void => {
    this.updateGateButton();
  };

  private onGateKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (this.confirmBtn.disabled) {
      shakeConfirmAction(this.confirmBtn);
      playError();
    } else {
      this.closeDown(true);
    }
  };

  private onDialogCancel = (event: Event): void => {
    event.preventDefault();
    this.closeDown(false);
  };

  private onDialogKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.closeDown(false);
  };

  private onBackdropClick = (event: MouseEvent): void => {
    if (event.target === this.dialog) {
      this.closeDown(false);
    }
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.panel);
    this.resolvePending(false);
  }
}

if (!customElements.get('fx-confirm-dialog')) {
  customElements.define('fx-confirm-dialog', FxConfirmDialog);
}

/**
 * Imperative Promise-based confirmation helper. Mounts a transient
 * `<fx-confirm-dialog>`, awaits user resolution, and cleans up automatically.
 */
export const confirmDialog = async (
  options: ConfirmDialogOptions,
): Promise<boolean> => {
  const el = document.createElement('fx-confirm-dialog') as FxConfirmDialog;
  el.heading = options.heading;
  if (options.message) el.message = options.message;
  if (options.confirmLabel) el.confirmLabel = options.confirmLabel;
  if (options.cancelLabel) el.cancelLabel = options.cancelLabel;
  if (options.variant) el.variant = options.variant;
  if (options.icon) el.icon = options.icon;
  if (options.confirmText) el.confirmText = options.confirmText;

  document.body.append(el);
  try {
    return await el.show();
  } finally {
    el.remove();
  }
};
