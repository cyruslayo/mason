import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { TREE_VIEW_MOTION, treeBranchVars, treeChevronVars } from '../tokens/motion-8b';
import '../atoms/fx-badge';
import '../atoms/fx-icon';
import '../atoms/fx-spinner';

export type TreeSelectionMode = 'single' | 'multiple' | 'none';

export interface TreeNode {
  id: string;
  label: string;
  icon?: string;
  badge?: string;
  disabled?: boolean;
  hasChildren?: boolean;
  children?: TreeNode[];
}

interface FlatEntry {
  id: string;
  node: TreeNode;
  parentId: string | null;
  depth: number;
  siblingIds: string[];
}

interface NodeDom {
  id: string;
  el: HTMLDivElement;
  row: HTMLDivElement;
  guidesEl: HTMLSpanElement;
  toggleEl: HTMLSpanElement;
  chevronSvg: SVGSVGElement;
  spinnerEl: HTMLElement;
  iconEl: HTMLElement;
  labelEl: HTMLSpanElement;
  badgeEl: HTMLElement;
  groupEl: HTMLDivElement;
  lastExpanded: boolean | null;
  lastLabel: string;
  lastFilter: string;
}

const SELECTION_MODES: readonly TreeSelectionMode[] = ['single', 'multiple', 'none'];
const SVG_NS = 'http://www.w3.org/2000/svg';

const normalizeNodes = (raw: unknown): TreeNode[] => {
  if (!Array.isArray(raw)) return [];
  const out: TreeNode[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<TreeNode>;
    if (typeof item.id !== 'string' || typeof item.label !== 'string') continue;
    out.push({
      id: item.id,
      label: item.label,
      icon: typeof item.icon === 'string' && item.icon.length > 0 ? item.icon : undefined,
      badge: typeof item.badge === 'string' && item.badge.length > 0 ? item.badge : undefined,
      disabled: item.disabled === true,
      hasChildren: item.hasChildren === true,
      children: Array.isArray(item.children) ? normalizeNodes(item.children) : undefined,
    });
  }
  return out;
};

const parseNodesAttr = (raw: string | null): TreeNode[] => {
  if (!raw) return [];
  try {
    return normalizeNodes(JSON.parse(raw));
  } catch {
    return [];
  }
};

const parseIdList = (raw: string | null): string[] => {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter((v): v is string => typeof v === 'string' && v.length > 0);
      }
    } catch {
      return [];
    }
  }
  return trimmed
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
};

const createChevronSvg = (): SVGSVGElement => {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('chevron');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M6 4l4 4-4 4');
  svg.append(path);
  return svg;
};

const styles = `
  :host {
    --_indent: 18px;

    display: block;
    width: 100%;
    min-width: 0;
    contain: inline-size;
    color: var(--fx-ink);
  }

  :host([hidden]) { display: none !important; }
  [hidden] { display: none !important; }

  .tree {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    min-width: 0;
    outline: none;
  }

  .item {
    display: flex;
    flex-direction: column;
    min-width: 0;
    outline: none;
  }

  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-width: 0;
    min-height: 34px;
    padding-right: 10px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink);
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.35;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 120ms ease, color 120ms ease;
  }

  .row:hover {
    background: var(--fx-surface-hover);
  }

  .item:focus-visible > .row {
    box-shadow: var(--fx-ring);
    background: var(--fx-surface-hover);
  }

  .item[aria-selected="true"] > .row {
    background: var(--fx-accent-subtle);
    color: var(--fx-accent-text);
    font-weight: var(--fx-weight-medium, 500);
  }

  .item[aria-disabled="true"] > .row {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .item[aria-disabled="true"] > .row:hover {
    background: transparent;
  }

  .guides {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    pointer-events: none;
    display: flex;
  }

  .guide {
    width: var(--_indent, 18px);
    height: 100%;
    position: relative;
    flex: none;
  }

  .guide::before {
    content: "";
    position: absolute;
    left: 16px;
    top: 0;
    bottom: 0;
    width: 1px;
    background: var(--fx-border);
  }

  :host([show-guides="false"]) .guides {
    display: none;
  }

  .toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    flex: none;
    border-radius: 4px;
    color: var(--fx-ink-muted);
  }

  .toggle[data-leaf="true"] {
    visibility: hidden;
  }

  .chevron {
    width: 14px;
    height: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
    transform-origin: 50% 50%;
  }

  .node-icon {
    flex: none;
    color: var(--fx-ink-muted);
  }

  .item[aria-selected="true"] > .row .node-icon {
    color: var(--fx-accent-text);
  }

  .label {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .match {
    background: var(--fx-accent-subtle);
    color: var(--fx-accent-text);
    border-radius: 3px;
    padding: 0 2px;
    font-weight: var(--fx-weight-semibold, 600);
  }

  .node-badge {
    flex: none;
  }

  .group {
    display: flex;
    flex-direction: column;
    gap: 2px;
    overflow: hidden;
  }

  .empty {
    padding: 16px 12px;
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-ink-muted);
    text-align: center;
  }

  @media (max-width: 640px), (pointer: coarse) {
    .row {
      min-height: 44px;
    }

    .toggle {
      width: 28px;
      height: 28px;
    }
  }
`;

