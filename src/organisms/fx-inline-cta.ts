import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { inlineCtaExitSeconds } from '../tokens/motion-4c';
import '../atoms/fx-surface';
import '../molecules/fx-featured-icon';
import '../atoms/fx-close-button';

type Variant = 'default' | 'accent' | 'subtle';
type Layout = 'horizontal' | 'stacked';

const VARIANTS: readonly Variant[] = ['default', 'accent', 'subtle'];
const LAYOUTS: readonly Layout[] = ['horizontal', 'stacked'];

const styles = `
  :host {
    --_tone: var(--fx-accent);
    --_tone-soft: color-mix(in srgb, var(--fx-accent) 12%, transparent);

    display: block;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  fx-surface {
    --_cta-pad: 14px;
  }

  .cta {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-width: 0;
    will-change: height, opacity;
  }

  :host([layout="stacked"]) .cta {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }

  :host([variant="accent"]) fx-surface::part(surface) {
    background:
      radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, var(--fx-accent) 18%, transparent) 0%, transparent 60%),
      var(--fx-surface-elevated);
    border-color: color-mix(in srgb, var(--fx-accent) 34%, var(--fx-border-strong));
  }

  :host([variant="subtle"]) fx-surface::part(surface) {
    background: color-mix(in srgb, var(--fx-accent) 10%, transparent);
    border-color: color-mix(in srgb, var(--fx-accent) 20%, var(--fx-border));
  }

  .media {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :host([layout="stacked"]) .media { align-self: center; }

  .media[hidden] { display: none !important; }

  .body {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  :host([layout="stacked"]) .body { align-items: center; }

  .title {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.35;
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .description {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.5;
    color: var(--fx-ink-muted);
  }

  .description:empty { display: none; }

  .actions {
    flex: none;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  :host([layout="stacked"]) .actions { justify-content: center; }

  .actions[hidden] { display: none !important; }

  .close {
    flex: none;
    align-self: flex-start;
    margin: -4px -4px 0 0;
  }

  :host([layout="stacked"]) .close { align-self: flex-end; }

  .close[hidden] { display: none !important; }

  @media (prefers-reduced-motion: reduce) {
    .cta { will-change: auto; }
  }
`;

const content = `
  <fx-surface part="surface" elevation="1" padding="md" radius="lg">
    <div class="cta" part="cta">
      <div class="media" part="media"><slot name="media"></slot></div>
      <div class="body" part="body">
        <p class="title" part="title"></p>
        <p class="description" part="description"></p>
      </div>
      <div class="actions" part="actions"><slot name="actions"></slot></div>
      <fx-close-button class="close" part="close" size="sm" label="Dismiss" hidden></fx-close-button>
    </div>
  </fx-surface>
`;

export class FxInlineCta extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['title', 'description', 'icon', 'variant', 'layout', 'dismissible'];
  }

  private surfaceEl!: HTMLElement;
  private ctaEl!: HTMLDivElement;
  private mediaEl!: HTMLDivElement;
  private mediaSlot!: HTMLSlotElement;
  private titleEl!: HTMLParagraphElement;
  private descEl!: HTMLParagraphElement;
  private actionsEl!: HTMLDivElement;
  private actionsSlot!: HTMLSlotElement;
  private closeEl!: HTMLElement;
  private featured!: HTMLElement;

  private dismissing = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.surfaceEl = this.query<HTMLElement>('fx-surface');
    this.ctaEl = this.query<HTMLDivElement>('.cta');
    this.mediaEl = this.query<HTMLDivElement>('.media');
    this.mediaSlot = this.query<HTMLSlotElement>('slot[name="media"]');
    this.titleEl = this.query<HTMLParagraphElement>('.title');
    this.descEl = this.query<HTMLParagraphElement>('.description');
    this.actionsEl = this.query<HTMLDivElement>('.actions');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');
    this.closeEl = this.query<HTMLElement>('.close');

    this.featured = document.createElement('fx-featured-icon');
    this.featured.setAttribute('size', 'sm');
    this.featured.setAttribute('name', 'sparkles');
    this.featured.setAttribute('part', 'icon');
    this.mediaEl.append(this.featured);

    this.closeEl.addEventListener('fx-close', this.onClose);
    this.mediaSlot.addEventListener('slotchange', this.refreshMedia);
    this.actionsSlot.addEventListener('slotchange', this.refreshActions);
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'default';
  }

  private safeLayout(): Layout {
    const raw = this.getAttribute('layout');
    return LAYOUTS.includes(raw as Layout) ? (raw as Layout) : 'horizontal';
  }

  protected sync(): void {
    if (!this.ctaEl) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) setAttr(this, 'variant', variant);

    const layout = this.safeLayout();
    if (this.getAttribute('layout') !== layout) setAttr(this, 'layout', layout);

    if (this.dismissing) return;

    this.titleEl.textContent = this.getAttribute('title') ?? '';
    this.descEl.textContent = this.getAttribute('description') ?? '';

    const icon = this.getAttribute('icon') ?? 'sparkles';
    this.featured.setAttribute('name', icon);

    this.closeEl.hidden = !this.flag('dismissible');

    this.refreshMedia();
    this.refreshActions();
  }

  private refreshMedia = (): void => {
    const hasCustom = this.mediaSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.featured.hidden = hasCustom;
    this.mediaEl.hidden = false;
  };

  private refreshActions = (): void => {
    const hasActions = this.actionsSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.actionsEl.hidden = !hasActions;
  };

  private onClose = (): void => {
    this.dismiss();
  };

  /** Collapse height + opacity, then hide the host and announce dismissal. */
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

    const seconds = inlineCtaExitSeconds();
    if (seconds === 0) {
      finish();
      return;
    }

    const height = this.ctaEl.getBoundingClientRect().height;
    this.surfaceEl.style.overflow = 'hidden';
    gsap.killTweensOf([this.ctaEl, this.surfaceEl]);
    gsap.set(this.ctaEl, { height });
    gsap.to(this.ctaEl, {
      height: 0,
      opacity: 0,
      marginTop: -1,
      marginBottom: -1,
      duration: seconds,
      ease: 'power2.in',
      onComplete: finish,
    });
  }

  disconnectedCallback(): void {
    gsap.killTweensOf([this.ctaEl, this.surfaceEl]);
  }
}

if (!customElements.get('fx-inline-cta')) {
  customElements.define('fx-inline-cta', FxInlineCta);
}
