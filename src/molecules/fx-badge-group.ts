import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-icon';
import { prefersReducedMotion } from '../tokens/motion';
import { BADGE_GROUP_MOTION, badgeGroupNudgeVars } from '../tokens/motion-3x';

type Variant = 'accent' | 'neutral' | 'success' | 'warning' | 'danger';
type Align = 'leading' | 'trailing';

const VARIANTS: readonly Variant[] = ['accent', 'neutral', 'success', 'warning', 'danger'];
const ALIGNS: readonly Align[] = ['leading', 'trailing'];

const styles = `
  :host {
    --_pill-fg: var(--fx-accent);
    --_pill-bg: color-mix(in srgb, var(--fx-accent) 16%, transparent);
    --_pill-bd: color-mix(in srgb, var(--fx-accent) 34%, transparent);
    --_edge: var(--fx-border-strong);

    display: inline-flex;
    max-width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) { display: none; }

  :host([variant="neutral"]) {
    --_pill-fg: var(--fx-ink);
    --_pill-bg: color-mix(in srgb, var(--fx-ink) 10%, transparent);
    --_pill-bd: var(--fx-border-strong);
  }

  :host([variant="success"]) {
    --_pill-fg: var(--fx-success);
    --_pill-bg: color-mix(in srgb, var(--fx-success) 16%, transparent);
    --_pill-bd: color-mix(in srgb, var(--fx-success) 34%, transparent);
  }

  :host([variant="warning"]) {
    --_pill-fg: color-mix(in srgb, #f5a623 72%, var(--fx-ink));
    --_pill-bg: color-mix(in srgb, #f5a623 16%, transparent);
    --_pill-bd: color-mix(in srgb, #f5a623 38%, transparent);
  }

  :host([variant="danger"]) {
    --_pill-fg: var(--fx-danger);
    --_pill-bg: color-mix(in srgb, var(--fx-danger) 16%, transparent);
    --_pill-bd: color-mix(in srgb, var(--fx-danger) 34%, transparent);
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    max-width: 100%;
    padding: 5px 12px 5px 5px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--_edge);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1;
    text-decoration: none;
    white-space: nowrap;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: border-color 160ms ease, background-color 160ms ease;
  }

  :host([align="trailing"]) .pill {
    flex-direction: row-reverse;
    padding: 5px 5px 5px 12px;
  }

  :host([href]) .pill {
    cursor: pointer;
  }

  a.pill:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  a.pill:hover {
    border-color: var(--fx-border-strong);
    background: var(--fx-surface-hover);
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex: none;
    height: 22px;
    padding: 0 9px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--_pill-bd);
    background: var(--_pill-bg);
    color: var(--_pill-fg);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
  }

  .badge:empty { display: none; }

  .dot {
    width: 6px;
    height: 6px;
    flex: none;
    border-radius: var(--fx-radius-pill, 999px);
    background: currentColor;
    position: relative;
  }

  .dot[hidden] { display: none; }

  .dot::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    animation: fx-badge-pulse 1.8s ease-out infinite;
  }

  @keyframes fx-badge-pulse {
    0% { transform: scale(1); opacity: 0.5; }
    70% { transform: scale(2.4); opacity: 0; }
    100% { transform: scale(2.4); opacity: 0; }
  }

  .message {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--fx-ink);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .message[hidden] { display: none; }

  .message .text-attr:empty { display: none; }

  .message[data-mode="attr"] .text-slot { display: none; }

  .message[data-mode="slot"] .text-attr { display: none; }

  .text {
    display: inline-flex;
    align-items: center;
  }

  .arrow {
    display: inline-flex;
    flex: none;
    color: var(--fx-ink-muted);
    will-change: transform;
  }

  .arrow[hidden] { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .pill { transition-duration: 0.001ms; }
    .dot::after { animation: none; }
  }
`;

const content = `
  <div class="pill" part="pill">
    <span class="badge" part="badge">
      <span class="dot" part="dot" aria-hidden="true" hidden></span>
      <span class="badge-text" part="badge-text"></span>
    </span>
    <span class="message" part="message">
      <span class="text text-attr" part="text"></span>
      <span class="text text-slot"><slot></slot></span>
    </span>
    <fx-icon class="arrow" part="arrow" name="arrow-right" size="xs" hidden></fx-icon>
  </div>
`;

export class FxBadgeGroup extends FxElement {
  static get observedAttributes(): string[] {
    return ['badge', 'message', 'href', 'external', 'variant', 'align', 'dot'];
  }