const content = `
  <div class="tree" part="tree" role="tree" aria-label="Tree view"></div>
  <div class="empty" part="empty" hidden>No matching nodes</div>
`;

export class FxTreeView extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'nodes',
      'selection',
      'selected',
      'expanded',
      'filter',
      'indent',
      'show-guides',
      'label',
    ];
  }

  private treeEl!: HTMLDivElement;
  private emptyEl!: HTMLDivElement;

  private _nodes: TreeNode[] = [];
  private nodesFromProp = false;
  private _selected = new Set<string>();
  private selectedFromProp = false;
  private _expanded = new Set<string>();
  private expandedFromProp = false;
  private loadingIds = new Set<string>();

  private nodeDomMap = new Map<string, NodeDom>();
  private visibleFlat: FlatEntry[] = [];
  private activeId: string | null = null;
  private typeAheadBuffer = '';
  private typeAheadTimer: number | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.treeEl = this.query<HTMLDivElement>('.tree');
    this.emptyEl = this.query<HTMLDivElement>('.empty');

    this.treeEl.addEventListener('click', this.onTreeClick);
    this.treeEl.addEventListener('keydown', this.onTreeKeydown);
    this.treeEl.addEventListener('focusin', this.onTreeFocusIn);

    // Reconcile pre-connect property assignments.
    if (Object.prototype.hasOwnProperty.call(this, 'nodes')) {
      const pre = (this as unknown as { nodes?: unknown }).nodes;
      delete (this as unknown as { nodes?: unknown }).nodes;
      this._nodes = normalizeNodes(pre);
      this.nodesFromProp = true;
    } else if (this.hasAttribute('nodes')) {
      this._nodes = parseNodesAttr(this.getAttribute('nodes'));
    }

    if (Object.prototype.hasOwnProperty.call(this, 'selectedIds')) {
      const pre = (this as unknown as { selectedIds?: unknown }).selectedIds;
      delete (this as unknown as { selectedIds?: unknown }).selectedIds;
      this._selected = new Set(Array.isArray(pre) ? pre.map(String) : []);
      this.selectedFromProp = true;
    } else if (this.hasAttribute('selected')) {
      this._selected = new Set(parseIdList(this.getAttribute('selected')));
    }

    if (Object.prototype.hasOwnProperty.call(this, 'expandedIds')) {
      const pre = (this as unknown as { expandedIds?: unknown }).expandedIds;
      delete (this as unknown as { expandedIds?: unknown }).expandedIds;
      this._expanded = new Set(Array.isArray(pre) ? pre.map(String) : []);
      this.expandedFromProp = true;
    } else if (this.hasAttribute('expanded')) {
      this._expanded = new Set(parseIdList(this.getAttribute('expanded')));
    }
  }

  disconnectedCallback(): void {
    if (this.typeAheadTimer !== null) {
      window.clearTimeout(this.typeAheadTimer);
      this.typeAheadTimer = null;
    }
  }

  override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;
    if (name === 'nodes') {
      this.nodesFromProp = false;
      this._nodes = parseNodesAttr(newValue);
    } else if (name === 'selected') {
      this.selectedFromProp = false;
      this._selected = new Set(parseIdList(newValue));
    } else if (name === 'expanded') {
      this.expandedFromProp = false;
      this._expanded = new Set(parseIdList(newValue));
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  public get nodes(): TreeNode[] {
    return this._nodes;
  }

  public set nodes(val: TreeNode[]) {
    this._nodes = normalizeNodes(val);
    this.nodesFromProp = true;
    if (this.treeEl) this.sync();
  }

  public get selection(): TreeSelectionMode {
    const raw = this.getAttribute('selection');
    return SELECTION_MODES.includes(raw as TreeSelectionMode)
      ? (raw as TreeSelectionMode)
      : 'single';
  }

  public set selection(val: TreeSelectionMode) {
    const safe = SELECTION_MODES.includes(val) ? val : 'single';
    setAttr(this, 'selection', safe);
  }

  public get selectedIds(): string[] {
    return [...this._selected];
  }

  public set selectedIds(val: string[]) {
    this._selected = new Set(Array.isArray(val) ? val.map(String) : []);
    this.selectedFromProp = true;
    if (this.treeEl) this.sync();
  }

  public get expandedIds(): string[] {
    return [...this._expanded];
  }

  public set expandedIds(val: string[]) {
    this._expanded = new Set(Array.isArray(val) ? val.map(String) : []);
    this.expandedFromProp = true;
    if (this.treeEl) this.sync();
  }

  public get filter(): string {
    return this.getAttribute('filter') ?? '';
  }

  public set filter(val: string) {
    if (val) setAttr(this, 'filter', val);
    else this.removeAttribute('filter');
  }

  public get indent(): number {
    const raw = Number(this.getAttribute('indent'));
    return Number.isFinite(raw) && raw >= 8 ? Math.floor(raw) : 18;
  }

  public set indent(val: number) {
    const num = Number(val);
    const safe = Number.isFinite(num) && num >= 8 ? Math.floor(num) : 18;
    setAttr(this, 'indent', String(safe));
  }

  public get showGuides(): boolean {
    return this.getAttribute('show-guides') !== 'false';
  }

  public set showGuides(val: boolean) {
    setAttr(this, 'show-guides', val ? 'true' : 'false');
  }

  public get label(): string {
    return this.getAttribute('label') ?? 'Tree view';
  }

  public set label(val: string) {
    setAttr(this, 'label', val || 'Tree view');
  }

  public expandAll(): void {
    const visit = (nodes: TreeNode[]): void => {
      for (const node of nodes) {
        if (node.children && node.children.length > 0) {
          this._expanded.add(node.id);
          visit(node.children);
        }
      }
    };
    visit(this._nodes);
    this.expandedFromProp = true;
    this.sync();
  }

  public collapseAll(): void {
    this._expanded.clear();
    this.expandedFromProp = true;
    this.sync();
  }

  public toggleNode(id: string): void {
    const node = this.findNode(id, this._nodes);
    if (!node || !this.isExpandable(node)) return;
    this.setNodeExpanded(node, !this._expanded.has(id));
  }

  public selectNode(id: string): void {
    const node = this.findNode(id, this._nodes);
    if (!node || node.disabled) return;
    this.commitSelect(node);
  }

  public setChildren(id: string, children: TreeNode[]): void {
    const node = this.findNode(id, this._nodes);
    if (!node) return;
    node.children = normalizeNodes(children);
    node.hasChildren = node.children.length > 0;
    this.loadingIds.delete(id);
    this._expanded.add(id);
    this.sync();
  }

  protected sync(): void {
    if (!this.treeEl) return;

    if (!this.nodesFromProp && this.hasAttribute('nodes')) {
      this._nodes = parseNodesAttr(this.getAttribute('nodes'));
    }
    if (!this.selectedFromProp && this.hasAttribute('selected')) {
      this._selected = new Set(parseIdList(this.getAttribute('selected')));
    }
    if (!this.expandedFromProp && this.hasAttribute('expanded')) {
      this._expanded = new Set(parseIdList(this.getAttribute('expanded')));
    }

    const selectionMode = this.selection;
    const indentPx = this.indent;
    this.style.setProperty('--_indent', `${indentPx}px`);
    this.treeEl.setAttribute('aria-label', this.label);
    if (selectionMode === 'multiple') {
      this.treeEl.setAttribute('aria-multiselectable', 'true');
    } else {
      this.treeEl.removeAttribute('aria-multiselectable');
    }

    const filterQuery = this.filter.trim().toLowerCase();
    const matchedIds = new Set<string>();
    const autoExpandedIds = new Set<string>();

    if (filterQuery) {
      this.computeFilterMatches(this._nodes, filterQuery, matchedIds, autoExpandedIds);
    }

    this.visibleFlat = [];
    const seenIds = new Set<string>();
    this.reconcileList(
      this.treeEl,
      this._nodes,
      null,
      0,
      indentPx,
      filterQuery,
      matchedIds,
      autoExpandedIds,
      seenIds,
    );

    // Prune stale node DOM references no longer in the tree.
    for (const [id, dom] of this.nodeDomMap) {
      if (!seenIds.has(id)) {
        dom.el.remove();
        this.nodeDomMap.delete(id);
      }
    }

    this.emptyEl.hidden = this.visibleFlat.length > 0;
    this.syncRovingTabindex();
  }

  private computeFilterMatches(
    nodes: TreeNode[],
    query: string,
    matchedIds: Set<string>,
    autoExpandedIds: Set<string>,
  ): boolean {
    let anyMatch = false;
    for (const node of nodes) {
      const selfMatches = node.label.toLowerCase().includes(query);
      const childMatches = node.children
        ? this.computeFilterMatches(node.children, query, matchedIds, autoExpandedIds)
        : false;
      if (selfMatches || childMatches) {
        matchedIds.add(node.id);
        if (childMatches) autoExpandedIds.add(node.id);
        anyMatch = true;
      }
    }
    return anyMatch;
  }

  private isExpandable(node: TreeNode): boolean {
    return Boolean(node.hasChildren || (node.children && node.children.length > 0));
  }

  private reconcileList(
    container: HTMLElement,
    nodes: TreeNode[],
    parentId: string | null,
    depth: number,
    indentPx: number,
    filterQuery: string,
    matchedIds: Set<string>,
    autoExpandedIds: Set<string>,
    seenIds: Set<string>,
  ): void {
    const visibleNodes = filterQuery
      ? nodes.filter((n) => matchedIds.has(n.id))
      : nodes;
    const siblingIds = visibleNodes.map((n) => n.id);
    const visibleSet = new Set(siblingIds);

    // Remove children that are no longer visible in this container.
    for (const child of Array.from(container.children)) {
      const cid = (child as HTMLElement).dataset?.nodeId;
      if (!cid || !visibleSet.has(cid)) {
        child.remove();
      }
    }

    visibleNodes.forEach((node, index) => {
      seenIds.add(node.id);
      const dom = this.ensureNodeDom(node.id);

      const expandable = this.isExpandable(node);
      const isExpanded =
        expandable && (this._expanded.has(node.id) || autoExpandedIds.has(node.id));
      const isLoading = this.loadingIds.has(node.id);

      dom.el.setAttribute('aria-level', String(depth + 1));
      dom.el.setAttribute('aria-setsize', String(visibleNodes.length));
      dom.el.setAttribute('aria-posinset', String(index + 1));

      if (expandable) {
        dom.el.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      } else {
        dom.el.removeAttribute('aria-expanded');
      }

      if (this.selection !== 'none') {
        dom.el.setAttribute('aria-selected', this._selected.has(node.id) ? 'true' : 'false');
      } else {
        dom.el.removeAttribute('aria-selected');
      }

      if (node.disabled) {
        dom.el.setAttribute('aria-disabled', 'true');
      } else {
        dom.el.removeAttribute('aria-disabled');
      }

      if (isLoading) {
        dom.el.setAttribute('aria-busy', 'true');
      } else {
        dom.el.removeAttribute('aria-busy');
      }

      // Row padding & indentation guides
      dom.row.style.paddingLeft = `${depth * indentPx + 6}px`;
      this.syncGuides(dom.guidesEl, depth);

      // Toggle chevron & spinner
      dom.toggleEl.dataset.leaf = expandable ? 'false' : 'true';
      dom.chevronSvg.style.display = isLoading ? 'none' : 'block';
      dom.spinnerEl.hidden = !isLoading;

      this.animateChevron(dom, isExpanded);

      // Icon
      if (node.icon) {
        dom.iconEl.setAttribute('name', node.icon);
        dom.iconEl.hidden = false;
      } else {
        dom.iconEl.hidden = true;
      }

      // Label with filter highlight
      this.syncLabel(dom, node.label, filterQuery);

      // Badge
      if (node.badge) {
        dom.badgeEl.textContent = node.badge;
        dom.badgeEl.hidden = false;
      } else {
        dom.badgeEl.hidden = true;
      }

      // In-place insertion only if position changed — preserves focus!
      const currentAtIndex = container.children[index];
      if (currentAtIndex !== dom.el) {
        container.insertBefore(dom.el, currentAtIndex ?? null);
      }

      this.visibleFlat.push({
        id: node.id,
        node,
        parentId,
        depth,
        siblingIds,
      });

      const hasVisibleChildren =
        isExpanded && Array.isArray(node.children) && node.children.length > 0;
      const wasGroupHidden = dom.groupEl.hidden;

      if (hasVisibleChildren && node.children) {
        dom.groupEl.hidden = false;
        this.reconcileList(
          dom.groupEl,
          node.children,
          node.id,
          depth + 1,
          indentPx,
          filterQuery,
          matchedIds,
          autoExpandedIds,
          seenIds,
        );
        if (wasGroupHidden && !prefersReducedMotion()) {
          const vars = treeBranchVars();
          gsap.fromTo(
            dom.groupEl,
            { opacity: 0, y: -4 },
            { opacity: 1, y: 0, duration: vars.duration, ease: vars.ease, clearProps: 'transform,opacity' },
          );
        }
      } else {
        dom.groupEl.hidden = true;
      }
    });
  }

  private ensureNodeDom(id: string): NodeDom {
    const existing = this.nodeDomMap.get(id);
    if (existing) return existing;

    const el = document.createElement('div');
    el.className = 'item';
    el.setAttribute('role', 'treeitem');
    el.setAttribute('tabindex', '-1');
    el.dataset.nodeId = id;

    const row = document.createElement('div');
    row.className = 'row';
    row.setAttribute('part', 'row');

    const guidesEl = document.createElement('span');
    guidesEl.className = 'guides';
    guidesEl.setAttribute('aria-hidden', 'true');

    const toggleEl = document.createElement('span');
    toggleEl.className = 'toggle';
    toggleEl.setAttribute('aria-hidden', 'true');

    const chevronSvg = createChevronSvg();
    const spinnerEl = document.createElement('fx-spinner');
    spinnerEl.setAttribute('size', 'xs');
    spinnerEl.hidden = true;
    toggleEl.append(chevronSvg, spinnerEl);

    const iconEl = document.createElement('fx-icon');
    iconEl.className = 'node-icon';
    iconEl.setAttribute('size', 'sm');
    iconEl.hidden = true;

    const labelEl = document.createElement('span');
    labelEl.className = 'label';
    labelEl.setAttribute('part', 'label');

    const badgeEl = document.createElement('fx-badge');
    badgeEl.className = 'node-badge';
    badgeEl.setAttribute('size', 'sm');
    badgeEl.hidden = true;

    row.append(guidesEl, toggleEl, iconEl, labelEl, badgeEl);

    const groupEl = document.createElement('div');
    groupEl.className = 'group';
    groupEl.setAttribute('role', 'group');
    groupEl.hidden = true;

    el.append(row, groupEl);

    const dom: NodeDom = {
      id,
      el,
      row,
      guidesEl,
      toggleEl,
      chevronSvg,
      spinnerEl,
      iconEl,
      labelEl,
      badgeEl,
      groupEl,
      lastExpanded: null,
      lastLabel: '',
      lastFilter: '',
    };
    this.nodeDomMap.set(id, dom);
    return dom;
  }

  private syncGuides(guidesEl: HTMLSpanElement, depth: number): void {
    const current = guidesEl.children.length;
    if (current === depth) return;
    if (current < depth) {
      for (let i = current; i < depth; i += 1) {
        const g = document.createElement('span');
        g.className = 'guide';
        guidesEl.append(g);
      }
    } else {
      while (guidesEl.children.length > depth) {
        guidesEl.lastElementChild?.remove();
      }
    }
  }

  private animateChevron(dom: NodeDom, expanded: boolean): void {
    const targetDeg = expanded ? TREE_VIEW_MOTION.chevronRotateDeg : 0;
    if (dom.lastExpanded === null) {
      dom.lastExpanded = expanded;
      gsap.set(dom.chevronSvg, { rotation: targetDeg });
      return;
    }
    if (dom.lastExpanded === expanded) return;
    dom.lastExpanded = expanded;
    const vars = treeChevronVars();
    gsap.to(dom.chevronSvg, {
      rotation: targetDeg,
      duration: vars.duration,
      ease: vars.ease,
    });
  }

  private syncLabel(dom: NodeDom, text: string, filterQuery: string): void {
    if (dom.lastLabel === text && dom.lastFilter === filterQuery) return;
    dom.lastLabel = text;
    dom.lastFilter = filterQuery;

    if (!filterQuery) {
      dom.labelEl.textContent = text;
      return;
    }

    const lower = text.toLowerCase();
    const matchIndex = lower.indexOf(filterQuery);
    if (matchIndex === -1) {
      dom.labelEl.textContent = text;
      return;
    }

    const frag = document.createDocumentFragment();
    if (matchIndex > 0) {
      frag.append(document.createTextNode(text.slice(0, matchIndex)));
    }
    const mark = document.createElement('mark');
    mark.className = 'match';
    mark.textContent = text.slice(matchIndex, matchIndex + filterQuery.length);
    frag.append(mark);
    const after = matchIndex + filterQuery.length;
    if (after < text.length) {
      frag.append(document.createTextNode(text.slice(after)));
    }
    dom.labelEl.replaceChildren(frag);
  }

  private syncRovingTabindex(): void {
    if (this.visibleFlat.length === 0) {
      this.activeId = null;
      return;
    }

    if (!this.activeId || !this.visibleFlat.some((e) => e.id === this.activeId)) {
      const selectedFirst = this.visibleFlat.find((e) => this._selected.has(e.id));
      this.activeId = selectedFirst ? selectedFirst.id : this.visibleFlat[0].id;
    }

    for (const entry of this.visibleFlat) {
      const dom = this.nodeDomMap.get(entry.id);
      if (!dom) continue;
      dom.el.setAttribute('tabindex', entry.id === this.activeId ? '0' : '-1');
    }
  }

  private focusId(id: string): void {
    const dom = this.nodeDomMap.get(id);
    if (!dom) return;
    this.activeId = id;
    this.syncRovingTabindex();
    dom.el.focus();
  }

  private findNode(id: string, nodes: TreeNode[]): TreeNode | null {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = this.findNode(id, node.children);
        if (found) return found;
      }
    }
    return null;
  }

  private setNodeExpanded(node: TreeNode, nextExpanded: boolean): void {
    if (!this.isExpandable(node)) return;

    if (nextExpanded) {
      this._expanded.add(node.id);
      if (node.hasChildren && node.children === undefined && !this.loadingIds.has(node.id)) {
        this.loadingIds.add(node.id);
        this.sync();
        this.dispatchEvent(
          new CustomEvent('fx-load-children', {
            detail: {
              id: node.id,
              node,
              resolve: (children: TreeNode[]) => {
                this.setChildren(node.id, children);
              },
            },
            bubbles: true,
            composed: true,
          }),
        );
      } else {
        this.sync();
      }
    } else {
      this._expanded.delete(node.id);
      this.sync();
    }

    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-toggle', {
        detail: { id: node.id, expanded: nextExpanded, node },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private commitSelect(node: TreeNode): void {
    if (node.disabled) return;
    const mode = this.selection;
    if (mode === 'none') return;

    if (mode === 'single') {
      this._selected.clear();
      this._selected.add(node.id);
    } else {
      if (this._selected.has(node.id)) {
        this._selected.delete(node.id);
      } else {
        this._selected.add(node.id);
      }
    }

    playTick();
    this.sync();
    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { selected: [...this._selected], node },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onTreeFocusIn = (event: FocusEvent): void => {
    const path = event.composedPath().filter((n): n is Node => n instanceof Node);
    const item = path.find(
      (n): n is HTMLDivElement =>
        n instanceof HTMLDivElement && n.getAttribute('role') === 'treeitem',
    );
    if (!item) return;
    const id = item.dataset.nodeId;
    if (id && id !== this.activeId) {
      this.activeId = id;
      this.syncRovingTabindex();
    }
  };

  private onTreeClick = (event: MouseEvent): void => {
    const path = event.composedPath().filter((n): n is Node => n instanceof Node);
    const item = path.find(
      (n): n is HTMLDivElement =>
        n instanceof HTMLDivElement && n.getAttribute('role') === 'treeitem',
    );
    if (!item) return;

    const id = item.dataset.nodeId;
    if (!id) return;
    const node = this.findNode(id, this._nodes);
    if (!node || node.disabled) return;

    this.focusId(id);

    const onToggle = path.some(
      (n) => n instanceof HTMLSpanElement && n.classList.contains('toggle'),
    );
    if (this.isExpandable(node) && (onToggle || this.selection === 'none')) {
      this.setNodeExpanded(node, !this._expanded.has(id));
      return;
    }

    if (this.isExpandable(node) && this.selection === 'single') {
      this.setNodeExpanded(node, !this._expanded.has(id));
    }
    this.commitSelect(node);
  };

  private onTreeKeydown = (event: KeyboardEvent): void => {
    if (this.visibleFlat.length === 0) return;

    const currentIndex = Math.max(
      0,
      this.visibleFlat.findIndex((e) => e.id === this.activeId),
    );
    const current = this.visibleFlat[currentIndex];
    if (!current) return;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        const next = this.visibleFlat[Math.min(this.visibleFlat.length - 1, currentIndex + 1)];
        if (next) this.focusId(next.id);
        return;
      }
      case 'ArrowUp': {
        event.preventDefault();
        const prev = this.visibleFlat[Math.max(0, currentIndex - 1)];
        if (prev) this.focusId(prev.id);
        return;
      }
      case 'ArrowRight': {
        event.preventDefault();
        if (!this.isExpandable(current.node)) return;
        if (!this._expanded.has(current.id)) {
          this.setNodeExpanded(current.node, true);
          this.focusId(current.id);
        } else {
          const firstChild = this.visibleFlat.find((e) => e.parentId === current.id);
          if (firstChild) this.focusId(firstChild.id);
        }
        return;
      }
      case 'ArrowLeft': {
        event.preventDefault();
        if (this.isExpandable(current.node) && this._expanded.has(current.id)) {
          this.setNodeExpanded(current.node, false);
          this.focusId(current.id);
        } else if (current.parentId) {
          this.focusId(current.parentId);
        }
        return;
      }
      case 'Home': {
        event.preventDefault();
        this.focusId(this.visibleFlat[0].id);
        return;
      }
      case 'End': {
        event.preventDefault();
        this.focusId(this.visibleFlat[this.visibleFlat.length - 1].id);
        return;
      }
      case '*': {
        event.preventDefault();
        let changed = false;
        for (const sibId of current.siblingIds) {
          const sib = this.findNode(sibId, this._nodes);
          if (sib && this.isExpandable(sib) && !this._expanded.has(sib.id)) {
            this._expanded.add(sib.id);
            changed = true;
          }
        }
        if (changed) {
          this.sync();
          this.focusId(current.id);
        }
        return;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!current.node.disabled) {
          if (this.selection === 'none' && this.isExpandable(current.node)) {
            this.setNodeExpanded(current.node, !this._expanded.has(current.id));
          } else {
            this.commitSelect(current.node);
          }
        }
        return;
      }
      default: {
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey &&
          event.key !== ' '
        ) {
          this.handleTypeAhead(event.key, currentIndex);
        }
      }
    }
  };

  private handleTypeAhead(char: string, startIndex: number): void {
    if (this.typeAheadTimer !== null) {
      window.clearTimeout(this.typeAheadTimer);
    }
    this.typeAheadBuffer += char.toLowerCase();
    this.typeAheadTimer = window.setTimeout(() => {
      this.typeAheadBuffer = '';
      this.typeAheadTimer = null;
    }, 500);

    const len = this.visibleFlat.length;
    if (len === 0) return;

    const searchFrom = this.typeAheadBuffer.length === 1 ? startIndex + 1 : startIndex;
    for (let offset = 0; offset < len; offset += 1) {
      const entry = this.visibleFlat[(searchFrom + offset) % len];
      if (entry.node.label.toLowerCase().startsWith(this.typeAheadBuffer)) {
        this.focusId(entry.id);
        return;
      }
    }
  }
}

if (!customElements.get('fx-tree-view')) {
  customElements.define('fx-tree-view', FxTreeView);
}
