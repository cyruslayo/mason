import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import {
  ANNOUNCEMENT_MOTION,
  announcementCollapseSeconds,
} from '../tokens/motion-5a';
import '../atoms/fx-badge';
import '../atoms/fx-close-button';
import '../atoms/fx-link';

type Variant = 'darkroom' | 'accent' | 'subtle';

const VARIANTS: readonly Variant[] = ['darkroom', 'accent', 'subtle'];

const styles = `
  :host {
    --_bg: var(--fx-surface-elevated);
    --_bd: var(--fx-border);
    --_accent: var(--fx-accent);
    --_sheen-opacity: ${ANNOUNCEMENT_MOTION.sheenOpacity};

    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .bar {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-width: 0;
    padding: 10px clamp(14px, 3vw, 28px);
    background: var(--_bg);
    border-bottom: 1px solid var(--_bd);
    color: var(--fx-ink);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    will-change: height, opacity;
  }

  /* Subtle top hairline sheen — the darkroom "lit from above" cue. */
  .bar::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      color-mix(in srgb, var(--_accent) 70%, transparent) 50%,
      transparent 100%
    );
    opacity: var(--_sheen-opacity);
    pointer-events: none;
    z-index: 1;
  }

  :host([variant="accent"]) .bar {
    --_bg: color-mix(in srgb, var(--fx-accent) 14%, var(--fx-surface-elevated));
    --_bd: color-mix(in srgb, var(--fx-accent) 32%, var(--fx-border));
    --_sheen-opacity: 0.85;
  }

  :host([variant="subtle"]) .bar {
    --_bg: var(--fx-surface);
    --_bd: var(--fx-border);
    --_sheen-opacity: 0.2;
  }

  .badge {
    flex: none;
  }

  .message {
    display: flex;
    align-items: center;
    gap: 0;
    flex: 1 1 auto;
    min-width: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.4;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .message[hidden] {
    display: none !important;
  }

  .text-attr {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .text-attr:empty {
    display: none;
  }

  .message[data-mode="attr"] .text-slot {
    display: none;
  }

  .message[data-mode="slot"] .text-attr {
    display: none;
  }

  .action {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  .action[hidden] {
    display: none !important;
  }

  .close {
    flex: none;
    margin-right: -6px;
  }

  .close[hidden] {
    display: none !important;
  }

  ::slotted([slot="action"]) {
    display: inline-flex;
    align-items: center;
  }

  @media (max-width: 640px) {
    .bar {
      flex-wrap: wrap;
      gap: 8px 10px;
    }

    .message {
      flex-basis: 100%;
      order: 3;
    }

    .close {
      margin-left: auto;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bar {
      will-change: auto;
    }
  }
`;

const content = `
  <div class="bar" part="bar">
    <fx-badge class="badge" part="badge" variant="accent" pill hidden></fx-badge>
    <span class="message" part="message">
      <span class="text-attr" part="text"></span>
      <span class="text-slot"><slot></slot></span>
    </span>
    <span class="action" part="action">
      <slot name="action">
        <fx-link class="cta" part="cta" variant="accent" underline="hover"></fx-link>
      </slot>
    </span>
    <fx-close-button class="close" part="close" size="sm" label="Dismiss"></fx-close-button>
  </div>
`;

