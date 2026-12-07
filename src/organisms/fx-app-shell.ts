import { FxElement } from '../atoms/base';
import { prefersReducedMotion } from '../tokens/motion';
import { APP_SHELL_MOTION } from '../tokens/motion-7a';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';

export type AppShellMode = 'desktop' | 'mobile';
export type ShowBottomNav = 'mobile' | 'always' | 'never';

const deepActiveElement = (): HTMLElement | null => {
  if (typeof document === 'undefined') return null;
  let active: Element | null = document.activeElement;
  while (active && active.shadowRoot && active.shadowRoot.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active instanceof HTMLElement ? active : null;
};

const styles = `
  :host {
    --fx-shell-sidebar-width: 260px;
    --fx-shell-sidebar-collapsed-width: 68px;
    --fx-shell-inspector-width: 320px;
    --_sidebar-w: var(--fx-shell-sidebar-width);
    --_inspector-w: 0px;
    --_fab-bottom-offset: 0px;

    position: relative;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    grid-template-columns: var(--_sidebar-w) minmax(0, 1fr) var(--_inspector-w);
    width: 100%;
    max-width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    background: var(--fx-surface);
    color: var(--fx-ink);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    transition: grid-template-columns ${APP_SHELL_MOTION.sidebarDuration}s ${APP_SHELL_MOTION.sidebarCssEase};
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  :host([data-no-sidebar]) {
    --_sidebar-w: 0px;
  }

  :host([sidebar-collapsed]:not([data-no-sidebar])) {
    --_sidebar-w: var(--fx-shell-sidebar-collapsed-width);
  }

  :host([inspector-open]:not([data-no-inspector])) {
    --_inspector-w: var(--fx-shell-inspector-width);
  }

  .header {
    grid-column: 1 / -1;
    grid-row: 1;
    position: sticky;
    top: 0;
    z-index: 30;
    min-width: 0;
  }

  .header[data-empty] {
    display: none;
  }

  .sidebar-region {
    grid-column: 1;
    grid-row: 2;
    position: relative;
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    background: var(--fx-surface-elevated);
    border-right: 1px solid var(--fx-border);
  }

  .sidebar-region[data-empty] {
    display: none;
  }

  .sidebar-header {
    display: none;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px 4px;
    border-bottom: 1px solid var(--fx-border);
  }

  .sidebar-title {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink);
  }

  .sidebar-close::part(button) {
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
  }

  .main {
    grid-column: 2;
    grid-row: 2;
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  }

  .inspector {
    grid-column: 3;
    grid-row: 2;
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    background: var(--fx-surface-elevated);
    border-left: 1px solid var(--fx-border);
  }

  :host(:not([inspector-open])) .inspector,
  .inspector[data-empty] {
    display: none;
  }

  .bottom-nav {
    grid-column: 1 / -1;
    grid-row: 3;
    position: relative;
    z-index: 32;
    min-width: 0;
  }

  .bottom-nav[data-empty] {
    display: none;
  }

  :host([data-mode="desktop"][show-bottom-nav="mobile"]) .bottom-nav,
  :host([data-mode="desktop"]:not([show-bottom-nav])) .bottom-nav,
  :host([show-bottom-nav="never"]) .bottom-nav {
    display: none;
  }

  .fab-layer {
    position: absolute;
    right: 16px;
    bottom: calc(16px + var(--_fab-bottom-offset));
    z-index: 35;
    pointer-events: none;
  }

  :host(:not([safe-area="false"])) .fab-layer {
    bottom: calc(16px + var(--_fab-bottom-offset) + env(safe-area-inset-bottom, 0px));
  }

  .fab-layer[data-empty] {
    display: none;
  }

  .fab-layer ::slotted(*) {
    pointer-events: auto;
  }

  .scrim {
    position: absolute;
    inset: 0;
    z-index: 45;
    background: rgba(0, 0, 0, ${APP_SHELL_MOTION.scrimOpacity});
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
  }

  /* Mobile adaptive layout (< breakpoint) */
  :host([data-mode="mobile"]) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
  }

  :host([data-mode="mobile"]) .main {
    grid-column: 1;
    grid-row: 2;
    padding-bottom: 20px;
  }

  :host([data-mode="mobile"]:not([safe-area="false"])) .main {
    padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  }

  :host([data-mode="mobile"]) .inspector {
    grid-column: 1;
    grid-row: 2;
    z-index: 25;
  }

  :host([data-mode="mobile"]) .sidebar-region {
    position: absolute;
    inset: 0 auto 0 0;
    width: min(var(--fx-shell-sidebar-width, 260px), 84vw);
    max-width: 100%;
    z-index: 50;
    box-shadow: var(--fx-shadow-md);
    will-change: transform;
  }

  :host([data-mode="mobile"]) .sidebar-header {
    display: flex;
  }

  :host([data-mode="mobile"]:not([safe-area="false"])) .sidebar-region {
    padding-top: env(safe-area-inset-top, 0px);
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
`;

const content = `
  <header class="header" part="header" data-empty><slot name="header"></slot></header>
  <div class="scrim" part="scrim" hidden></div>
  <aside class="sidebar-region" part="sidebar" data-empty>
    <div class="sidebar-header">
      <span class="sidebar-title">Menu</span>
      <fx-icon-button class="sidebar-close" part="sidebar-close" label="Close navigation" variant="ghost">
        <fx-icon name="close" size="md" aria-hidden="true"></fx-icon>
      </fx-icon-button>
    </div>
    <slot name="sidebar"></slot>
  </aside>
  <main class="main" part="main"><slot></slot></main>
  <aside class="inspector" part="inspector" data-empty><slot name="inspector"></slot></aside>
  <div class="bottom-nav" part="bottom-nav" data-empty><slot name="bottom-nav"></slot></div>
  <div class="fab-layer" part="fab" data-empty><slot name="fab"></slot></div>
`;

export class FxAppShell extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'breakpoint',
      'sidebar-width',
      'sidebar-collapsed-width',
      'inspector-width',
      'sidebar-collapsed',
      'inspector-open',
      'mobile-nav-open',
      'show-bottom-nav',
      'safe-area',
    ];
  }

  private headerEl!: HTMLElement;
  private headerSlot!: HTMLSlotElement;
  private scrimEl!: HTMLDivElement;
  private sidebarEl!: HTMLElement;
  private sidebarSlot!: HTMLSlotElement;
  private sidebarCloseBtn!: HTMLElement;
  private inspectorEl!: HTMLElement;
  private inspectorSlot!: HTMLSlotElement;
  private bottomNavEl!: HTMLElement;
  private bottomNavSlot!: HTMLSlotElement;
  private fabLayerEl!: HTMLElement;
  private fabSlot!: HTMLSlotElement;

  private resizeObserver: ResizeObserver | null = null;
  private bottomNavObserver: ResizeObserver | null = null;
  private drawerSpring: SpringValue | null = null;

  private currentMode: AppShellMode = 'desktop';
  private lastMobileNavOpen = false;
  private previousFocus: HTMLElement | null = null;
  private docKeyBound = false;

  get mode(): AppShellMode {
    return this.currentMode;
  }

  get breakpoint(): number {
    const parsed = Number.parseInt(this.getAttribute('breakpoint') ?? '', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 900;
  }

  set breakpoint(next: number) {
    if (Number.isFinite(next) && next > 0) {
      this.setAttribute('breakpoint', String(Math.round(next)));
    }
  }

  get sidebarCollapsed(): boolean {
    return (
      this.hasAttribute('sidebar-collapsed') &&
      this.getAttribute('sidebar-collapsed') !== 'false'
    );
  }

  set sidebarCollapsed(next: boolean) {
    if (next) this.setAttribute('sidebar-collapsed', '');
    else this.removeAttribute('sidebar-collapsed');
  }

  get inspectorOpen(): boolean {
    return (
      this.hasAttribute('inspector-open') && this.getAttribute('inspector-open') !== 'false'
    );
  }

  set inspectorOpen(next: boolean) {
    if (next) this.setAttribute('inspector-open', '');
    else this.removeAttribute('inspector-open');
  }

  get mobileNavOpen(): boolean {
    return (
      this.hasAttribute('mobile-nav-open') && this.getAttribute('mobile-nav-open') !== 'false'
    );
  }

  set mobileNavOpen(next: boolean) {
    if (next) this.setAttribute('mobile-nav-open', '');
    else this.removeAttribute('mobile-nav-open');
  }

  get showBottomNav(): ShowBottomNav {
    const raw = this.getAttribute('show-bottom-nav');
    if (raw === 'always' || raw === 'never') return raw;
    return 'mobile';
  }

  set showBottomNav(next: ShowBottomNav) {
    this.setAttribute('show-bottom-nav', next);
  }

  get safeArea(): boolean {
    return this.getAttribute('safe-area') !== 'false';
  }

  set safeArea(next: boolean) {
    if (next) this.removeAttribute('safe-area');
    else this.setAttribute('safe-area', 'false');
  }

  toggleSidebar(): void {
    const next = !this.sidebarCollapsed;
    this.sidebarCollapsed = next;
    this.dispatchEvent(
      new CustomEvent('fx-sidebar-toggle', {
        detail: { collapsed: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  openMobileNav(): void {
    if (this.mobileNavOpen) return;
    this.mobileNavOpen = true;
    this.dispatchEvent(
      new CustomEvent('fx-mobile-nav-change', {
        detail: { open: true },
        bubbles: true,
        composed: true,
      }),
    );
  }

  closeMobileNav(): void {
    if (!this.mobileNavOpen) return;
    this.mobileNavOpen = false;
    this.dispatchEvent(
      new CustomEvent('fx-mobile-nav-change', {
        detail: { open: false },
        bubbles: true,
        composed: true,
      }),
    );
  }

  toggleInspector(): void {
    const next = !this.inspectorOpen;
    this.inspectorOpen = next;
    this.dispatchEvent(
      new CustomEvent('fx-inspector-toggle', {
        detail: { open: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.headerEl = this.query<HTMLElement>('.header');
    this.headerSlot = this.query<HTMLSlotElement>('slot[name="header"]');
    this.scrimEl = this.query<HTMLDivElement>('.scrim');
    this.sidebarEl = this.query<HTMLElement>('.sidebar-region');
    this.sidebarSlot = this.query<HTMLSlotElement>('slot[name="sidebar"]');
    this.sidebarCloseBtn = this.query<HTMLElement>('.sidebar-close');
    this.inspectorEl = this.query<HTMLElement>('.inspector');
    this.inspectorSlot = this.query<HTMLSlotElement>('slot[name="inspector"]');
    this.bottomNavEl = this.query<HTMLElement>('.bottom-nav');
    this.bottomNavSlot = this.query<HTMLSlotElement>('slot[name="bottom-nav"]');
    this.fabLayerEl = this.query<HTMLElement>('.fab-layer');
    this.fabSlot = this.query<HTMLSlotElement>('slot[name="fab"]');

    this.drawerSpring = new SpringValue(-100, {
      ...APP_SHELL_MOTION.mobileDrawerPhysics,
      restDelta: 0.2,
      restVelocity: 0.2,
      onUpdate: (pct) => {
        if (this.currentMode === 'mobile') {
          this.sidebarEl.style.transform = `translateX(${pct.toFixed(2)}%)`;
        }
      },
      onRest: (pct) => {
        if (this.currentMode === 'mobile' && pct <= -99 && !this.mobileNavOpen) {
          this.sidebarEl.hidden = true;
          this.scrimEl.hidden = true;
        }
      },
    });

    this.headerSlot.addEventListener('slotchange', this.refreshSlots);
    this.sidebarSlot.addEventListener('slotchange', this.refreshSlots);
    this.inspectorSlot.addEventListener('slotchange', this.refreshSlots);
    this.bottomNavSlot.addEventListener('slotchange', this.refreshSlots);
    this.fabSlot.addEventListener('slotchange', this.refreshSlots);

    this.scrimEl.addEventListener('click', () => this.closeMobileNav());
    this.sidebarCloseBtn.addEventListener('click', () => this.closeMobileNav());

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.evaluateMode());
      this.resizeObserver.observe(this);

      this.bottomNavObserver = new ResizeObserver(() => this.updateFabOffset());
      this.bottomNavObserver.observe(this.bottomNavEl);
    }
  }

  disconnectedCallback(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.bottomNavObserver?.disconnect();
    this.bottomNavObserver = null;
    this.drawerSpring?.destroy();
    this.drawerSpring = null;
    this.teardownDocKey();
  }

  protected sync(): void {
    if (!this.sidebarEl) return;

    const sw = this.getAttribute('sidebar-width')?.trim();
    if (sw) this.style.setProperty('--fx-shell-sidebar-width', sw);
    else this.style.removeProperty('--fx-shell-sidebar-width');

    const scw = this.getAttribute('sidebar-collapsed-width')?.trim();
    if (scw) this.style.setProperty('--fx-shell-sidebar-collapsed-width', scw);
    else this.style.removeProperty('--fx-shell-sidebar-collapsed-width');

    const iw = this.getAttribute('inspector-width')?.trim();
    if (iw) this.style.setProperty('--fx-shell-inspector-width', iw);
    else this.style.removeProperty('--fx-shell-inspector-width');

    this.refreshSlots();
    this.evaluateMode();
    this.syncMobileDrawer();
    this.updateFabOffset();
  }

  private hasAssigned(slot: HTMLSlotElement): boolean {
    return slot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
  }

  private refreshSlots = (): void => {
    const hasHeader = this.hasAssigned(this.headerSlot);
    const hasSidebar = this.hasAssigned(this.sidebarSlot);
    const hasInspector = this.hasAssigned(this.inspectorSlot);
    const hasBottomNav = this.hasAssigned(this.bottomNavSlot);
    const hasFab = this.hasAssigned(this.fabSlot);

    this.headerEl.toggleAttribute('data-empty', !hasHeader);
    this.sidebarEl.toggleAttribute('data-empty', !hasSidebar);
    this.toggleAttribute('data-no-sidebar', !hasSidebar);
    this.inspectorEl.toggleAttribute('data-empty', !hasInspector);
    this.toggleAttribute('data-no-inspector', !hasInspector);
    this.bottomNavEl.toggleAttribute('data-empty', !hasBottomNav);
    this.fabLayerEl.toggleAttribute('data-empty', !hasFab);

    this.updateFabOffset();
  };

  private updateFabOffset(): void {
    if (!this.bottomNavEl) return;
    const style = getComputedStyle(this.bottomNavEl);
    const visible = style.display !== 'none' && !this.bottomNavEl.hasAttribute('data-empty');
    const h = visible ? Math.round(this.bottomNavEl.getBoundingClientRect().height) : 0;
    this.style.setProperty('--_fab-bottom-offset', `${h}px`);
  }

  private evaluateMode(): void {
    const measured = this.clientWidth || Math.round(this.getBoundingClientRect().width);
    const nextMode: AppShellMode =
      measured > 0 && measured < this.breakpoint ? 'mobile' : 'desktop';

    const changed = nextMode !== this.currentMode || !this.hasAttribute('data-mode');
    this.currentMode = nextMode;
    this.setAttribute('data-mode', nextMode);

    if (nextMode === 'desktop') {
      this.sidebarEl.hidden = false;
      this.sidebarEl.style.transform = '';
      this.sidebarEl.removeAttribute('role');
      this.sidebarEl.removeAttribute('aria-modal');
      this.sidebarEl.removeAttribute('aria-label');
      this.scrimEl.hidden = true;
      this.teardownDocKey();
      if (this.mobileNavOpen) {
        this.removeAttribute('mobile-nav-open');
        this.lastMobileNavOpen = false;
      }
    } else {
      this.syncMobileDrawer();
    }

    this.updateFabOffset();

    if (changed) {
      this.dispatchEvent(
        new CustomEvent('fx-layout-change', {
          detail: { mode: nextMode, width: measured },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private syncMobileDrawer(): void {
    if (this.currentMode !== 'mobile') return;

    const open = this.mobileNavOpen;
    this.sidebarEl.setAttribute('role', 'dialog');
    this.sidebarEl.setAttribute('aria-modal', 'true');
    this.sidebarEl.setAttribute('aria-label', 'Navigation menu');

    if (open === this.lastMobileNavOpen) {
      if (!open) {
        this.sidebarEl.hidden = true;
        this.scrimEl.hidden = true;
        this.drawerSpring?.snap(-100);
      }
      return;
    }

    this.lastMobileNavOpen = open;

    if (open) {
      this.previousFocus = deepActiveElement();
      this.scrimEl.hidden = false;
      this.sidebarEl.hidden = false;
      this.bindDocKey();

      if (prefersReducedMotion() || !this.drawerSpring) {
        this.drawerSpring?.snap(0);
        this.sidebarEl.style.transform = 'translateX(0%)';
      } else {
        this.drawerSpring.setTarget(0);
      }

      requestAnimationFrame(() => {
        if (this.mobileNavOpen) this.sidebarCloseBtn.focus();
      });
    } else {
      this.teardownDocKey();
      if (prefersReducedMotion() || !this.drawerSpring) {
        this.drawerSpring?.snap(-100);
        this.sidebarEl.hidden = true;
        this.scrimEl.hidden = true;
      } else {
        this.drawerSpring.setTarget(-100);
      }
      const prev = this.previousFocus;
      this.previousFocus = null;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    }
  }

  private bindDocKey(): void {
    if (this.docKeyBound || typeof document === 'undefined') return;
    document.addEventListener('keydown', this.onDocKeyDown, true);
    this.docKeyBound = true;
  }

  private teardownDocKey(): void {
    if (!this.docKeyBound || typeof document === 'undefined') return;
    document.removeEventListener('keydown', this.onDocKeyDown, true);
    this.docKeyBound = false;
  }

  private onDocKeyDown = (event: KeyboardEvent): void => {
    if (this.currentMode === 'mobile' && this.mobileNavOpen && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeMobileNav();
    }
  };
}

if (!customElements.get('fx-app-shell')) {
  customElements.define('fx-app-shell', FxAppShell);
}
