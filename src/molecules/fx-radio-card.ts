import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { RADIO_CARD_MOTION, prefersReducedMotion, radioCardIndicatorVars, radioCardReleaseVars } from '../tokens/motion';
import '../atoms/fx-badge';
import '../atoms/fx-icon';

const styles = `
  :host {
    display: block;
    min-width: 0;
  }

  :host([hidden]) {
    display: none;
  }

  .card {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    width: 100%;
    padding: 14px 16px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    font: inherit;
    text-align: left;
    cursor: pointer;
    will-change: transform;
    -webkit-tap-highlight-color: transparent;
    transition:
      border-color ${RADIO_CARD_MOTION.borderDuration}s ease,
      box-shadow ${RADIO_CARD_MOTION.borderDuration}s ease,
      background-color ${RADIO_CARD_MOTION.borderDuration}s ease;
  }

  .card:hover:not(:disabled) {
    background: var(--fx-surface-hover, #1a1c20);
  }

  .card[aria-checked="true"] {
    border-color: var(--fx-accent);
    box-shadow:
      inset 0 0 0 1px color-mix(in srgb, var(--fx-accent) 55%, transparent),
      0 0 0 3px color-mix(in srgb, var(--fx-accent) 16%, transparent);
  }

  .card:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .card[aria-checked="true"]:focus-visible {
    outline: none;
    box-shadow:
      var(--fx-ring),
      inset 0 0 0 1px color-mix(in srgb, var(--fx-accent) 55%, transparent);
  }

  .card:disabled,
  .card[aria-disabled="true"] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .indicator {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    margin-top: 1px;
    border-radius: var(--fx-radius-pill, 999px);
    box-shadow: inset 0 0 0 1.5px var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    transition: box-shadow ${RADIO_CARD_MOTION.borderDuration}s ease;
  }

  .card[aria-checked="true"] .indicator {
    box-shadow: inset 0 0 0 1.5px var(--fx-accent, #5e6ad2);
  }

  .dot {
    width: 10px;
    height: 10px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent, #5e6ad2);
    opacity: 0;
    transform: scale(${RADIO_CARD_MOTION.dotFromScale});
    will-change: transform, opacity;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .icon {
    flex: none;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .card[aria-checked="true"] .icon {
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .title {
    flex: 1;
    min-width: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.3;
  }

  .title:empty {
    display: none;
  }

  .badge {
    flex: none;
  }

  .badge[hidden] {
    display: none;
  }

  .price {
    flex: none;
    align-self: flex-start;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink, #f7f8f8);
    white-space: nowrap;
  }

  .price:empty {
    display: none;
  }

  .description {
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.45;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink-muted, #8a8f98);
  }

  .description:empty {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .card,
    .indicator {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <button class="card" part="card" type="button" role="radio" aria-checked="false" tabindex="0">
    <span class="indicator" part="indicator" aria-hidden="true">
      <span class="dot" part="dot"></span>
    </span>
    <span class="body" part="body">
      <span class="head" part="head">
        <fx-icon class="icon" part="icon" size="sm" hidden></fx-icon>
        <span class="title" part="title"></span>
        <fx-badge class="badge" part="badge" variant="accent" size="sm" hidden></fx-badge>
      </span>
      <span class="description" part="description"></span>
    </span>
    <span class="price" part="price"></span>
  </button>
`;