export class FxAnnouncementBar extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'badge',
      'message',
      'cta-label',
      'cta-href',
      'variant',
      'dismissible',
      'storage-key',
    ];
  }

  private barEl!: HTMLDivElement;
  private badgeEl!: HTMLElement;
  private messageEl!: HTMLSpanElement;
  private textAttrEl!: HTMLSpanElement;
  private actionEl!: HTMLSpanElement;
  private actionSlot!: HTMLSlotElement;
  private ctaEl!: HTMLElement;
  private closeEl!: HTMLElement;

  private dismissing = false;
  private restored = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.barEl = this.query<HTMLDivElement>('.bar');
    this.badgeEl = this.query<HTMLElement>('.badge');
    this.messageEl = this.query<HTMLSpanElement>('.message');
    this.textAttrEl = this.query<HTMLSpanElement>('.text-attr');
    this.actionEl = this.query<HTMLSpanElement>('.action');
    this.actionSlot = this.query<HTMLSlotElement>('slot[name="action"]');
    this.ctaEl = this.query<HTMLElement>('.cta');
    this.closeEl = this.query<HTMLElement>('.close');

    this.closeEl.addEventListener('fx-close', this.onClose);
    this.actionSlot.addEventListener('slotchange', this.refreshAction);
    this.root.querySelector('slot:not([name])')?.addEventListener('slotchange', this.refreshMessage);
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'darkroom';
  }

  private isDismissible(): boolean {
    return this.getAttribute('dismissible') !== 'false';
  }

  private hasSlottedAction(): boolean {
    return this.actionSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
  }

  private hasSlottedMessage(): boolean {
    return Array.from(this.childNodes).some((node) =>
      node.nodeType === 3
        ? (node.textContent ?? '').trim().length > 0
        : node.nodeType === 1 && !(node as Element).hasAttribute('slot'),
    );
  }

  /** Restore the persisted dismissed state once, if a storage key is set. */
  private restoreIfDismissed(): void {
    if (this.restored) return;
    this.restored = true;
    const key = this.getAttribute('storage-key');
    if (!key) return;
    try {
      if (window.localStorage.getItem(key) === 'dismissed') {
        this.hidden = true;
      }
    } catch {
      // Storage can be blocked (private mode / sandbox); ignore.
    }
  }

  protected sync(): void {
    if (!this.barEl) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) setAttr(this, 'variant', variant);

    const badge = this.getAttribute('badge') ?? '';
    this.badgeEl.textContent = badge;
    this.badgeEl.hidden = badge.length === 0;

    const message = this.getAttribute('message');
    if (message !== null) {
      this.textAttrEl.textContent = message;
      this.messageEl.setAttribute('data-mode', 'attr');
      this.messageEl.hidden = message.length === 0 && !this.hasSlottedMessage();
    } else {
      this.messageEl.setAttribute('data-mode', 'slot');
      this.messageEl.hidden = !this.hasSlottedMessage();
    }

    const ctaLabel = this.getAttribute('cta-label');
    if (ctaLabel !== null) {
      this.ctaEl.textContent = ctaLabel;
    }
    const ctaHref = this.getAttribute('cta-href') ?? '';
    if (ctaHref) this.ctaEl.setAttribute('href', ctaHref);
    else this.ctaEl.removeAttribute('href');

    this.refreshAction();

    this.closeEl.hidden = !this.isDismissible();

    if (this.hidden && this.getAttribute('storage-key')) {
      // Already collapsed / restored: leave it hidden.
      return;
    }

    this.restoreIfDismissed();
  }

  private refreshAction = (): void => {
    const label = this.getAttribute('cta-label') ?? '';
    const hasLabel = label.length > 0;
    this.ctaEl.hidden = !hasLabel;
    this.actionEl.hidden = !hasLabel && !this.hasSlottedAction();
  };

  private refreshMessage = (): void => {
    if (this.getAttribute('message') === null) {
      this.messageEl.hidden = !this.hasSlottedMessage();
    }
  };

  private onClose = (): void => {
    this.dismiss();
  };

  /** Collapse height + opacity, persist the dismissal, then announce it. */
  public dismiss(): void {
    if (this.dismissing || !this.isConnected) return;
    if (!this.isDismissible()) return;
    this.dismissing = true;

    playTick();

    const commit = (): void => {
      this.hidden = true;
      this.dismissing = false;
      const key = this.getAttribute('storage-key');
      if (key) {
        try {
          window.localStorage.setItem(key, 'dismissed');
        } catch {
          // Ignore storage failures.
        }
      }
      this.dispatchEvent(
        new CustomEvent('fx-dismiss', {
          detail: { variant: this.safeVariant() },
          bubbles: true,
          composed: true,
        }),
      );
    };

    const seconds = announcementCollapseSeconds();
    if (seconds === 0) {
      commit();
      return;
    }

    const height = this.barEl.getBoundingClientRect().height;
    gsap.killTweensOf(this.barEl);
    gsap.set(this.barEl, { height });
    gsap.to(this.barEl, {
      height: 0,
      opacity: 0,
      paddingTop: 0,
      paddingBottom: 0,
      borderBottomWidth: 0,
      duration: seconds,
      ease: ANNOUNCEMENT_MOTION.collapseEase,
      onComplete: commit,
    });
  }

  disconnectedCallback(): void {
    gsap.killTweensOf(this.barEl);
  }
}

if (!customElements.get('fx-announcement-bar')) {
  customElements.define('fx-announcement-bar', FxAnnouncementBar);
}
