import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { NAVBAR_MOTION } from '../tokens/motion';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';
import { FxDrawer } from '../molecules/fx-drawer';

interface NavItem {
  id: string;
  label: string;
  href?: string;
  icon?: string;
  active?: boolean;
  badge?: string;
}

const parseItems = (raw: string | null): NavItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): NavItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<NavItem>;
      if (typeof candidate.id !== 'string' || typeof candidate.label !== 'string') {
        return [];
      }
      return [
        {
          id: candidate.id,
          label: candidate.label,
          href: typeof candidate.href === 'string' ? candidate.href : undefined,
          icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
          active: candidate.active === true,
          badge: typeof candidate.badge === 'string' ? candidate.badge : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_blur: ${NAVBAR_MOTION.blurRest}px;

    display: block;
    width: 100%;
    position: relative;
    z-index: 50;
  }

  :host([hidden]) {
    display: none;
  }

  [hidden] {
    display: none !important;
  }

  .bar {
    position: relative;
    display: flex;
    align-items: center;
    gap: 18px;
    height: var(--fx-navbar-height, 56px);
    padding: 0 clamp(14px, 3vw, 28px);
    background: color-mix(in srgb, var(--fx-surface) 82%, transparent);
    border-bottom: 1px solid transparent;
    transition:
      background-color ${NAVBAR_MOTION.transitionDuration}s ${NAVBAR_MOTION.transitionEase},
      border-color ${NAVBAR_MOTION.transitionDuration}s ${NAVBAR_MOTION.transitionEase},
      backdrop-filter ${NAVBAR_MOTION.transitionDuration}s ${NAVBAR_MOTION.transitionEase};
  }

  :host([safe-area]) .bar {
    padding-top: env(safe-area-inset-top, 0px);
    height: calc(var(--fx-navbar-height, 56px) + env(safe-area-inset-top, 0px));
  }

  :host([page-title]) .bar {
    gap: 10px;
  }

  .back-button {
    flex: none;
    margin-left: -6px;
  }

  .back-button::part(button) {
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
  }

  .page-title {
    flex: 1;
    min-width: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink);
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  :host([sticky]) .bar {
    position: sticky;
    top: 0;
  }

  :host(:not([blur="false"])) .bar {
    backdrop-filter: blur(var(--_blur));
    -webkit-backdrop-filter: blur(var(--_blur));
  }

  :host([blur="false"]) .bar {
    background: var(--fx-surface);
    backdrop-filter: none;
  }

  /* Scroll intensifies the darkroom backdrop + hairline border. */
  :host([data-scrolled]) {
    --_blur: ${NAVBAR_MOTION.blurScrolled}px;
  }

  :host([data-scrolled]:not([blur="false"])) .bar {
    background: color-mix(in srgb, var(--fx-surface) 72%, transparent);
  }

  :host([bordered]) .bar {
    border-bottom-color: var(--fx-border);
  }

  :host([data-scrolled][bordered]) .bar {
    border-bottom-color: var(--fx-border-strong);
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    flex: none;
    color: var(--fx-ink);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    white-space: nowrap;
  }

  .brand:empty {
    display: none;
  }

  .links {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .links[hidden] {
    display: none !important;
  }

  .link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 34px;
    padding: 0 11px;
    border-radius: var(--fx-radius-md, 10px);
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 140ms ease,
      color 140ms ease;
  }

  .link:hover {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .link:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .link[data-active] {
    color: var(--fx-ink);
    background: color-mix(in srgb, var(--fx-accent) 14%, transparent);
  }

  .link .link-icon {
    flex: none;
    color: currentColor;
    opacity: 0.85;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
  }

  .actions[data-empty] {
    display: none;
  }

  .mobile-trigger {
    display: none;
    flex: none;
  }

  :host([data-narrow]) .mobile-trigger {
    display: inline-flex;
  }

  .center {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
  }

  .center[data-empty] {
    display: none;
  }

  /* Drawer nav list — lives in the navbar's shadow tree, so these styles
     apply across the light-DOM boundary of <fx-drawer>. */
  .drawer-nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .drawer-link {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 11px 12px;
    border-radius: var(--fx-radius-md, 10px);
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-medium, 500);
    text-decoration: none;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .drawer-link:hover {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .drawer-link[data-active] {
    color: var(--fx-ink);
    background: color-mix(in srgb, var(--fx-accent) 14%, transparent);
  }

  .drawer-badge {
    margin-left: auto;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .drawer-footer {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--fx-border);
  }
`;

const content = `
  <div class="bar" part="bar">
    <fx-icon-button class="back-button" part="back-button" variant="ghost" label="Back" hidden><fx-icon name="arrow-left" size="md" aria-hidden="true"></fx-icon></fx-icon-button>
    <span class="brand" part="brand"><slot name="brand"></slot></span>
    <nav class="links" part="links" aria-label="Primary"></nav>
    <div class="page-title" part="page-title" hidden></div>
    <div class="center" part="center" data-empty><slot></slot></div>
    <div class="actions" part="actions" data-empty><slot name="actions"></slot></div>
    <fx-icon-button class="mobile-trigger" part="mobile-trigger" label="Open menu"
      variant="ghost" size="md"><fx-icon name="menu" size="lg"></fx-icon></fx-icon-button>
  </div>
`;

export class FxNavbar extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'sticky',
      'bordered',
      'blur',
      'items',
      'mobile-breakpoint',
      'brand-label',
      'scrolled',
      'back-button',
      'back-label',
      'page-title',
      'safe-area',
    ];
  }

  private bar!: HTMLElement;
  private backButtonEl!: HTMLElement;
  private brandSlot!: HTMLSlotElement;
  private links!: HTMLElement;
  private pageTitleEl!: HTMLElement;
  private center!: HTMLElement;
  private centerSlot!: HTMLSlotElement;
  private actions!: HTMLElement;
  private actionsSlot!: HTMLSlotElement;
  private mobileTrigger!: HTMLElement;

  get pageTitle(): string {
    return this.getAttribute('page-title') ?? '';
  }

  set pageTitle(value: string) {
    const next = String(value ?? '');
    if (next) this.setAttribute('page-title', next);
    else this.removeAttribute('page-title');
  }

  get backButton(): boolean {
    return this.hasAttribute('back-button') && this.getAttribute('back-button') !== 'false';
  }

  set backButton(value: boolean) {
    if (value) this.setAttribute('back-button', '');
    else this.removeAttribute('back-button');
  }

  get backLabel(): string {
    return this.getAttribute('back-label')?.trim() || 'Back';
  }

  set backLabel(value: string) {
    const next = String(value ?? '').trim();
    if (next) this.setAttribute('back-label', next);
    else this.removeAttribute('back-label');
  }

  get safeArea(): boolean {
    return this.hasAttribute('safe-area') && this.getAttribute('safe-area') !== 'false';
  }

  set safeArea(value: boolean) {
    if (value) this.setAttribute('safe-area', '');
    else this.removeAttribute('safe-area');
  }

  private drawer: FxDrawer | null = null;
  private drawerList: HTMLUListElement | null = null;

  private items: NavItem[] = [];
  private lastItemsRaw: string | null = null;
  private didInit = false;
  private resizeObserver: ResizeObserver | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.bar = this.query<HTMLElement>('.bar');
    this.backButtonEl = this.query<HTMLElement>('.back-button');
    this.brandSlot = this.query<HTMLSlotElement>('slot[name="brand"]');
    this.links = this.query<HTMLElement>('.links');
    this.pageTitleEl = this.query<HTMLElement>('.page-title');
    this.center = this.query<HTMLElement>('.center');
    this.centerSlot = this.query<HTMLSlotElement>('.center > slot');
    this.actions = this.query<HTMLElement>('.actions');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');
    this.mobileTrigger = this.query<HTMLElement>('.mobile-trigger');

    this.backButtonEl.addEventListener('click', this.onBackClick);
    this.links.addEventListener('click', this.onLinksClick as EventListener);
    this.centerSlot.addEventListener('slotchange', this.refreshCenter);
    this.actionsSlot.addEventListener('slotchange', this.refreshActions);
    this.mobileTrigger.addEventListener('click', this.onMobileTriggerClick);

    window.addEventListener('scroll', this.onScroll, { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.syncLayout());
      this.resizeObserver.observe(this);
    }
  }

  disconnectedCallback(): void {
    window.removeEventListener('scroll', this.onScroll);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  protected sync(): void {
    if (!this.bar) return;

    const brandLabel = this.getAttribute('brand-label');
    if (brandLabel && this.brandSlot.assignedNodes().length === 0) {
      this.brandSlot.textContent = brandLabel;
    }

    const raw = this.getAttribute('items');
    if (raw !== this.lastItemsRaw) {
      this.lastItemsRaw = raw;
      this.items = parseItems(raw);
      this.renderLinks();
      this.renderDrawer();
    }

    const showBack = this.backButton;
    this.backButtonEl.hidden = !showBack;
    this.backButtonEl.setAttribute('label', this.backLabel);

    const pt = this.pageTitle.trim();
    this.pageTitleEl.textContent = pt;
    this.pageTitleEl.hidden = pt.length === 0;

    if (!this.didInit) {
      this.didInit = true;
      this.evaluateScroll();
    }

    this.refreshCenter();
    this.refreshActions();
    this.syncLayout();
  }

  private breakpoint(): number {
    const raw = Number.parseInt(this.getAttribute('mobile-breakpoint') ?? '', 10);
    return Number.isFinite(raw) && raw > 0 ? raw : NAVBAR_MOTION.defaultBreakpoint;
  }

  private syncLayout(): void {
    const hasPageTitle = this.pageTitle.trim().length > 0;
    const width = this.clientWidth;
    if (width === 0) {
      if (hasPageTitle && this.items.length === 0) {
        this.links.hidden = true;
      }
      return;
    }
    // Below the breakpoint, inline links collapse into the drawer trigger.
    const nextNarrow = width < this.breakpoint();
    this.links.hidden = (nextNarrow && this.items.length > 0) || (hasPageTitle && this.items.length === 0);
    this.toggleAttribute('data-narrow', nextNarrow);
  }

  private refreshCenter = (): void => {
    const has = this.centerSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.center.toggleAttribute('data-empty', !has);
  };

  private refreshActions = (): void => {
    const has = this.actionsSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.actions.toggleAttribute('data-empty', !has);
  };

  /* ---------------------------------------------------------------- *
   * Inline links
   * ---------------------------------------------------------------- */

  private buildLink(item: NavItem, className: string): HTMLElement {
    const node = document.createElement(item.href ? 'a' : 'button');
    node.className = className;
    node.dataset.id = item.id;
    if (item.href) {
      (node as HTMLAnchorElement).href = item.href;
    } else {
      (node as HTMLButtonElement).type = 'button';
    }
    if (item.active) {
      node.setAttribute('data-active', '');
      node.setAttribute('aria-current', 'page');
    }

    if (item.icon) {
      const icon = document.createElement('fx-icon');
      icon.className = 'link-icon';
      icon.setAttribute('name', item.icon);
      icon.setAttribute('size', 'sm');
      icon.setAttribute('aria-hidden', 'true');
      node.append(icon);
    }

    const label = document.createElement('span');
    label.textContent = item.label;
    node.append(label);

    if (className === 'drawer-link' && item.badge) {
      const badge = document.createElement('span');
      badge.className = 'drawer-badge';
      badge.textContent = item.badge;
      node.append(badge);
    }

    return node;
  }

  private renderLinks(): void {
    this.links.replaceChildren();
    for (const item of this.items) {
      this.links.append(this.buildLink(item, 'link'));
    }
  }

  /* ---------------------------------------------------------------- *
   * Mobile drawer
   * ---------------------------------------------------------------- */

  private ensureDrawer(): FxDrawer {
    if (this.drawer) return this.drawer;

    const drawer = document.createElement('fx-drawer') as FxDrawer;
    drawer.setAttribute('side', 'right');
    drawer.setAttribute('size', 'sm');
    drawer.setAttribute('heading', this.getAttribute('brand-label') ?? 'Menu');

    this.drawerList = document.createElement('ul');
    this.drawerList.className = 'drawer-nav';
    drawer.append(this.drawerList);

    // Footer slot re-projects the navbar's <slot name="mobile-footer">.
    const footer = document.createElement('div');
    footer.className = 'drawer-footer';
    footer.setAttribute('slot', 'footer');
    const footerSlot = document.createElement('slot');
    footerSlot.name = 'mobile-footer';
    footer.append(footerSlot);
    drawer.append(footer);

    this.drawer = drawer;
    this.root.append(drawer);
    return drawer;
  }

  private renderDrawer(): void {
    const drawer = this.ensureDrawer();
    if (!this.drawerList) return;
    this.drawerList.replaceChildren();

    for (const item of this.items) {
      const li = document.createElement('li');
      const node = this.buildLink(item, 'drawer-link');
      node.addEventListener('click', () => this.select(item, true));
      li.append(node);
      this.drawerList.append(li);
    }

    if (drawer.hasAttribute('open') && this.drawerList.children.length === 0) {
      drawer.hide('empty');
    }
  }

  private select(item: NavItem, fromDrawer: boolean): void {
    playTick();
    if (fromDrawer) this.drawer?.hide('navigate');
    this.dispatchEvent(
      new CustomEvent('fx-navigate', {
        detail: { id: item.id, item },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /* ---------------------------------------------------------------- *
   * Events
   * ---------------------------------------------------------------- */

  private onBackClick = (): void => {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-back', {
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onLinksClick = (event: MouseEvent): void => {
    const node = event
      .composedPath()
      .find(
        (target): target is HTMLElement =>
          target instanceof HTMLElement && target.classList.contains('link'),
      );
    if (!node) return;
    const item = this.items.find((entry) => entry.id === node.dataset.id);
    if (!item) return;
    if (item.href) event.preventDefault();
    this.select(item, false);
  };

  private onMobileTriggerClick = (): void => {
    const drawer = this.ensureDrawer();
    this.renderDrawer();
    drawer.show();
  };

  private onScroll = (): void => {
    this.evaluateScroll();
  };

  private evaluateScroll(): void {
    // An explicit `scrolled` attribute wins over live scroll tracking.
    const scrolled = this.hasAttribute('scrolled')
      ? true
      : typeof window !== 'undefined' && window.scrollY > NAVBAR_MOTION.scrollThreshold;
    this.toggleAttribute('data-scrolled', scrolled);
  }
}

if (!customElements.get('fx-navbar')) {
  customElements.define('fx-navbar', FxNavbar);
}
