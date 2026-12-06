import { FxElement } from '../atoms/base';
import '../atoms/fx-badge';
import '../molecules/fx-breadcrumb';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

const parseBreadcrumbs = (raw: string | null): BreadcrumbItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): BreadcrumbItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<BreadcrumbItem>;
      if (typeof candidate.label !== 'string') return [];
      return [
        {
          label: candidate.label,
          href: typeof candidate.href === 'string' ? candidate.href : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const BADGE_VARIANTS = ['neutral', 'accent', 'success', 'warning', 'danger'] as const;
type BadgeVariant = (typeof BADGE_VARIANTS)[number];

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
    gap: 14px;
    padding: 22px 0 0;
    border-bottom: 1px solid transparent;
  }

  :host([bordered]) .shell {
    border-bottom-color: var(--fx-border);
  }

  .crumbs {
    min-height: 0;
  }

  .crumbs[hidden] {
    display: none !important;
  }

  .main {
    display: flex;
    align-items: flex-start;
    gap: 16px;
  }

  .leading {
    flex: none;
    display: inline-flex;
    align-items: center;
  }

  .leading[data-empty] {
    display: none;
  }

  .titles {
    display: flex;
    flex-direction: column;
    gap: 7px;
    flex: 1;
    min-width: 0;
  }

  .title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .title {
    margin: 0;
    font-size: clamp(1.25rem, 3vw, 1.625rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.2;
    color: var(--fx-ink);
  }

  .title[hidden] {
    display: none !important;
  }

  .badge {
    flex: none;
  }

  .description {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.5;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink-muted);
    max-width: 68ch;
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

  .meta {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-ink-muted);
  }

  .meta[data-empty] {
    display: none;
  }

  .tabs {
    display: flex;
    align-items: stretch;
    margin-top: 4px;
    margin-bottom: -1px;
  }

  .tabs[data-empty] {
    display: none;
  }
`;

const content = `
  <div class="shell" part="shell">
    <div class="crumbs" part="crumbs" hidden>
      <fx-breadcrumb part="breadcrumb"></fx-breadcrumb>
    </div>
    <div class="main" part="main">
      <div class="leading" part="leading" data-empty><slot name="leading"></slot></div>
      <div class="titles" part="titles">
        <div class="title-row">
          <h1 class="title" part="title" hidden></h1>
          <fx-badge class="badge" part="badge" size="sm" hidden></fx-badge>
        </div>
        <p class="description" part="description" hidden></p>
      </div>
      <div class="actions" part="actions" data-empty><slot name="actions"></slot></div>
    </div>
    <div class="meta" part="meta" data-empty><slot name="meta"></slot></div>
    <div class="tabs" part="tabs" data-empty><slot name="tabs"></slot></div>
  </div>
`;

export class FxPageHeader extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['title', 'description', 'badge', 'badge-variant', 'breadcrumbs', 'bordered'];
  }

  private shell!: HTMLElement;
  private crumbs!: HTMLElement;
  private breadcrumb!: HTMLElement & { setAttribute(name: string, value: string): void };
  private titleEl!: HTMLHeadingElement;
  private badgeEl!: HTMLElement;
  private descriptionEl!: HTMLParagraphElement;
  private actions!: HTMLElement;
  private actionsSlot!: HTMLSlotElement;
  private meta!: HTMLElement;
  private metaSlot!: HTMLSlotElement;
  private tabs!: HTMLElement;
  private tabsSlot!: HTMLSlotElement;

  private lastCrumbsRaw: string | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.shell = this.query<HTMLElement>('.shell');
    this.crumbs = this.query<HTMLElement>('.crumbs');
    this.breadcrumb = this.query<HTMLElement>('.crumbs fx-breadcrumb');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.badgeEl = this.query<HTMLElement>('.badge');
    this.descriptionEl = this.query<HTMLParagraphElement>('.description');
    this.actions = this.query<HTMLElement>('.actions');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');
    this.meta = this.query<HTMLElement>('.meta');
    this.metaSlot = this.query<HTMLSlotElement>('slot[name="meta"]');
    this.tabs = this.query<HTMLElement>('.tabs');
    this.tabsSlot = this.query<HTMLSlotElement>('slot[name="tabs"]');

    this.actionsSlot.addEventListener('slotchange', this.refreshActions);
    this.metaSlot.addEventListener('slotchange', this.refreshMeta);
    this.tabsSlot.addEventListener('slotchange', this.refreshTabs);
  }

  private safeBadgeVariant(): BadgeVariant {
    const raw = this.getAttribute('badge-variant');
    return BADGE_VARIANTS.includes(raw as BadgeVariant)
      ? (raw as BadgeVariant)
      : 'neutral';
  }

  protected sync(): void {
    if (!this.shell) return;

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

    const crumbsRaw = this.getAttribute('breadcrumbs');
    if (crumbsRaw !== this.lastCrumbsRaw) {
      this.lastCrumbsRaw = crumbsRaw;
      const crumbs = parseBreadcrumbs(crumbsRaw);
      this.crumbs.hidden = crumbs.length === 0;
      if (crumbs.length > 0) {
        this.breadcrumb.setAttribute('items', JSON.stringify(crumbs));
      } else {
        this.breadcrumb.removeAttribute('items');
      }
    }

    this.refreshActions();
    this.refreshMeta();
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

  private refreshMeta = (): void => {
    this.meta.toggleAttribute('data-empty', !this.hasSlot(this.metaSlot));
  };

  private refreshTabs = (): void => {
    this.tabs.toggleAttribute('data-empty', !this.hasSlot(this.tabsSlot));
  };
}

if (!customElements.get('fx-page-header')) {
  customElements.define('fx-page-header', FxPageHeader);
}
