import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-button';
import '../atoms/fx-icon';
import { hasContent } from './batch-5b-utils';

type Align = 'center' | 'split';
type Variant = 'darkroom' | 'accent-glow' | 'bordered';

const ALIGNS: readonly Align[] = ['center', 'split'];
const VARIANTS: readonly Variant[] = ['darkroom', 'accent-glow', 'bordered'];

const styles = `
  [hidden] {
    display: none !important;
  }

  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .panel {
    position: relative;
    isolation: isolate;
    width: 100%;
    border-radius: var(--fx-radius-lg, 18px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    overflow: hidden;
  }

  .panel::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 60%;
    background: var(--fx-sheen);
    opacity: 0.6;
    pointer-events: none;
    z-index: -1;
  }

  /* Accent-glow — radial accent bloom behind the content. */
  :host([variant="accent-glow"]) .panel {
    background:
      radial-gradient(
        120% 130% at 50% 0%,
        color-mix(in srgb, var(--fx-accent) 24%, transparent) 0%,
        transparent 62%
      ),
      var(--fx-surface-elevated);
    border-color: color-mix(in srgb, var(--fx-accent) 38%, var(--fx-border-strong));
  }

  /* Darkroom — deep obsidian panel with a hairline ring. */
  :host([variant="darkroom"]) .panel {
    background:
      radial-gradient(
        130% 120% at 50% -10%,
        color-mix(in srgb, var(--fx-accent) 12%, transparent) 0%,
        transparent 58%
      ),
      var(--fx-surface);
    border-color: var(--fx-border);
  }

  /* Bordered — transparent, framed by a strong hairline only. */
  :host([variant="bordered"]) .panel {
    background: transparent;
    border-color: var(--fx-border-strong);
  }

  :host([variant="bordered"]) .panel::before {
    display: none;
  }

  .inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
    padding: 52px 32px;
    text-align: center;
  }

  /* Split — copy on the left, actions on the right. */
  :host([align="split"]) .inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    text-align: left;
    padding: 40px 44px;
    gap: 32px;
  }

  .copy {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 56ch;
  }

  .eyebrow {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .eyebrow:empty { display: none; }

  .title {
    margin: 0;
    font-size: clamp(1.5rem, 3.6vw, 2.4rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.024em;
    line-height: 1.12;
    color: var(--fx-ink);
    text-wrap: balance;
  }

  .title:empty { display: none; }

  .description {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.6;
    color: var(--fx-ink-muted);
  }

  .description:empty { display: none; }

  .extra {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
  }

  .extra[hidden] { display: none !important; }

  :host([align="split"]) .extra {
    justify-content: flex-start;
  }

  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
  }

  :host([align="center"]) .actions {
    justify-content: center;
  }

  .actions[hidden] { display: none !important; }

  .stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
  }

  :host([align="split"]) .stack {
    align-items: flex-end;
    flex: none;
  }

  @media (max-width: 720px) {
    :host([align="split"]) .inner {
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 40px 24px;
    }

    :host([align="split"]) .stack {
      align-items: center;
    }

    :host([align="split"]) .extra {
      justify-content: center;
    }
  }
`;

const content = `
  <section class="panel" part="panel">
    <div class="inner" part="inner">
      <div class="copy" part="copy">
        <p class="eyebrow" part="eyebrow"></p>
        <h2 class="title" part="title"></h2>
        <p class="description" part="description"></p>
      </div>
      <div class="stack">
        <div class="actions" part="actions"><slot name="actions"></slot></div>
        <div class="extra" part="extra" hidden><slot name="extra"></slot></div>
      </div>
    </div>
  </section>
`;