  private pillEl!: HTMLDivElement;
  private badgeEl!: HTMLSpanElement;
  private dotEl!: HTMLSpanElement;
  private badgeTextEl!: HTMLSpanElement;
  private messageEl!: HTMLSpanElement;
  private textAttrEl!: HTMLSpanElement;
  private arrowEl!: HTMLElement;
  private anchor: HTMLAnchorElement | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.pillEl = this.query<HTMLDivElement>('.pill');
    this.badgeEl = this.query<HTMLSpanElement>('.badge');
    this.dotEl = this.query<HTMLSpanElement>('.dot');
    this.badgeTextEl = this.query<HTMLSpanElement>('.badge-text');
    this.messageEl = this.query<HTMLSpanElement>('.message');
    this.textAttrEl = this.query<HTMLSpanElement>('.text-attr');
    this.arrowEl = this.query<HTMLElement>('.arrow');

    this.pillEl.addEventListener('pointerenter', this.onPointerEnter);
    this.pillEl.addEventListener('pointerleave', this.onPointerLeave);
    this.pillEl.addEventListener('blur', this.onBlur);

    this.root.querySelector('slot')?.addEventListener('slotchange', () => this.sync());
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'accent';
  }

  private safeAlign(): Align {
    const raw = this.getAttribute('align');
    return ALIGNS.includes(raw as Align) ? (raw as Align) : 'leading';
  }

  /** Swap the wrapper between `<a>` and `<div>` when `href` appears/disappears. */
  private ensureTag(isLink: boolean): void {
    const currentIsLink = this.anchor !== null;
    if (isLink === currentIsLink) return;

    const replacement = document.createElement(isLink ? 'a' : 'div');
    replacement.className = 'pill';
    replacement.setAttribute('part', 'pill');
    for (const child of Array.from(this.pillEl.childNodes)) {
      replacement.append(child);
    }
    this.pillEl.replaceWith(replacement);
    this.pillEl = replacement as HTMLDivElement;
    this.anchor = isLink ? (replacement as HTMLAnchorElement) : null;

    this.pillEl.addEventListener('pointerenter', this.onPointerEnter);
    this.pillEl.addEventListener('pointerleave', this.onPointerLeave);
    this.pillEl.addEventListener('blur', this.onBlur);

    // Re-query the children: they moved with the node contents.
    this.badgeTextEl = this.query<HTMLSpanElement>('.badge-text');
    this.messageEl = this.query<HTMLSpanElement>('.message');
    this.textAttrEl = this.query<HTMLSpanElement>('.text-attr');
    this.arrowEl = this.query<HTMLElement>('.arrow');
    this.badgeEl = this.query<HTMLSpanElement>('.badge');
    this.dotEl = this.query<HTMLSpanElement>('.dot');
  }

  protected sync(): void {
    if (!this.pillEl) return;

    if (!this.hasAttribute('variant') || !VARIANTS.includes(this.getAttribute('variant') as Variant)) {
      setAttr(this, 'variant', this.safeVariant());
    }
    if (!this.hasAttribute('align') || !ALIGNS.includes(this.getAttribute('align') as Align)) {
      setAttr(this, 'align', this.safeAlign());
    }

    const href = this.getAttribute('href');
    this.ensureTag(href !== null);

    if (this.anchor) {
      this.anchor.setAttribute('href', href ?? '');
      if (this.flag('external')) {
        this.anchor.setAttribute('target', '_blank');
        this.anchor.setAttribute('rel', 'noopener noreferrer');
      } else {
        this.anchor.removeAttribute('target');
        this.anchor.removeAttribute('rel');
      }
    }

    const badge = this.getAttribute('badge') ?? '';
    this.badgeTextEl.textContent = badge;
    this.badgeEl.hidden = badge.length === 0;
    this.dotEl.hidden = !this.flag('dot');

    // `message` wins over slotted text; if neither is present the message
    // collapses so the pill shrinks to just its inner badge.
    const message = this.getAttribute('message');
    if (message !== null) {
      this.textAttrEl.textContent = message;
      this.messageEl.setAttribute('data-mode', 'attr');
      this.messageEl.hidden = message.length === 0;
    } else {
      this.messageEl.setAttribute('data-mode', 'slot');
      const slotted = Array.from(this.childNodes).some((node) =>
        node.nodeType === 3
          ? (node.textContent ?? '').trim().length > 0
          : node.nodeType === 1 && !(node as Element).hasAttribute('slot'),
      );
      this.messageEl.hidden = !slotted;
    }

    // The trailing arrow signals "this leads somewhere" — only for links.
    this.arrowEl.hidden = !this.anchor;
  }

  private onPointerEnter = (): void => {
    if (!this.anchor) return;
    if (prefersReducedMotion()) return;
    const vars = badgeGroupNudgeVars();
    gsap.to(this.arrowEl, {
      x: BADGE_GROUP_MOTION.arrowTravel,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onPointerLeave = (): void => {
    if (!this.anchor || prefersReducedMotion()) return;
    const vars = badgeGroupNudgeVars();
    gsap.to(this.arrowEl, {
      x: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onBlur = (): void => {
    gsap.to(this.arrowEl, { x: 0, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.arrowEl);
  }
}

if (!customElements.get('fx-badge-group')) {
  customElements.define('fx-badge-group', FxBadgeGroup);
}
