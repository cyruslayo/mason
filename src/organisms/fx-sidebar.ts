import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { sidebarChevronVars, SIDEBAR_MOTION } from '../tokens/motion';
import '../atoms/fx-icon';
import '../atoms/fx-tooltip';

interface SidebarChild {
  id: string;
  label: string;
  href?: string;
  badge?: string;
}

interface SidebarItem {
  id: string;
  label: string;
  icon?: string;
  href?: string;
  badge?: string;
  children?: SidebarChild[];
}

const parseItems = (raw: string | null): SidebarItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): SidebarItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<SidebarItem>;
      if (typeof candidate.id !== 'string' || typeof candidate.label !== 'string') {
        return [];
      }
      const children = Array.isArray(candidate.children)
        ? candidate.children.flatMap((child): SidebarChild[] => {
            if (child === null || typeof child !== 'object') return [];
            const c = child as Partial<SidebarChild>;
            if (typeof c.id !== 'string' || typeof c.label !== 'string') return [];
            return [
              {
                id: c.id,
                label: c.label,
                href: typeof c.href === 'string' ? c.href : undefined,
                badge: typeof c.badge === 'string' ? c.badge : undefined,
              },
            ];
          })
        : undefined;
      return [
        {
          id: candidate.id,
          label: candidate.label,
          icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
          href: typeof candidate.href === 'string' ? candidate.href : undefined,
          badge: typeof candidate.badge === 'string' ? candidate.badge : undefined,
          children: children && children.length > 0 ? children : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_width: 248px;
    --_collapsed-width: 64px;

    position: relative;
    display: block;
    flex: none;
    width: var(--_width);
    height: 100%;
    transition: width ${SIDEBAR_MOTION.duration}s ${SIDEBAR_MOTION.cssEase};
    will-change: width;
  }

  :host([collapsed]) {
    width: var(--_collapsed-width);
  }

  :host([hidden]) {
    display: none;
  }

  [hidden] {
    display: none !important;
  }

  .rail {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    min-height: 100%;
    padding: 12px 10px;
    background: var(--fx-surface-elevated);
    border-right: 1px solid var(--fx-border);
    overflow: hidden;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  .header {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
    min-height: 40px;
    padding: 0 4px 4px;
    overflow: hidden;
  }

  .header[data-empty] {
    display: none;
  }

  /* Collapsed rail is icon-only: slotted switchers/labels don't fit 64px. */
  :host([collapsed]) .header {
    display: none;
  }

  :host([collapsed]) .footer {
    display: flex;
    justify-content: center;
  }

  .nav {
    flex: 1;
    min-height: 0;
    margin-top: 6px;
    margin-inline: -4px;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 4px;
    list-style: none;
  }

  .list[data-empty] {
    display: none;
  }

  /* Optional free-form body content between the header and footer slots.
     Same 4px inset as the list so slotted controls keep an unclipped ring. */
  .body {
    display: block;
    padding: 4px;
  }

  .body[data-empty] {
    display: none;
  }

  .item {
    position: relative;
  }

  /* Tooltip wrapper (collapsed mode) must be a full-width block so the
     row it wraps still fills the rail. */
  .item > fx-tooltip {
    display: block;
    width: 100%;
  }

  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 38px;
    padding: 0 10px;
    border: 0;
    border-radius: var(--fx-radius-md, 10px);
    background: transparent;
    color: var(--fx-ink-muted);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    text-align: left;
    text-decoration: none;
    white-space: nowrap;
    overflow: hidden;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .row:hover {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .row:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .row[data-active] {
    color: var(--fx-ink);
    background: color-mix(in srgb, var(--fx-accent) 14%, transparent);
  }

  .row[data-active]::before {
    content: "";
    position: absolute;
    left: 0;
    top: 50%;
    width: 3px;
    height: 18px;
    transform: translateY(-50%);
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent);
  }

  .row-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 20px;
    height: 20px;
    color: currentColor;
  }

  .row-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .row-badge {
    flex: none;
    min-width: 18px;
    height: 18px;
    padding: 0 6px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-highlight);
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    font-variant-numeric: tabular-nums;
    line-height: 18px;
    text-align: center;
  }

  .chevron {
    flex: none;
    color: var(--fx-ink-muted);
    will-change: transform;
  }

  :host([collapsed]) .row {
    justify-content: center;
    padding-inline: 0;
  }

  :host([collapsed]) .row-label,
  :host([collapsed]) .row-badge,
  :host([collapsed]) .chevron {
    display: none;
  }

  :host([collapsed]) .row[data-active]::before {
    left: -6px;
  }

  .children {
    display: flex;
    flex-direction: column;
    gap: 1px;
    margin: 1px 0;
    padding: 4px;
    list-style: none;
    overflow: hidden;
  }

  .children[hidden] {
    display: none !important;
  }

  .child {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 32px;
    padding: 0 10px 0 40px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    text-decoration: none;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .child:hover {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .child:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .child[data-active] {
    color: var(--fx-ink);
    font-weight: var(--fx-weight-semibold, 600);
  }

  .child-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :host([collapsed]) .children {
    display: none !important;
  }

  .footer {
    flex: none;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--fx-border);
    overflow: hidden;
  }

  .footer[data-empty] {
    display: none;
  }

  .collapse-btn {
    position: absolute;
    top: 12px;
    /* Overlaps the host's right edge; host width animates, so the button rides
       the animated edge without a JS width sync. */
    right: -12px;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink-muted);
    box-shadow: var(--fx-shadow-sm);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: color 140ms ease, border-color 140ms ease;
  }

  .collapse-btn:hover {
    color: var(--fx-ink);
    border-color: var(--fx-accent);
  }

  .collapse-btn:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .collapse-btn[hidden] {
    display: none !important;
  }

  .collapse-icon {
    will-change: transform;
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      transition: none;
    }
  }
