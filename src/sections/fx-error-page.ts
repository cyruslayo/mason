import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { ERROR_PAGE_MOTION, errorEntranceVars } from '../tokens/motion-5a';
import '../atoms/fx-button';
import '../molecules/fx-featured-icon';

const styles = `
  :host {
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

  .page {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: min(72vh, 640px);
    padding: clamp(56px, 10vh, 120px) clamp(18px, 4vw, 48px);
    background: var(--fx-surface);
    color: var(--fx-ink);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  :host([compact]) .page {
    min-height: 0;
    padding: clamp(36px, 6vh, 64px) clamp(18px, 4vw, 40px);
  }

  /* Architectural hairline crosshairs behind the status code. */
  .crosshairs {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    opacity: ${ERROR_PAGE_MOTION.crosshairOpacity};
  }

  .crosshairs::before,
  .crosshairs::after {
    content: "";
    position: absolute;
    background: var(--fx-border);
  }

  .crosshairs::before {
    top: 50%;
    left: 0;
    right: 0;
    height: 1px;
  }

  .crosshairs::after {
    left: 50%;
    top: 0;
    bottom: 0;
    width: 1px;
  }

  .glow {
    position: absolute;
    top: 30%;
    left: 50%;
    width: min(640px, 110%);
    height: 60%;
    transform: translate(-50%, -30%);
    background: radial-gradient(
      50% 50% at 50% 50%,
      var(--fx-accent-glow) 0%,
      transparent 70%
    );
    opacity: 0.55;
    z-index: -1;
    pointer-events: none;
  }

  .inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 18px;
    width: 100%;
    max-width: 560px;
  }

  :host([compact]) .inner {
    gap: 12px;
    max-width: 460px;
  }

  .icon {
    margin-bottom: 2px;
  }

  .icon[hidden] {
    display: none !important;
  }

  .code {
    margin: 0;
    font-family: var(--fx-font-mono);
    font-size: clamp(3.5rem, 14vw, 8rem);
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 0.95;
    letter-spacing: -0.04em;
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum" 1;
    color: var(--fx-ink);
    will-change: transform, opacity;
  }

  :host([compact]) .code {
    font-size: clamp(2.5rem, 9vw, 4rem);
  }

  .title {
    margin: 0;
    font-size: clamp(1.25rem, 3vw, 1.75rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.2;
    color: var(--fx-ink);
    text-wrap: balance;
  }

  .title:empty {
    display: none;
  }

  .description {
    margin: 0;
    max-width: 46ch;
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.55;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink-muted);
  }

  .description:empty {
    display: none;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 6px;
  }

  .actions[hidden] {
    display: none !important;
  }

  ::slotted([slot="actions"]) {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }

  .extra {
    width: 100%;
    max-width: 420px;
    margin-top: 10px;
  }

  .extra[hidden] {
    display: none !important;
  }

  @media (prefers-reduced-motion: reduce) {
    .code {
      will-change: auto;
    }
  }
`;

const content = `
  <section class="page" part="page">
    <div class="crosshairs" part="crosshairs" aria-hidden="true"></div>
    <div class="glow" aria-hidden="true"></div>
    <div class="inner" part="inner">
      <fx-featured-icon class="icon" part="icon" size="lg" variant="darkroom" color="neutral" hidden></fx-featured-icon>
      <p class="code" part="code"></p>
      <h1 class="title" part="title"></h1>
      <p class="description" part="description"></p>
      <div class="actions" part="actions">
        <slot name="actions">
          <fx-button class="primary" part="primary" variant="primary" size="md"></fx-button>
          <fx-button class="secondary" part="secondary" variant="secondary" size="md" hidden></fx-button>
        </slot>
      </div>
      <div class="extra" part="extra" hidden><slot name="extra"></slot></div>
    </div>
  </section>
`;

