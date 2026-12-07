import { FxElement } from '../atoms/base';
import '../atoms/fx-badge';

const BADGE_VARIANTS = ['neutral', 'accent', 'success', 'warning', 'danger'] as const;
type BadgeVariant = (typeof BADGE_VARIANTS)[number];

type Density = 'default' | 'compact';

const styles = `
  :host {
    display: block;
    width: 100%;
  }

  :host([hidden]) {
    display: none;
  }

  [hidden] {
    display: none !important;
  }

  .shell {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid transparent;
  }

  :host([bordered]) .shell {
    border-bottom-color: var(--fx-border);
  }

  :host([density="compact"]) .shell {
    gap: 8px;
    padding-bottom: 8px;
  }

  .main {
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .heading {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .eyebrow {
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .eyebrow[hidden] {
    display: none !important;
  }

  .title-row {
    display: flex;
    align-items: center;
    gap: 9px;
  }

  .title {
    margin: 0;
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.3;
    color: var(--fx-ink);
  }

  :host([density="compact"]) .title {
    font-size: var(--fx-text-md, 0.9375rem);
  }

  .title[hidden] {
    display: none !important;
  }

  .badge {
    flex: none;
  }

  .description {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.5;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink-muted);
    max-width: 64ch;
  }

  :host([density="compact"]) .description {
    font-size: var(--fx-text-xs, 0.6875rem);
  }

  .description[hidden] {
    display: none !important;
  }

  .actions {
    flex: none;
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }

  .actions[data-empty] {
    display: none;
  }

  .tabs {
    display: flex;
    align-items: stretch;
    margin-bottom: -13px;
  }

  :host([density="compact"]) .tabs {
    margin-bottom: -9px;
  }

  .tabs[data-empty] {
    display: none;
  }
`;

const content = `
  <div class="shell" part="shell">
    <div class="main" part="main">
      <div class="heading" part="heading">
        <span class="eyebrow" part="eyebrow" hidden></span>
        <div class="title-row">
          <h2 class="title" part="title" hidden></h2>
          <fx-badge class="badge" part="badge" size="sm" hidden></fx-badge>
        </div>
        <p class="description" part="description" hidden></p>
      </div>
      <div class="actions" part="actions" data-empty><slot name="actions"></slot></div>
    </div>
    <div class="tabs" part="tabs" data-empty><slot name="tabs"></slot></div>
  </div>
`;

export class FxSectionHeader extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['title', 'description', 'eyebrow', 'badge', 'density', 'bordered'];
  }

  private shell!: HTMLElement;
  private eyebrowEl!: HTMLElement;
  private titleEl!: HTMLHeadingElement;
  private badgeEl!: HTMLElement;
  private descriptionEl!: HTMLParagraphElement;
  private actions!: HTMLElement;
  private actionsSlot!: HTMLSlotElement;
  private tabs!: HTMLElement;
  private tabsSlot!: HTMLSlotElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.shell = this.query<HTMLElement>('.shell');
    this.eyebrowEl = this.query<HTMLElement>('.eyebrow');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.badgeEl = this.query<HTMLElement>('.badge');
    this.descriptionEl = this.query<HTMLParagraphElement>('.description');
    this.actions = this.query<HTMLElement>('.actions');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');
    this.tabs = this.query<HTMLElement>('.tabs');
    this.tabsSlot = this.query<HTMLSlotElement>('slot[name="tabs"]');

    this.actionsSlot.addEventListener('slotchange', this.refreshActions);
    this.tabsSlot.addEventListener('slotchange', this.refreshTabs);
  }

  private safeDensity(): Density {
    return this.getAttribute('density') === 'compact' ? 'compact' : 'default';
  }

  private safeBadgeVariant(): BadgeVariant {
    const raw = this.getAttribute('badge-variant');
    return BADGE_VARIANTS.includes(raw as BadgeVariant)
      ? (raw as BadgeVariant)
      : 'neutral';
  }

  protected sync(): void {
    if (!this.shell) return;

    const density = this.safeDensity();
    if (this.getAttribute('density') !== density) this.setAttribute('density', density);

    const eyebrow = this.getAttribute('eyebrow') ?? '';
    this.eyebrowEl.textContent = eyebrow;
    this.eyebrowEl.hidden = eyebrow.length === 0;

    const title = this.getAttribute('title') ?? '';
    this.titleEl.textContent = title;
    this.titleEl.hidden = title.length === 0;

    const description = this.getAttribute('description') ?? '';
    this.descriptionEl.textContent = description;
    this.descriptionEl.hidden = description.length === 0;

    const badge = this.getAttribute('badge') ?? '';
    this.badgeEl.hidden = badge.length === 0;
    if (badge) {
      this.badgeEl.textContent = badge;
      this.badgeEl.setAttribute('variant', this.safeBadgeVariant());
    }

    this.refreshActions();
    this.refreshTabs();
  }

  private hasSlot(slot: HTMLSlotElement): boolean {
    return slot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
  }

  private refreshActions = (): void => {
    this.actions.toggleAttribute('data-empty', !this.hasSlot(this.actionsSlot));
  };

  private refreshTabs = (): void => {
    this.tabs.toggleAttribute('data-empty', !this.hasSlot(this.tabsSlot));
  };
}

if (!customElements.get('fx-section-header')) {
  customElements.define('fx-section-header', FxSectionHeader);
}
