import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { dataTableSortVars } from '../tokens/motion';
import { prefersReducedMotion } from '../tokens/motion';
import {
  agentStateStyles,
  normalizeAgentState,
  syncAgentState,
} from '../tokens/agent-state';
import type { AgentState } from '../tokens/agent-state';
import '../atoms/fx-badge';
import '../atoms/fx-checkbox';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';
import '../atoms/fx-skeleton';
import '../molecules/fx-empty-state';
import '../molecules/fx-menu';
import '../molecules/fx-pagination';

type Align = 'left' | 'right' | 'center';
type SortDir = 'asc' | 'desc' | 'none';
type Density = 'compact' | 'default';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  align?: Align;
  width?: string;
  numeric?: boolean;
  hidden?: boolean;
}

type Row = Record<string, unknown> & { id: string | number };

const ALIGNS: readonly Align[] = ['left', 'right', 'center'];
const SORT_DIRS: readonly SortDir[] = ['asc', 'desc', 'none'];
const DENSITIES: readonly Density[] = ['compact', 'default'];

const parseColumns = (raw: string | null): Column[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): Column[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<Column>;
      if (typeof candidate.key !== 'string') return [];
      return [
        {
          key: candidate.key,
          label: typeof candidate.label === 'string' ? candidate.label : candidate.key,
          sortable: candidate.sortable === true,
          align: ALIGNS.includes(candidate.align as Align)
            ? (candidate.align as Align)
            : undefined,
          width: typeof candidate.width === 'string' ? candidate.width : undefined,
          numeric: candidate.numeric === true,
          hidden: candidate.hidden === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

const parseRows = (raw: string | null): Row[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index): Row[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const record = entry as Record<string, unknown>;
      const rawId = record.id;
      const id =
        typeof rawId === 'string' || typeof rawId === 'number' ? rawId : index;
      return [{ ...record, id }];
    });
  } catch {
    return [];
  }
};