export class FxErrorPage extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'code',
      'title',
      'description',
      'primary-label',
      'primary-href',
      'secondary-label',
      'secondary-href',
      'icon',
      'compact',
    ];
  }

  private pageEl!: HTMLElement;
  private iconEl!: HTMLElement;
  private codeEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private descEl!: HTMLParagraphElement;
  private actionsEl!: HTMLDivElement;
  private actionsSlot!: HTMLSlotElement;
  private primaryEl!: HTMLElement;
  private secondaryEl!: HTMLElement;
  private extraEl!: HTMLDivElement;
  private extraSlot!: HTMLSlotElement;

  private entered = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.pageEl = this.query<HTMLElement>('.page');
    this.iconEl = this.query<HTMLElement>('.icon');
    this.codeEl = this.query<HTMLParagraphElement>('.code');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.descEl = this.query<HTMLParagraphElement>('.description');
    this.actionsEl = this.query<HTMLDivElement>('.actions');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');
    this.primaryEl = this.query<HTMLElement>('.primary');
    this.secondaryEl = this.query<HTMLElement>('.secondary');
    this.extraEl = this.query<HTMLDivElement>('.extra');
    this.extraSlot = this.query<HTMLSlotElement>('slot[name="extra"]');

    this.primaryEl.addEventListener('click', this.onPrimaryClick);
    this.secondaryEl.addEventListener('click', this.onSecondaryClick);
    this.actionsSlot.addEventListener('slotchange', this.refreshActions);
    this.extraSlot.addEventListener('slotchange', this.refreshExtra);
  }

  private hasAssigned(name: string): boolean {
    const slot = this.root.querySelector<HTMLSlotElement>(`slot[name="${name}"]`);
    if (!slot) return false;
    return slot
      .assignedNodes()
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
  }

  protected sync(): void {
    if (!this.pageEl) return;

    this.codeEl.textContent = this.getAttribute('code') ?? '404';
    this.titleEl.textContent = this.getAttribute('title') ?? 'Page not found';
    this.descEl.textContent =
      this.getAttribute('description') ??
      'The page you are looking for moved, was deleted, or never existed.';

    const icon = this.getAttribute('icon') ?? 'alert-triangle';
    if (icon === 'none' || icon === '') {
      this.iconEl.hidden = true;
    } else {
      this.iconEl.hidden = false;
      setAttr(this.iconEl, 'name', icon);
    }

    const primaryLabel = this.getAttribute('primary-label') ?? 'Go home';
    const secondaryLabel = this.getAttribute('secondary-label') ?? '';
    this.primaryEl.textContent = primaryLabel;
    this.secondaryEl.textContent = secondaryLabel;
    this.primaryEl.hidden = primaryLabel.length === 0;
    this.secondaryEl.hidden = secondaryLabel.length === 0;
    this.applyHref(this.primaryEl, this.getAttribute('primary-href') ?? '/');
    this.applyHref(this.secondaryEl, this.getAttribute('secondary-href'));

    this.refreshActions();
    this.refreshExtra();

    if (!this.entered) {
      this.entered = true;
      this.playEntrance();
    }
  }

  private applyHref(el: HTMLElement, href: string | null): void {
    if (href) el.setAttribute('data-href', href);
    else el.removeAttribute('data-href');
  }

  private refreshActions = (): void => {
    if (this.hasAssigned('actions')) {
      this.actionsEl.hidden = false;
      this.primaryEl.hidden = true;
      this.secondaryEl.hidden = true;
      return;
    }
    const any = !this.primaryEl.hidden || !this.secondaryEl.hidden;
    this.actionsEl.hidden = !any;
  };

  private refreshExtra = (): void => {
    this.extraEl.hidden = !this.hasAssigned('extra');
  };

  private playEntrance(): void {
    if (prefersReducedMotion()) {
      gsap.set(this.codeEl, { opacity: 1, scale: 1, y: 0 });
      return;
    }
    const vars = errorEntranceVars();
    gsap.fromTo(
      this.codeEl,
      {
        opacity: 0,
        scale: ERROR_PAGE_MOTION.codeScaleFrom,
        y: ERROR_PAGE_MOTION.codeTravel,
      },
      { opacity: 1, scale: 1, y: 0, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );
  }

  disconnectedCallback(): void {
    gsap.killTweensOf(this.codeEl);
  }

  private onPrimaryClick = (): void => {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-primary-click', {
        detail: { href: this.getAttribute('primary-href') ?? '/' },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onSecondaryClick = (): void => {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-secondary-click', {
        detail: { href: this.getAttribute('secondary-href') ?? '' },
        bubbles: true,
        composed: true,
      }),
    );
  };
}

if (!customElements.get('fx-error-page')) {
  customElements.define('fx-error-page', FxErrorPage);
}