`;

const content = `
  <aside class="rail" part="rail">
    <div class="header" part="header" data-empty><slot name="header"></slot></div>
    <nav class="nav" part="nav" aria-label="Sidebar">
      <ul class="list" part="list" data-empty></ul>
      <div class="body" part="body" data-empty><slot></slot></div>
    </nav>
    <div class="footer" part="footer" data-empty><slot name="footer"></slot></div>
  </aside>
  <button class="collapse-btn" part="collapse-button" type="button"
    aria-label="Toggle sidebar" aria-expanded="true">
    <fx-icon class="collapse-icon" name="chevron-left" size="xs"></fx-icon>
  </button>
`;

interface ItemNodes {
  item: SidebarItem;
  row: HTMLElement;
  childrenWrap: HTMLUListElement | null;
  chevron: HTMLElement | null;
}

/**
 * Collapsible workspace rail.
 *
 * Slots: `header` (switcher/brand), the unnamed default slot (free-form body
 * content inside the scrollable nav region), and `footer` (account controls).
 * The default slot and the `items` list can be used together or independently.
 */
export class FxSidebar extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['collapsed', 'collapsible', 'width', 'collapsed-width', 'active', 'items'];
  }

  private rail!: HTMLElement;
  private list!: HTMLUListElement;
  private body!: HTMLElement;
  private bodySlot!: HTMLSlotElement;
  private header!: HTMLElement;
  private headerSlot!: HTMLSlotElement;
  private footer!: HTMLElement;
  private footerSlot!: HTMLSlotElement;
  private collapseBtn!: HTMLButtonElement;
  private collapseIcon!: HTMLElement;

  private items: SidebarItem[] = [];
  private lastItemsRaw: string | null = null;
  private nodeMap = new Map<string, ItemNodes>();
  private openGroups = new Set<string>();
  private didInit = false;
  private wasCollapsed = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.rail = this.query<HTMLElement>('.rail');
    this.list = this.query<HTMLUListElement>('.list');
    this.body = this.query<HTMLElement>('.body');
    this.bodySlot = this.query<HTMLSlotElement>('slot:not([name])');
    this.header = this.query<HTMLElement>('.header');
    this.headerSlot = this.query<HTMLSlotElement>('slot[name="header"]');
    this.footer = this.query<HTMLElement>('.footer');
    this.footerSlot = this.query<HTMLSlotElement>('slot[name="footer"]');
    this.collapseBtn = this.query<HTMLButtonElement>('.collapse-btn');
    this.collapseIcon = this.query<HTMLElement>('.collapse-icon');

    this.list.addEventListener('click', this.onListClick as EventListener);
    this.collapseBtn.addEventListener('click', this.onCollapseClick);
    this.headerSlot.addEventListener('slotchange', this.refreshHeader);
    this.bodySlot.addEventListener('slotchange', this.refreshBody);
    this.footerSlot.addEventListener('slotchange', this.refreshFooter);
  }

  public toggleCollapse(): void {
    const next = !this.flag('collapsed');
    if (next) this.setAttribute('collapsed', '');
    else this.removeAttribute('collapsed');
  }

  private collapsible(): boolean {
    return this.getAttribute('collapsible') !== 'false';
  }

  protected sync(): void {
    if (!this.rail) return;

    const width = this.getAttribute('width') ?? '248px';
    const collapsedWidth = this.getAttribute('collapsed-width') ?? '64px';
    this.style.setProperty('--_width', width);
    this.style.setProperty('--_collapsed-width', collapsedWidth);

    const collapsed = this.flag('collapsed');
    this.collapseBtn.hidden = !this.collapsible();
    this.collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    this.collapseIcon.setAttribute(
      'name',
      collapsed ? 'chevron-right' : 'chevron-left',
    );

    const raw = this.getAttribute('items');
    const itemsChanged = raw !== this.lastItemsRaw;
    if (itemsChanged) {
      this.lastItemsRaw = raw;
      this.items = parseItems(raw);
      this.openGroups.clear();
    }

    // (Re)build when the items change or when the collapsed mode flips, since
    // collapsed mode changes whether each icon row is wrapped in a tooltip.
    if (itemsChanged || (this.didInit && collapsed !== this.wasCollapsed) || !this.didInit) {
      this.render();
    }

    this.applyActive();
    this.refreshHeader();
    this.refreshBody();
    this.refreshFooter();

    if (!this.didInit) {
      this.didInit = true;
      this.wasCollapsed = collapsed;
      return;
    }

    if (collapsed !== this.wasCollapsed) {
      this.wasCollapsed = collapsed;
      this.dispatchEvent(
        new CustomEvent('fx-collapse', {
          detail: { collapsed },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private refreshHeader = (): void => {
    const has = this.headerSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.header.toggleAttribute('data-empty', !has);
  };

  private refreshBody = (): void => {
    const has = this.bodySlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.body.toggleAttribute('data-empty', !has);
    this.list.toggleAttribute('data-empty', this.items.length === 0);
  };

  private refreshFooter = (): void => {
    const has = this.footerSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.footer.toggleAttribute('data-empty', !has);
  };

  /* ---------------------------------------------------------------- *
   * Rendering
   * ---------------------------------------------------------------- */

  private render(): void {
    this.list.replaceChildren();
    this.nodeMap.clear();
    const collapsed = this.flag('collapsed');

    for (const item of this.items) {
      const li = document.createElement('li');
      li.className = 'item';
      li.dataset.id = item.id;

      const row = this.buildRow(item);

      // In collapsed mode each top-level icon row is wrapped in a tooltip so
      // the rail stays self-documenting. Expanded mode renders the row bare.
      if (collapsed && item.icon) {
        const tooltip = document.createElement('fx-tooltip');
        tooltip.setAttribute('placement', 'right');
        tooltip.setAttribute('text', item.label);
        tooltip.setAttribute('delay', String(SIDEBAR_MOTION.tooltipDelay));
        tooltip.append(row);
        li.append(tooltip);
      } else {
        li.append(row);
      }

      let childrenWrap: HTMLUListElement | null = null;
      let chevron: HTMLElement | null = null;

      if (item.children && item.children.length > 0) {
        chevron = document.createElement('fx-icon');
        chevron.className = 'chevron';
        chevron.setAttribute('name', 'chevron-right');
        chevron.setAttribute('size', 'xs');
        chevron.setAttribute('aria-hidden', 'true');
        row.append(chevron);

        childrenWrap = document.createElement('ul');
        childrenWrap.className = 'children';
        childrenWrap.setAttribute('role', 'group');

        for (const child of item.children) {
          const childLi = document.createElement('li');
          const childRow = document.createElement(child.href ? 'a' : 'button');
          childRow.className = 'child';
          childRow.dataset.id = child.id;
          childRow.dataset.parent = item.id;
          if (child.href) (childRow as HTMLAnchorElement).href = child.href;
          else (childRow as HTMLButtonElement).type = 'button';
          const span = document.createElement('span');
          span.className = 'child-label';
          span.textContent = child.label;
          childRow.append(span);
          childLi.append(childRow);
          childrenWrap.append(childLi);
        }

        const open = this.openGroups.has(item.id);
        childrenWrap.hidden = !open;
        li.append(childrenWrap);
        this.setChevronOpen(chevron, open, false);
      }

      this.list.append(li);
      this.nodeMap.set(item.id, { item, row, childrenWrap, chevron });
    }
  }

  private buildRow(item: SidebarItem): HTMLElement {
    const hasChildren = !!item.children && item.children.length > 0;
    const node = document.createElement(
      hasChildren ? 'button' : item.href ? 'a' : 'button',
    ) as HTMLElement;
    node.className = 'row';
    node.dataset.id = item.id;

    if (hasChildren) {
      (node as HTMLButtonElement).type = 'button';
      node.setAttribute('aria-expanded', 'false');
    } else if (item.href) {
      (node as HTMLAnchorElement).href = item.href;
    } else {
      (node as HTMLButtonElement).type = 'button';
    }

    if (item.icon) {
      const icon = document.createElement('fx-icon');
      icon.className = 'row-icon';
      icon.setAttribute('name', item.icon);
      icon.setAttribute('size', 'sm');
      icon.setAttribute('aria-hidden', 'true');
      node.append(icon);
    }

    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = item.label;
    node.append(label);

    if (item.badge) {
      const badge = document.createElement('span');
      badge.className = 'row-badge';
      badge.textContent = item.badge;
      node.append(badge);
    }

    return node;
  }

  /* ---------------------------------------------------------------- *
   * Active state — repainted in place so focus never detaches
   * ---------------------------------------------------------------- */

  private applyActive(): void {
    const active = this.getAttribute('active');
    for (const nodes of this.nodeMap.values()) {
      nodes.row.removeAttribute('data-active');
      nodes.row.removeAttribute('aria-current');
      nodes.childrenWrap
        ?.querySelectorAll<HTMLElement>('.child')
        .forEach((child) => {
          child.removeAttribute('data-active');
          child.removeAttribute('aria-current');
        });
    }

    if (!active) return;

    const direct = this.nodeMap.get(active);
    if (direct) {
      direct.row.setAttribute('data-active', '');
      direct.row.setAttribute('aria-current', 'page');
      return;
    }

    for (const [parentId, nodes] of this.nodeMap) {
      if (!nodes.childrenWrap) continue;
      const child = nodes.childrenWrap.querySelector<HTMLElement>(
        `.child[data-id="${CSS.escape(active)}"]`,
      );
      if (child) {
        child.setAttribute('data-active', '');
        child.setAttribute('aria-current', 'page');
        nodes.row.setAttribute('data-active', '');
        this.setGroupOpen(parentId, true, false);
        break;
      }
    }
  }

  /* ---------------------------------------------------------------- *
   * Nested group expand / collapse
   * ---------------------------------------------------------------- */

  private setGroupOpen(id: string, open: boolean, animate: boolean): void {
    const nodes = this.nodeMap.get(id);
    if (!nodes || !nodes.childrenWrap) return;

    if (open) this.openGroups.add(id);
    else this.openGroups.delete(id);

    nodes.row.setAttribute('aria-expanded', String(open));
    if (nodes.chevron) this.setChevronOpen(nodes.chevron, open, animate);

    const element = nodes.childrenWrap;
    gsap.killTweensOf(element);

    if (!animate || prefersReducedMotion()) {
      element.hidden = !open;
      gsap.set(element, { clearProps: 'height,opacity' });
      return;
    }

    if (open) {
      element.hidden = false;
      const full = element.scrollHeight;
      gsap.fromTo(
        element,
        { height: 0, opacity: 0 },
        {
          height: full,
          opacity: 1,
          duration: sidebarChevronVars().duration,
          ease: 'power2.out',
          onComplete: () => gsap.set(element, { clearProps: 'height' }),
        },
      );
    } else {
      gsap.to(element, {
        height: 0,
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: () => {
          if (!this.openGroups.has(id)) element.hidden = true;
          gsap.set(element, { clearProps: 'height,opacity' });
        },
      });
    }
  }

  private setChevronOpen(chevron: HTMLElement, open: boolean, animate: boolean): void {
    const target = open ? 90 : 0;
    const vars = sidebarChevronVars();
    if (!animate || prefersReducedMotion()) {
      gsap.set(chevron, { rotate: target });
      return;
    }
    gsap.to(chevron, {
      rotate: target,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  /* ---------------------------------------------------------------- *
   * Events
   * ---------------------------------------------------------------- */

  private onListClick = (event: MouseEvent): void => {
    const path = event.composedPath();

    const child = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        node.classList.contains('child') &&
        node.dataset.parent !== undefined,
    );
    if (child) {
      const parentId = child.dataset.parent as string;
      const parent = this.nodeMap.get(parentId);
      const entry = parent?.item.children?.find((c) => c.id === child.dataset.id);
      if (!entry) return;
      if (entry.href) event.preventDefault();
      this.activate(entry.id);
      this.select(entry, parentId);
      return;
    }

    const row = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        node.classList.contains('row') &&
        node.dataset.id !== undefined,
    );
    if (!row) return;

    const nodes = this.nodeMap.get(row.dataset.id as string);
    if (!nodes) return;

    if (nodes.childrenWrap) {
      this.setGroupOpen(nodes.item.id, !this.openGroups.has(nodes.item.id), true);
      playTick();
      return;
    }

    if (nodes.item.href) event.preventDefault();
    this.activate(nodes.item.id);
    this.select(nodes.item, undefined);
  };

  private onCollapseClick = (): void => {
    this.toggleCollapse();
    playTick();
  };

  private activate(id: string): void {
    if (this.getAttribute('active') !== id) this.setAttribute('active', id);
    else this.applyActive();
  }

  private select(
    entry: SidebarItem | SidebarChild,
    parentId: string | undefined,
  ): void {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-navigate', {
        detail: { id: entry.id, item: entry, parent: parentId },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get('fx-sidebar')) {
  customElements.define('fx-sidebar', FxSidebar);
}