export class FxRadioCard extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'title', 'description', 'price', 'badge', 'icon', 'disabled', 'checked'];
  }

  private card!: HTMLButtonElement;
  private dot!: HTMLSpanElement;
  private icon!: HTMLElement;
  private titleEl!: HTMLSpanElement;
  private badgeEl!: HTMLElement;
  private descriptionEl!: HTMLSpanElement;
  private priceEl!: HTMLSpanElement;
  private lastChecked = false;
  private didInit = false;
  private roving = true;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.card = this.query<HTMLButtonElement>('.card');
    this.dot = this.query<HTMLSpanElement>('.dot');
    this.icon = this.query<HTMLElement>('.icon');
    this.titleEl = this.query<HTMLSpanElement>('.title');
    this.badgeEl = this.query<HTMLElement>('.badge');
    this.descriptionEl = this.query<HTMLSpanElement>('.description');
    this.priceEl = this.query<HTMLSpanElement>('.price');

    this.card.addEventListener('click', this.onClick);
    this.card.addEventListener('keydown', this.onKeyDown);
    this.card.addEventListener('pointerdown', this.onPointerDown);
    this.card.addEventListener('keyup', this.onKeyUp);
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public get checked(): boolean {
    return this.hasAttribute('checked');
  }

  public isDisabled(): boolean {
    return this.hasAttribute('disabled') || this.hasAttribute('group-disabled');
  }

  /** The group marks exactly one card as the tab stop (roving tabindex). */
  public setRoving(active: boolean): void {
    this.roving = active;
    if (this.card) {
      this.card.tabIndex = active && !this.isDisabled() ? 0 : -1;
    }
  }

  protected sync(): void {
    if (!this.card) return;

    const disabled = this.isDisabled();
    const checked = this.flag('checked');
    const title = this.getAttribute('title') ?? '';
    const description = this.getAttribute('description') ?? '';
    const price = this.getAttribute('price') ?? '';
    const badge = this.getAttribute('badge') ?? '';
    const icon = this.getAttribute('icon') ?? '';

    this.card.disabled = disabled;
    this.card.tabIndex = !disabled && this.roving ? 0 : -1;
    this.card.setAttribute('aria-checked', String(checked));
    this.card.setAttribute('aria-disabled', String(disabled));

    this.titleEl.textContent = title;
    this.descriptionEl.textContent = description;
    this.priceEl.textContent = price;

    this.badgeEl.textContent = badge;
    this.badgeEl.hidden = badge.length === 0;

    this.icon.hidden = icon.length === 0;
    if (icon) this.icon.setAttribute('name', icon);
    else this.icon.removeAttribute('name');

    const accessibleName = title || this.value || 'Option';
    this.card.setAttribute('aria-label', accessibleName);
    if (description) this.card.setAttribute('aria-description', description);
    else this.card.removeAttribute('aria-description');

    if (!this.didInit) {
      this.didInit = true;
      this.lastChecked = checked;
      this.render(checked, false);
      return;
    }

    if (checked !== this.lastChecked) {
      this.lastChecked = checked;
      this.render(checked, true);
    }
  }

  private render(checked: boolean, animate: boolean): void {
    if (!animate || prefersReducedMotion()) {
      gsap.set(this.dot, {
        scale: checked ? 1 : RADIO_CARD_MOTION.dotFromScale,
        opacity: checked ? 1 : 0,
      });
      return;
    }

    if (checked) {
      const vars = radioCardIndicatorVars();
      gsap.fromTo(
        this.dot,
        { scale: RADIO_CARD_MOTION.dotFromScale, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
        },
      );
    } else {
      gsap.to(this.dot, {
        scale: RADIO_CARD_MOTION.dotFromScale,
        opacity: 0,
        duration: 0.12,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    }
  }

  private request(): void {
    if (this.isDisabled()) return;

    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-radio-card-request', {
        detail: { value: this.value },
        bubbles: true,
        composed: true,
      }),
    );

    // Standalone cards (no group) own their own selection.
    if (!this.closest('fx-radio-card-group') && !this.flag('checked')) {
      this.setAttribute('checked', '');
      this.dispatchEvent(
        new CustomEvent('fx-change', {
          detail: { value: this.value },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private press(): void {
    if (prefersReducedMotion() || this.isDisabled()) return;

    const release = radioCardReleaseVars();
    gsap
      .timeline({ defaults: { overwrite: 'auto' } })
      .to(this.card, {
        scale: RADIO_CARD_MOTION.pressScale,
        duration: RADIO_CARD_MOTION.pressDuration,
        ease: 'power2.out',
      })
      .to(this.card, {
        scale: 1,
        duration: release.duration,
        ease: release.ease,
      });
  }

  private onClick = (): void => {
    this.request();
  };

  private onPointerDown = (): void => {
    this.press();
  };

  private onKeyUp = (): void => {
    if (prefersReducedMotion()) return;
    gsap.to(this.card, { scale: 1, duration: 0.18, ease: 'power2.out', overwrite: 'auto' });
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat) return;
    this.press();
    this.request();
  };
}

if (!customElements.get('fx-radio-card')) {
  customElements.define('fx-radio-card', FxRadioCard);
}