export class FxCtaSection extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'eyebrow',
      'title',
      'description',
      'primary-label',
      'primary-href',
      'secondary-label',
      'secondary-href',
      'align',
      'variant',
    ];
  }

  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private descEl!: HTMLParagraphElement;
  private actionsEl!: HTMLDivElement;
  private actionsSlot!: HTMLSlotElement;
  private extraEl!: HTMLDivElement;
  private extraSlot!: HTMLSlotElement;

  private primaryButton: HTMLElement | null = null;
  private secondaryButton: HTMLElement | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.eyebrowEl = this.query<HTMLParagraphElement>('.eyebrow');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.descEl = this.query<HTMLParagraphElement>('.description');
    this.actionsEl = this.query<HTMLDivElement>('.actions');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');
    this.extraEl = this.query<HTMLDivElement>('.extra');
    this.extraSlot = this.query<HTMLSlotElement>('slot[name="extra"]');

    this.actionsSlot.addEventListener('slotchange', this.refreshSlots);
    this.extraSlot.addEventListener('slotchange', this.refreshSlots);
  }

  private safeAlign(): Align {
    const raw = this.getAttribute('align');
    return ALIGNS.includes(raw as Align) ? (raw as Align) : 'center';
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'accent-glow';
  }

  protected sync(): void {
    if (!this.titleEl) return;

    setAttr(this, 'align', this.safeAlign());
    setAttr(this, 'variant', this.safeVariant());

    this.eyebrowEl.textContent = this.getAttribute('eyebrow') ?? '';
    this.titleEl.textContent = this.getAttribute('title') ?? '';
    this.descEl.textContent = this.getAttribute('description') ?? '';

    this.buildDefaultActions();
    this.refreshSlots();
  }

  private buildDefaultActions(): void {
    const primaryLabel = this.getAttribute('primary-label') ?? '';
    const secondaryLabel = this.getAttribute('secondary-label') ?? '';

    // Custom slotted actions take precedence over the default buttons.
    if (hasContent(this.actionsSlot)) {
      this.primaryButton?.remove();
      this.secondaryButton?.remove();
      this.primaryButton = null;
      this.secondaryButton = null;
      return;
    }

    if (primaryLabel) {
      if (!this.primaryButton) {
        this.primaryButton = this.makeButton('primary', () => this.emit('fx-primary-click'));
      }
      this.updateButton(this.primaryButton, primaryLabel, 'primary');
    } else {
      this.primaryButton?.remove();
      this.primaryButton = null;
    }

    if (secondaryLabel) {
      if (!this.secondaryButton) {
        this.secondaryButton = this.makeButton('secondary', () => this.emit('fx-secondary-click'));
      }
      this.updateButton(this.secondaryButton, secondaryLabel, 'secondary');
    } else {
      this.secondaryButton?.remove();
      this.secondaryButton = null;
    }
  }

  private makeButton(variant: 'primary' | 'secondary', onClick: () => void): HTMLElement {
    const button = document.createElement('fx-button');
    button.setAttribute('variant', variant);
    button.setAttribute('size', 'lg');
    button.addEventListener('click', onClick);
    this.actionsEl.append(button);
    return button;
  }

  private updateButton(button: HTMLElement, label: string, variant: string): void {
    if (button.textContent !== label) button.textContent = label;
    setAttr(button, 'variant', variant);
  }

  private emit(type: 'fx-primary-click' | 'fx-secondary-click'): void {
    const isPrimary = type === 'fx-primary-click';
    const href = this.getAttribute(isPrimary ? 'primary-href' : 'secondary-href') ?? '';
    this.dispatchEvent(
      new CustomEvent(type, {
        detail: { href },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private refreshSlots = (): void => {
    const hasDefaultButtons = Boolean(this.primaryButton || this.secondaryButton);
    const hasActions = hasContent(this.actionsSlot) || hasDefaultButtons;
    this.actionsEl.hidden = !hasActions;
    this.extraEl.hidden = !hasContent(this.extraSlot);
  };
}

if (!customElements.get('fx-cta-section')) {
  customElements.define('fx-cta-section', FxCtaSection);
}