const parseIds = (raw: string | null): string[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is string | number => typeof entry === 'string' || typeof entry === 'number')
      .map((entry) => String(entry));
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) {
    display: none;
  }

  /* Match the agent-state perimeter frame to the rounded surface. */
  :host {
    --fx-agent-radius: var(--fx-radius-lg, 14px);
  }

  .wrap {
    display: flex;
    flex-direction: column;
    width: 100%;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    overflow: hidden;
  }

  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--fx-border);
  }

  .toolbar[hidden] {
    display: none;
  }

  .toolbar-main {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    flex: 1;
    min-width: 0;
  }

  .tools {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
  }

  .tools[hidden] {
    display: none;
  }

  .scroll {
    position: relative;
    width: 100%;
    max-height: 560px;
    overflow: auto;
  }

  .table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-ink);
  }

  .table[hidden] {
    display: none;
  }

  thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    padding: 0;
    background: var(--fx-surface-elevated);
    border-bottom: 1px solid var(--fx-border-strong);
    text-align: left;
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
    white-space: nowrap;
    user-select: none;
  }

  :host([sticky-header="false"]) thead th {
    position: static;
  }

  .th-inner {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 11px 14px;
  }

  :host([density="compact"]) .th-inner {
    padding: 8px 12px;
  }

  th[data-align="center"] .th-inner { justify-content: center; }
  th[data-align="right"] .th-inner { justify-content: flex-end; }

  .sort {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    padding: 0;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  th[data-align="center"] .sort { justify-content: center; }
  th[data-align="right"] .sort { justify-content: flex-end; }

  .sort:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
    border-radius: var(--fx-radius-sm, 6px);
  }

  .sort-icon {
    flex: none;
    color: var(--fx-ink-muted);
    opacity: 0.7;
    transition: opacity 140ms ease, color 140ms ease;
  }

  th[data-sort="asc"] .sort-icon,
  th[data-sort="desc"] .sort-icon {
    opacity: 1;
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .th-label {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  td {
    padding: 12px 14px;
    border-bottom: 1px solid var(--fx-border);
    text-align: left;
    vertical-align: middle;
    color: var(--fx-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 320px;
  }

  :host([density="compact"]) td {
    padding: 8px 12px;
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  td[data-align="center"] { text-align: center; }
  td[data-align="right"] { text-align: right; }

  td.num {
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    font-feature-settings: "tnum" 1;
    color: var(--fx-ink);
  }

  .row {
    transition: background-color 120ms ease;
  }

  .row:hover td {
    background: var(--fx-highlight);
  }

  .row[data-selected] td {
    background: color-mix(in srgb, var(--fx-accent) 9%, transparent);
  }

  .row[data-selected] td:first-child {
    box-shadow: inset 2px 0 0 var(--fx-accent);
  }

  .row[data-clickable] {
    cursor: pointer;
  }

  .select-cell {
    width: 44px;
    padding-right: 0;
  }

  .select-cell .th-inner {
    padding: 0 10px;
  }

  td.select-cell {
    padding: 0 10px;
  }

  .empty {
    padding: 8px;
  }

  .empty[hidden] {
    display: none;
  }

  .skeleton-bar {
    display: block;
    width: 100%;
    min-width: 60px;
    height: 12px;
    border-radius: var(--fx-radius-sm, 6px);
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    border-top: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
  }

  .footer[hidden] {
    display: none;
  }

  .count {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .row,
    .sort-icon {
      transition: none;
    }
  }
`;

const content = `
  <div class="wrap" part="wrap">
    <div class="toolbar" part="toolbar" hidden>
      <div class="toolbar-main" part="toolbar-main"><slot name="toolbar"></slot></div>
      <div class="tools" part="tools" hidden></div>
    </div>
    <div class="scroll" part="scroll">
      <table class="table" part="table">
        <colgroup></colgroup>
        <thead><tr></tr></thead>
        <tbody></tbody>
      </table>
      <div class="empty" part="empty" hidden></div>
    </div>
    <div class="footer" part="footer" hidden></div>
  </div>
  <span class="sr" part="status" role="status" aria-live="polite"></span>
`;

interface RowHandle {
  row: Row;
  index: number;
  tr: HTMLTableRowElement;
  checkbox: HTMLElement | null;
}

export class FxDataTable extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'columns',
      'rows',
      'selectable',
      'selected-ids',
      'sort-key',
      'sort-dir',
      'page-size',
      'sticky-header',
      'density',
      'loading',
      'empty-title',
      'column-toggle',
      'agent-state',
    ];
  }

  private toolbar!: HTMLDivElement;
  private toolbarSlot!: HTMLSlotElement;
  private tools!: HTMLDivElement;
  private table!: HTMLTableElement;
  private colgroup!: HTMLTableColElement;
  private theadRow!: HTMLTableRowElement;
  private tbody!: HTMLTableSectionElement;
  private emptyEl!: HTMLDivElement;
  private footer!: HTMLDivElement;
  private live!: HTMLSpanElement;

  private columns: Column[] = [];
  private rows: Row[] = [];
  private selected = new Set<string>();
  private hiddenCols = new Set<string>();
  private page = 1;

  private rowHandles: RowHandle[] = [];
  private headerCheckbox: HTMLElement | null = null;

  private lastColumnsKey = '';
  private lastRowsKey = '';
  private lastRowsSig = '';
  private pagination: HTMLElement | null = null;
  private menuEl: HTMLElement | null = null;

  private lastAgentState: AgentState | null = null;
  private disposeAgentState: (() => void) | null = null;

  protected styles(): string {
    return `${styles}${agentStateStyles}`;
  }

  public get agentState(): AgentState {
    return normalizeAgentState(this.getAttribute('agent-state'));
  }

  public set agentState(next: AgentState) {
    this.setAttribute('agent-state', next);
  }

  private applyAgentState(): void {
    const next = normalizeAgentState(this.getAttribute('agent-state'));
    if (next === this.lastAgentState) return;
    this.disposeAgentState?.();
    const prev = this.lastAgentState ?? next;
    this.lastAgentState = next;
    this.disposeAgentState = syncAgentState(this, next, prev);
  }

  disconnectedCallback(): void {
    this.disposeAgentState?.();
    this.disposeAgentState = null;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.toolbar = this.query<HTMLDivElement>('.toolbar');
    this.toolbarSlot = this.query<HTMLSlotElement>('slot[name="toolbar"]');
    this.tools = this.query<HTMLDivElement>('.tools');
    this.table = this.query<HTMLTableElement>('.table');
    this.colgroup = this.query<HTMLTableColElement>('colgroup');
    this.theadRow = this.query<HTMLTableRowElement>('thead tr');
    this.tbody = this.query<HTMLTableSectionElement>('tbody');
    this.emptyEl = this.query<HTMLDivElement>('.empty');
    this.footer = this.query<HTMLDivElement>('.footer');
    this.live = this.query<HTMLSpanElement>('.sr');

    this.tbody.addEventListener('click', this.onRowClick);
    this.toolbarSlot.addEventListener('slotchange', this.refreshToolbar);
  }

  private safeDensity(): Density {
    const raw = this.getAttribute('density');
    return DENSITIES.includes(raw as Density) ? (raw as Density) : 'default';
  }

  private safeDir(): SortDir {
    const raw = this.getAttribute('sort-dir');
    return SORT_DIRS.includes(raw as SortDir) ? (raw as SortDir) : 'none';
  }

  private pageSize(): number {
    const raw = Number(this.getAttribute('page-size'));
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  }

  private emptyTitle(): string {
    return this.getAttribute('empty-title') || 'No records found';
  }

  private visibleColumns(): Column[] {
    return this.columns.filter((column) => !this.hiddenCols.has(column.key));
  }

  protected sync(): void {
    if (!this.table) return;

    setAttr(this, 'density', this.safeDensity());
    if (!this.hasAttribute('sort-dir') || !SORT_DIRS.includes(this.getAttribute('sort-dir') as SortDir)) {
      setAttr(this, 'sort-dir', 'none');
    }

    if (!this.hasAttribute('agent-state')) this.setAttribute('agent-state', 'idle');
    this.applyAgentState();

    this.columns = parseColumns(this.getAttribute('columns'));
    this.rows = parseRows(this.getAttribute('rows'));
    this.selected = new Set(parseIds(this.getAttribute('selected-ids')));

    // Seed hidden set from column defaults; keep user toggles for known keys.
    const defaults = new Set(this.columns.filter((c) => c.hidden).map((c) => c.key));
    for (const key of [...this.hiddenCols]) {
      if (!this.columns.some((c) => c.key === key)) this.hiddenCols.delete(key);
    }
    for (const key of defaults) this.hiddenCols.add(key);

    const columnsKey = JSON.stringify([this.columns, [...this.hiddenCols].sort()]);
    const rowsSig = JSON.stringify(this.rows);
    if (rowsSig !== this.lastRowsSig) {
      this.lastRowsSig = rowsSig;
      this.page = 1;
    }

    if (columnsKey !== this.lastColumnsKey) {
      this.lastColumnsKey = columnsKey;
      this.buildHeader();
      this.renderToolbarTools();
    }

    const loading = this.flag('loading');
    const rowsKey = JSON.stringify([
      rowsSig,
      [...this.hiddenCols].sort(),
      this.getAttribute('sort-key'),
      this.safeDir(),
      this.page,
      this.pageSize(),
      loading,
      this.emptyTitle(),
      this.flag('selectable'),
    ]);

    if (rowsKey !== this.lastRowsKey) {
      this.lastRowsKey = rowsKey;
      this.renderRows();
    }

    this.updateSortIndicators();
    this.repaintSelection();
    this.renderFooter();
    this.refreshToolbar();
  }

  /* ---- header ------------------------------------------------------- */

  private buildHeader(): void {
    const columns = this.visibleColumns();
    this.theadRow.replaceChildren();
    this.colgroup.replaceChildren();
    this.headerCheckbox = null;

    const selectable = this.flag('selectable');

    if (selectable) {
      const col = document.createElement('col');
      col.style.width = '44px';
      this.colgroup.append(col);

      const th = document.createElement('th');
      th.className = 'select-cell';
      th.scope = 'col';
      const inner = document.createElement('div');
      inner.className = 'th-inner';
      const checkbox = document.createElement('fx-checkbox');
      checkbox.setAttribute('label', '');
      checkbox.addEventListener('fx-change', this.onHeaderCheckbox);
      inner.append(checkbox);
      th.append(inner);
      this.theadRow.append(th);
      this.headerCheckbox = checkbox;
    }

    for (const column of columns) {
      const col = document.createElement('col');
      if (column.width) col.style.width = column.width;
      this.colgroup.append(col);

      const th = document.createElement('th');
      th.scope = 'col';
      th.dataset.key = column.key;
      th.dataset.align = this.alignOf(column);
      th.dataset.sort = 'none';

      const inner = document.createElement('div');
      inner.className = 'th-inner';

      if (column.sortable) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sort';
        button.dataset.key = column.key;

        const label = document.createElement('span');
        label.className = 'th-label';
        label.textContent = column.label;

        const icon = document.createElement('fx-icon');
        icon.className = 'sort-icon';
        icon.setAttribute('name', 'chevrons-up-down');
        icon.setAttribute('size', 'xs');

        button.append(label, icon);
        button.addEventListener('click', () => this.cycleSort(column.key));
        inner.append(button);
      } else {
        const label = document.createElement('span');
        label.className = 'th-label';
        label.textContent = column.label;
        inner.append(label);
      }

      th.append(inner);
      this.theadRow.append(th);
    }
  }

  private updateSortIndicators(): void {
    const key = this.getAttribute('sort-key');
    const dir = this.safeDir();

    for (const th of Array.from(this.theadRow.querySelectorAll<HTMLTableCellElement>('th[data-key]'))) {
      const columnKey = th.dataset.key;
      const active = columnKey === key && dir !== 'none';
      th.dataset.sort = active ? dir : 'none';
      const icon = th.querySelector<HTMLElement>('.sort-icon');
      if (!icon) continue;
      icon.setAttribute(
        'name',
        active ? (dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'chevrons-up-down',
      );
    }
  }

  private cycleSort(key: string): void {
    const currentKey = this.getAttribute('sort-key');
    const currentDir = this.safeDir();

    let nextDir: SortDir;
    if (currentKey !== key) nextDir = 'asc';
    else if (currentDir === 'asc') nextDir = 'desc';
    else nextDir = 'none';

    if (nextDir === 'none') {
      this.removeAttribute('sort-key');
      setAttr(this, 'sort-dir', 'none');
    } else {
      setAttr(this, 'sort-key', key);
      setAttr(this, 'sort-dir', nextDir);
    }

    playTick();
    this.animateSortGrip();
    this.dispatchEvent(
      new CustomEvent('fx-sort', {
        detail: { key: nextDir === 'none' ? null : key, dir: nextDir },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private animateSortGrip(): void {
    if (prefersReducedMotion()) return;
    const vars = dataTableSortVars();
    const key = this.getAttribute('sort-key');
    const th = key
      ? this.theadRow.querySelector<HTMLElement>(`th[data-key="${key}"] .sort-icon`)
      : null;
    if (!th) return;
    th.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }],
      { duration: vars.duration * 1000, easing: 'cubic-bezier(0.2,0.9,0.3,1.35)' },
    );
  }

  /* ---- rows --------------------------------------------------------- */

  private sortRows(): Row[] {
    const key = this.getAttribute('sort-key');
    const dir = this.safeDir();
    const rows = this.rows.slice();
    if (!key || dir === 'none') return rows;

    const column = this.columns.find((c) => c.key === key);
    const numeric = column?.numeric ?? false;
    const factor = dir === 'asc' ? 1 : -1;

    rows.sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (numeric) {
        const an = Number(av);
        const bn = Number(bv);
        const aNum = Number.isFinite(an) ? an : 0;
        const bNum = Number.isFinite(bn) ? bn : 0;
        return (aNum - bNum) * factor;
      }
      return String(av ?? '').localeCompare(String(bv ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      }) * factor;
    });
    return rows;
  }

  private pagedRows(sorted: Row[]): Row[] {
    const size = this.pageSize();
    if (size === 0) return sorted;
    const maxPage = Math.max(1, Math.ceil(sorted.length / size));
    this.page = Math.min(Math.max(1, this.page), maxPage);
    const start = (this.page - 1) * size;
    return sorted.slice(start, start + size);
  }

  private renderRows(): void {
    this.rowHandles = [];
    this.tbody.replaceChildren();
    this.emptyEl.replaceChildren();

    const columns = this.visibleColumns();
    const selectable = this.flag('selectable');
    const loading = this.flag('loading');
    const sorted = this.sortRows();
    const view = this.pagedRows(sorted);

    if (loading) {
      this.table.removeAttribute('hidden');
      this.emptyEl.hidden = true;
      const count = Math.min(this.pageSize() || 6, 10);
      for (let i = 0; i < count; i += 1) {
        this.tbody.append(this.buildSkeletonRow(columns.length + (selectable ? 1 : 0)));
      }
      this.updateLive();
      return;
    }

    if (this.rows.length === 0) {
      this.table.setAttribute('hidden', '');
      this.emptyEl.hidden = false;
      const empty = document.createElement('fx-empty-state');
      empty.setAttribute('icon', 'search');
      empty.setAttribute('heading', this.emptyTitle());
      empty.setAttribute('description', 'Try adjusting your filters or adding new records.');
      empty.setAttribute('compact', '');
      this.emptyEl.append(empty);
      this.updateLive();
      return;
    }

    this.table.removeAttribute('hidden');
    this.emptyEl.hidden = true;

    view.forEach((row, viewIndex) => {
      const tr = document.createElement('tr');
      tr.className = 'row';
      tr.dataset.id = String(row.id);
      tr.dataset.clickable = '';
      const absoluteIndex = this.rows.indexOf(row);
      tr.dataset.index = String(viewIndex);

      let checkbox: HTMLElement | null = null;

      if (selectable) {
        const selectTd = document.createElement('td');
        selectTd.className = 'select-cell';
        checkbox = document.createElement('fx-checkbox');
        checkbox.setAttribute('label', '');
        checkbox.setAttribute('value', String(row.id));
        checkbox.addEventListener('fx-change', this.onRowCheckbox);
        selectTd.append(checkbox);
        tr.append(selectTd);
      }

      for (const column of columns) {
        const td = document.createElement('td');
        td.dataset.align = this.alignOf(column);
        if (column.numeric) td.classList.add('num');
        td.textContent = this.formatCell(row[column.key], column);
        tr.append(td);
      }

      this.tbody.append(tr);
      this.rowHandles.push({ row, index: absoluteIndex, tr, checkbox });
    });

    this.updateLive();
  }

  private buildSkeletonRow(cellCount: number): HTMLTableRowElement {
    const tr = document.createElement('tr');
    tr.className = 'row';
    for (let i = 0; i < cellCount; i += 1) {
      const td = document.createElement('td');
      const bar = document.createElement('span');
      bar.className = 'skeleton-bar';
      bar.style.width = i === 0 ? '60%' : `${60 + ((i * 7) % 30)}%`;
      bar.style.background = 'var(--fx-surface-hover)';
      bar.style.borderRadius = '6px';
      td.append(bar);
      tr.append(td);
    }
    return tr;
  }

  private alignOf(column: Column): Align {
    if (column.align && ALIGNS.includes(column.align)) return column.align;
    return column.numeric ? 'right' : 'left';
  }

  private formatCell(value: unknown, column: Column): string {
    if (value === null || value === undefined) return '—';
    if (column.numeric && typeof value === 'number') {
      return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }
    return String(value);
  }

  private updateLive(): void {
    const total = this.rows.length;
    const selected = this.selected.size;
    this.live.textContent = `${total} row${total === 1 ? '' : 's'}${
      selected > 0 ? `, ${selected} selected` : ''
    }`;
  }

  /* ---- selection ---------------------------------------------------- */

  private visibleIds(): string[] {
    return this.rowHandles.map((handle) => String(handle.row.id));
  }

  private repaintSelection(): void {
    if (!this.table) return;

    for (const handle of this.rowHandles) {
      const isSelected = this.selected.has(String(handle.row.id));
      if (isSelected) handle.tr.dataset.selected = '';
      else delete handle.tr.dataset.selected;

      if (handle.checkbox) {
        if (isSelected) {
          if (!handle.checkbox.hasAttribute('checked')) handle.checkbox.setAttribute('checked', '');
        } else if (handle.checkbox.hasAttribute('checked')) {
          handle.checkbox.removeAttribute('checked');
        }
        if (handle.checkbox.hasAttribute('indeterminate')) {
          handle.checkbox.removeAttribute('indeterminate');
        }
      }
    }

    if (this.headerCheckbox) {
      const visible = this.visibleIds();
      const selectedCount = visible.filter((id) => this.selected.has(id)).length;
      const all = visible.length > 0 && selectedCount === visible.length;
      const some = selectedCount > 0 && !all;

      this.headerCheckbox.toggleAttribute('checked', all);
      this.headerCheckbox.toggleAttribute('indeterminate', some);
    }
  }

  private emitSelection(): void {
    this.updateLive();
    this.dispatchEvent(
      new CustomEvent('fx-selection-change', {
        detail: { selectedIds: [...this.selected] },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private writeSelection(): void {
    setAttr(this, 'selected-ids', JSON.stringify([...this.selected]));
    // The attribute write re-enters sync(); repaint directly as well so the
    // in-place update happens even when the value is unchanged.
    this.repaintSelection();
    this.emitSelection();
  }

  private onHeaderCheckbox = (event: Event): void => {
    if (!this.flag('selectable')) return;
    const detail = (event as CustomEvent<{ checked: boolean }>).detail;
    const visible = this.visibleIds();
    const target = detail?.checked ?? this.headerCheckbox?.hasAttribute('checked');

    if (target) {
      for (const id of visible) this.selected.add(id);
    } else {
      for (const id of visible) this.selected.delete(id);
    }

    playTick();
    this.writeSelection();
    event.stopPropagation();
  };

  private onRowCheckbox = (event: Event): void => {
    const checkbox = event.composedPath().find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.tagName.toLowerCase() === 'fx-checkbox',
    );
    if (!checkbox) return;

    const id = checkbox.getAttribute('value') ?? '';
    if (!id) return;

    if (checkbox.hasAttribute('checked')) this.selected.add(id);
    else this.selected.delete(id);

    this.writeSelection();
    event.stopPropagation();
  };

  /* ---- interaction -------------------------------------------------- */

  private onRowClick = (event: MouseEvent): void => {
    const path = event.composedPath().filter((node): node is Node => node instanceof Node);
    const onCheckbox = path.some(
      (node) => node instanceof HTMLElement && node.tagName.toLowerCase() === 'fx-checkbox',
    );
    if (onCheckbox) return;

    const tr = path.find(
      (node): node is HTMLTableRowElement =>
        node instanceof HTMLTableRowElement && node.classList.contains('row'),
    );
    if (!tr) return;

    const handle = this.rowHandles.find((entry) => entry.tr === tr);
    if (!handle) return;

    this.dispatchEvent(
      new CustomEvent('fx-row-click', {
        detail: { row: handle.row, index: handle.index },
        bubbles: true,
        composed: true,
      }),
    );
  };

  /* ---- footer / pagination ----------------------------------------- */

  private renderFooter(): void {
    const size = this.pageSize();
    if (size === 0 || this.rows.length === 0) {
      this.footer.hidden = true;
      if (this.pagination) {
        this.pagination.remove();
        this.pagination = null;
      }
      return;
    }

    this.footer.hidden = false;
    const pages = Math.max(1, Math.ceil(this.rows.length / size));

    if (!this.pagination) {
      this.footer.replaceChildren();
      const count = document.createElement('span');
      count.className = 'count';
      this.footer.append(count);

      const pagination = document.createElement('fx-pagination');
      pagination.setAttribute('variant', 'numbered');
      pagination.addEventListener('fx-change', this.onPageChange);
      this.footer.append(pagination);
      this.pagination = pagination;
    }

    const count = this.footer.querySelector<HTMLSpanElement>('.count');
    if (count) {
      const start = (this.page - 1) * size + 1;
      const end = Math.min(this.page * size, this.rows.length);
      count.textContent = `${start}–${end} of ${this.rows.length}`;
    }

    setAttr(this.pagination, 'total', String(pages));
    setAttr(this.pagination, 'page', String(this.page));
  }

  private onPageChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ page: number }>).detail;
    const page = detail?.page ?? 1;
    if (page === this.page) return;

    this.page = page;
    this.renderRows();
    this.repaintSelection();
    this.renderFooter();

    this.dispatchEvent(
      new CustomEvent('fx-page-change', {
        detail: { page },
        bubbles: true,
        composed: true,
      }),
    );
  };

  /* ---- toolbar / column toggle ------------------------------------- */

  private refreshToolbar = (): void => {
    const hasSlot = this.toolbarSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    const hasTools = this.flag('column-toggle');
    this.toolbar.hidden = !hasSlot && !hasTools;
    this.tools.hidden = !hasTools;
  };

  private renderToolbarTools(): void {
    this.tools.replaceChildren();
    this.menuEl = null;

    if (!this.flag('column-toggle')) return;

    const menu = document.createElement('fx-menu');
    menu.setAttribute('placement', 'bottom-end');
    menu.addEventListener('fx-select', this.onColumnToggle as EventListener);

    const trigger = document.createElement('fx-icon-button');
    trigger.setAttribute('slot', 'trigger');
    trigger.setAttribute('label', 'Toggle columns');
    trigger.setAttribute('variant', 'secondary');
    trigger.setAttribute('size', 'sm');
    const icon = document.createElement('fx-icon');
    icon.setAttribute('name', 'sliders');
    icon.setAttribute('size', 'sm');
    trigger.append(icon);

    menu.append(trigger);
    this.tools.append(menu);
    this.menuEl = menu;
    this.syncMenuItems();
  }

  private syncMenuItems(): void {
    if (!this.menuEl) return;
    const items = this.columns.map((column) => {
      const visible = !this.hiddenCols.has(column.key);
      const item: Record<string, unknown> = { id: column.key, label: column.label };
      if (visible) item.icon = 'check';
      return item;
    });
    setAttr(this.menuEl, 'items', JSON.stringify(items));
  }

  private onColumnToggle = (event: Event): void => {
    const detail = (event as CustomEvent<{ id: string }>).detail;
    const key = detail?.id;
    if (!key) return;

    // Never hide the final visible column — the table would lose all context.
    if (this.hiddenCols.has(key)) this.hiddenCols.delete(key);
    else if (this.visibleColumns().length > 1) this.hiddenCols.add(key);

    this.lastColumnsKey = '';
    this.lastRowsKey = '';
    this.sync();
    this.syncMenuItems();
  };
}

if (!customElements.get('fx-data-table')) {
  customElements.define('fx-data-table', FxDataTable);
}
