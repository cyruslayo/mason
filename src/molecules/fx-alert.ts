import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-icon';
import '../atoms/fx-close-button';
import { ALERT_MOTION, alertExitSeconds } from '../tokens/motion';

type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

const VARIANTS: readonly AlertVariant[] = ['info', 'success', 'warning', 'danger'];

const ICONS: Record<AlertVariant, string> = {
  info: 'info',
  success: 'check',
  warning: 'alert',
  danger: 'alert',
};

const styles = `
  :host {
    --_accent: var(--fx-accent, #5e6ad2);

    display: block;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  :host([variant="success"]) { --_accent: var(--fx-success, #30a46c); }
  :host([variant="warning"]) {
    --_accent: color-mix(in srgb, #f5a623 78%, var(--fx-ink, #f7f8f8));
  }
  :host([variant="danger"]) { --_accent: var(--fx-danger, #e5484d); }

  .alert {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    box-sizing: border-box;
    padding: 12px 12px 12px 15px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong);
    background: color-mix(in srgb, var(--_accent) 6%, var(--fx-surface-elevated));
    color: var(--fx-ink);
    overflow: hidden;
    will-change: height, opacity;
  }

  .alert::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--fx-sheen);
    opacity: 0.4;
    pointer-events: none;
    z-index: -1;
  }

  .rail {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--_accent);
  }

  .icon {
    position: relative;
    display: inline-flex;
    flex: none;
    margin-top: 1px;
    color: var(--_accent);
  }

  .body {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .title {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.35;
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .content {
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.5;
    color: var(--fx-ink-muted);
  }

  .action {
    margin-top: 6px;
  }

  .action[data-empty] { display: none; }

  .close {
    position: relative;
    flex: none;
    margin: -4px -4px 0 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .alert {
      transition: none;
    }
  }
`;

const content = `
  <div class="alert" part="alert">
    <span class="rail" part="rail" aria-hidden="true"></span>
    <span class="icon" part="icon" aria-hidden="true">
      <fx-icon class="glyph" name="info" size="md"></fx-icon>
    </span>
    <div class="body" part="body">
      <p class="title" part="title"></p>
      <div class="content" part="content"><slot></slot></div>
      <div class="action" part="action" data-empty><slot name="action"></slot></div>
    </div>
    <fx-close-button class="close" part="close" size="sm" label="Dismiss"></fx-close-button>
  </div>
`;

export class FxAlert extends FxElement {
  static get observedAttributes(): string[] {
    return ['variant', 'heading', 'title', 'dismissible'];
  }

  public get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  public set heading(next: string) {
    if (next) this.setAttribute('heading', next);
    else this.removeAttribute('heading');
  }

  private alertEl!: HTMLDivElement;
  private glyph!: HTMLElement;
  private titleEl!: HTMLParagraphElement;
  private actionEl!: HTMLDivElement;
  private actionSlot!: HTMLSlotElement;
  private closeEl!: HTMLElement;
  private dismissing = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.alertEl = this.query<HTMLDivElement>('.alert');
    this.glyph = this.query<HTMLElement>('.glyph');
    this.titleEl = this.query<HTMLParagraphElement>('.title');
    this.actionEl = this.query<HTMLDivElement>('.action');
    this.actionSlot = this.query<HTMLSlotElement>('slot[name="action"]');
    this.closeEl = this.query<HTMLElement>('.close');

    this.closeEl.addEventListener('fx-close', this.onClose);
    this.actionSlot.addEventListener('slotchange', this.refreshAction);
  }

  private safeVariant(): AlertVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as AlertVariant) ? (raw as AlertVariant) : 'info';
  }

  protected sync(): void {
    if (!this.alertEl) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) {
      this.setAttribute('variant', variant);
    }

    const role = variant === 'warning' || variant === 'danger' ? 'alert' : 'status';
    setAttr(this, 'role', role);

    this.glyph.setAttribute('name', ICONS[variant]);
    this.titleEl.textContent =
      this.getAttribute('heading') || this.getAttribute('title') || '';
    this.closeEl.hidden = !this.flag('dismissible');

    this.refreshAction();
  }

  private refreshAction = (): void => {
    const hasAction = this.actionSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.actionEl.toggleAttribute('data-empty', !hasAction);
  };

  private onClose = (): void => {
    this.dismiss();
  };

  /** Collapse height + opacity, then hide the host and announce the dismissal. */
  public dismiss(): void {
    if (this.dismissing || !this.isConnected) return;
    this.dismissing = true;

    const finish = (): void => {
      this.setAttribute('hidden', '');
      this.dismissing = false;
      this.dispatchEvent(
        new CustomEvent('fx-dismiss', {
          detail: { variant: this.safeVariant() },
          bubbles: true,
          composed: true,
        }),
      );
    };

    const seconds = alertExitSeconds();
    if (seconds === 0) {
      finish();
      return;
    }

    const height = this.alertEl.getBoundingClientRect().height;
    this.alertEl.style.overflow = 'hidden';
    gsap.killTweensOf(this.alertEl);
    gsap.to(this.alertEl, {
      height,
      duration: 0,
    });
    gsap.to(this.alertEl, {
      height: 0,
      opacity: 0,
      paddingTop: 0,
      paddingBottom: 0,
      marginTop: 0,
      marginBottom: 0,
      duration: ALERT_MOTION.exitDuration,
      ease: ALERT_MOTION.exitEase,
      onComplete: finish,
    });
  }

  disconnectedCallback(): void {
    gsap.killTweensOf(this.alertEl);
  }
}

if (!customElements.get('fx-alert')) {
  customElements.define('fx-alert', FxAlert);
}
