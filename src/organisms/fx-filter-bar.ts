import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { filterChipVars } from '../tokens/motion-4b';
import { prefersReducedMotion } from '../tokens/motion';
import '../atoms/fx-badge';
import '../atoms/fx-chip';
import '../atoms/fx-icon';
import '../molecules/fx-date-picker';
import '../molecules/fx-multi-select';
import '../molecules/fx-search-input';

interface FilterOption {
  value: string;
  label: string;
}

interface Facet {
  key: string;
  label: string;
  options: FilterOption[];
}

type ActiveMap = Record<string, string[]>;

const parseFacets = (raw: string | null): Facet[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): Facet[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<Facet> & { options?: unknown };
      if (typeof candidate.key !== 'string') return [];
      const options = Array.isArray(candidate.options)
        ? candidate.options.flatMap((option): FilterOption[] => {
            if (option === null || typeof option !== 'object') return [];
            const o = option as Partial<FilterOption>;
            if (typeof o.value !== 'string') return [];
            return [{ value: o.value, label: typeof o.label === 'string' ? o.label : o.value }];
          })
        : [];
      return [
        {
          key: candidate.key,
          label: typeof candidate.label === 'string' ? candidate.label : candidate.key,
          options,
        },
      ];
    });
  } catch {
    return [];
  }
};

const parseActive = (raw: string | null): ActiveMap => {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: ActiveMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        result[key] = value.filter((entry): entry is string => typeof entry === 'string');
      }
    }
    return result;
  } catch {
    return {};
  }
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
    color: var(--fx-ink);
  }

  :host([hidden]) { display: none; }

  .bar {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 10px;
  }

  .search {
    flex: 1 1 220px;
    min-width: 180px;
    max-width: 360px;
  }

  .facets {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 10px;
    flex: 1 1 auto;
  }

  .facet {
    flex: 0 1 200px;
    min-width: 160px;
  }

  .facet fx-multi-select {
    width: 100%;
  }

  .date {
    flex: 0 1 260px;
    min-width: 220px;
  }

  .count {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    align-self: center;
    margin-left: auto;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
  }

  .count-label {
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    text-transform: uppercase;
  }

  .count[hidden] { display: none; }

  .active-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding-top: 2px;
  }

  .active-row[hidden] { display: none; }

  .chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .clear-all {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 28px;
    padding: 0 12px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border-strong);
    background: transparent;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
  }

  .clear-all:hover {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .clear-all:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }
`;

const content = `
  <div class="bar" part="bar">
    <div class="controls" part="controls">
      <fx-search-input class="search" part="search"></fx-search-input>
      <div class="facets" part="facets"></div>
      <div class="date" part="date" hidden></div>
      <span class="count" part="count" hidden>
        <span class="count-label">Results</span>
        <fx-badge variant="accent" size="sm" class="count-badge"></fx-badge>
      </span>
    </div>
    <div class="active-row" part="active-row" hidden>
      <div class="chips" part="chips"></div>
      <button class="clear-all" part="clear-all" type="button">
        <fx-icon name="close" size="xs"></fx-icon>
        Clear all
      </button>
    </div>
  </div>
`;

interface ChipEntry {
  key: string;
  value: string;
  label: string;
}

export class FxFilterBar extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'search',
      'search-placeholder',
      'filters',
      'active-filters',
      'date-range',
      'result-count',
    ];
  }

  private searchEl!: HTMLElement;
  private facetsEl!: HTMLDivElement;
  private dateEl!: HTMLDivElement;
  private countEl!: HTMLSpanElement;
  private countBadge!: HTMLElement;
  private activeRow!: HTMLDivElement;
  private chipsEl!: HTMLDivElement;
  private clearAll!: HTMLButtonElement;

  private facets: Facet[] = [];
  private active: ActiveMap = {};
  private facetEls = new Map<string, HTMLElement>();
  private datePicker: HTMLElement | null = null;
  private lastFacetsKey = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.searchEl = this.query<HTMLElement>('.search');
    this.facetsEl = this.query<HTMLDivElement>('.facets');
    this.dateEl = this.query<HTMLDivElement>('.date');
    this.countEl = this.query<HTMLSpanElement>('.count');
    this.countBadge = this.query<HTMLElement>('.count-badge');
    this.activeRow = this.query<HTMLDivElement>('.active-row');
    this.chipsEl = this.query<HTMLDivElement>('.chips');
    this.clearAll = this.query<HTMLButtonElement>('.clear-all');

    this.searchEl.addEventListener('fx-input', this.onSearch);
    this.searchEl.addEventListener('fx-clear', this.onSearch);
    this.clearAll.addEventListener('click', this.onClearAll);
  }

  private startDate(): string {
    return this.getAttribute('data-start') ?? '';
  }

  private endDate(): string {
    return this.getAttribute('data-end') ?? '';
  }

  protected sync(): void {
    if (!this.facetsEl) return;

    const placeholder = this.getAttribute('search-placeholder') ?? 'Filter...';
    setAttr(this.searchEl, 'placeholder', placeholder);
    setAttr(this.searchEl, 'value', this.getAttribute('search') ?? '');
    setAttr(this.searchEl, 'aria-label', placeholder);

    this.facets = parseFacets(this.getAttribute('filters'));
    this.active = parseActive(this.getAttribute('active-filters'));

    const facetsKey = JSON.stringify(this.facets);
    if (facetsKey !== this.lastFacetsKey) {
      this.lastFacetsKey = facetsKey;
      this.buildFacets();
    }

    this.syncFacetValues();
    this.syncDate();
    this.syncCount();
    this.syncActive();
  }

  private buildFacets(): void {
    this.facetsEl.replaceChildren();
    this.facetEls.clear();

    for (const facet of this.facets) {
      const wrap = document.createElement('div');
      wrap.className = 'facet';
      wrap.dataset.key = facet.key;

      const select = document.createElement('fx-multi-select');
      select.setAttribute('label', facet.label);
      select.setAttribute('placeholder', `All ${facet.label.toLowerCase()}`);
      select.setAttribute('max-chips', '1');
      select.setAttribute(
        'options',
        JSON.stringify(facet.options.map((option) => ({ value: option.value, label: option.label }))),
      );
      select.addEventListener('fx-change', (event) => this.onFacetChange(facet.key, event));

      wrap.append(select);
      this.facetsEl.append(wrap);
      this.facetEls.set(facet.key, select);
    }
  }

  private syncFacetValues(): void {
    for (const [key, el] of this.facetEls) {
      const values = this.active[key] ?? [];
      setAttr(el, 'values', JSON.stringify(values));
    }
  }

  private syncDate(): void {
    const enabled = this.flag('date-range');
    this.dateEl.hidden = !enabled;
    if (!enabled) return;

    if (!this.datePicker) {
      const picker = document.createElement('fx-date-picker');
      picker.setAttribute('mode', 'range');
      picker.setAttribute('presets', '');
      picker.setAttribute('label', 'Date range');
      picker.addEventListener('fx-change', this.onDateChange);
      this.dateEl.append(picker);
      this.datePicker = picker;
    }

    const start = this.startDate();
    const end = this.endDate();
    if (start) setAttr(this.datePicker, 'start-date', start);
    else this.datePicker.removeAttribute('start-date');
    if (end) setAttr(this.datePicker, 'end-date', end);
    else this.datePicker.removeAttribute('end-date');
  }

  private syncCount(): void {
    const raw = this.getAttribute('result-count');
    const count = raw === null ? Number.NaN : Number(raw);
    if (Number.isFinite(count)) {
      this.countEl.hidden = false;
      this.countBadge.textContent = count.toLocaleString();
    } else {
      this.countEl.hidden = true;
    }
  }

  private chipEntries(): ChipEntry[] {
    const entries: ChipEntry[] = [];

    for (const facet of this.facets) {
      const values = this.active[facet.key] ?? [];
      for (const value of values) {
        const option = facet.options.find((o) => o.value === value);
        entries.push({ key: facet.key, value, label: `${facet.label}: ${option?.label ?? value}` });
      }
    }

    if (this.flag('date-range') && (this.startDate() || this.endDate())) {
      const start = this.startDate() || '…';
      const end = this.endDate() || '…';
      entries.push({ key: '__date__', value: '', label: `${start} → ${end}` });
    }

    return entries;
  }

  private hasActive(): boolean {
    return (
      (this.getAttribute('search') ?? '').length > 0 ||
      Object.values(this.active).some((values) => values.length > 0) ||
      (this.flag('date-range') && Boolean(this.startDate() || this.endDate()))
    );
  }

  private syncActive(): void {
    this.chipsEl.replaceChildren();
    const entries = this.chipEntries();
    const has = this.hasActive() || entries.length > 0;

    this.activeRow.hidden = !has;
    if (!has) return;

    const search = this.getAttribute('search') ?? '';
    if (search.length > 0) {
      const chip = this.makeChip(`Search: ${search}`, () => this.clearSearch());
      this.chipsEl.append(chip);
    }

    for (const entry of entries) {
      const chip = this.makeChip(entry.label, () => this.removeChip(entry));
      this.chipsEl.append(chip);
    }

    if (!prefersReducedMotion() && entries.length > 0) {
      const vars = filterChipVars();
      const chips = Array.from(this.chipsEl.children);
      gsap.fromTo(
        chips,
        { scale: vars.duration === 0.001 ? 1 : 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: vars.duration, ease: vars.ease, stagger: 0.02 },
      );
    }
  }

  private makeChip(label: string, onRemove: () => void): HTMLElement {
    const chip = document.createElement('fx-chip');
    chip.setAttribute('removable', '');
    chip.setAttribute('variant', 'accent');
    chip.textContent = label;
    chip.addEventListener('fx-remove', (event) => {
      event.stopPropagation();
      onRemove();
    });
    return chip;
  }

  private emit(): void {
    const filters: ActiveMap = {};
    for (const [key, values] of Object.entries(this.active)) {
      if (values.length > 0) filters[key] = [...values];
    }

    this.dispatchEvent(
      new CustomEvent('fx-filter-change', {
        detail: {
          search: this.getAttribute('search') ?? '',
          filters,
          startDate: this.flag('date-range') ? this.startDate() : '',
          endDate: this.flag('date-range') ? this.endDate() : '',
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onSearch = (): void => {
    const value =
      (this.searchEl as unknown as { value?: string }).value ?? this.getAttribute('search') ?? '';
    if (value === (this.getAttribute('search') ?? '')) return;
    setAttr(this, 'search', value);
    this.emit();
  };

  private onFacetChange(_key: string, event: Event): void {
    const detail = (event as CustomEvent<{ values: string[] }>).detail;
    if (!detail) return;
    this.active[_key] = detail.values;
    setAttr(this, 'active-filters', JSON.stringify(this.active));
    this.emit();
  }

  private onDateChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ startDate?: string; endDate?: string }>).detail;
    if (!detail) return;
    setAttr(this, 'data-start', detail.startDate ?? '');
    setAttr(this, 'data-end', detail.endDate ?? '');
    this.emit();
  };

  private clearSearch(): void {
    setAttr(this, 'search', '');
    playTick();
    this.emit();
  }

  private removeChip(entry: ChipEntry): void {
    if (entry.key === '__date__') {
      this.removeAttribute('data-start');
      this.removeAttribute('data-end');
      if (this.datePicker) {
        this.datePicker.removeAttribute('start-date');
        this.datePicker.removeAttribute('end-date');
      }
    } else {
      const next = (this.active[entry.key] ?? []).filter((value) => value !== entry.value);
      if (next.length > 0) this.active[entry.key] = next;
      else delete this.active[entry.key];
      setAttr(this, 'active-filters', JSON.stringify(this.active));
    }
    playTick();
    this.emit();
  }

  private onClearAll = (): void => {
    this.removeAttribute('search');
    this.removeAttribute('active-filters');
    this.removeAttribute('data-start');
    this.removeAttribute('data-end');
    if (this.datePicker) {
      this.datePicker.removeAttribute('start-date');
      this.datePicker.removeAttribute('end-date');
    }
    playTick();
    this.sync();
    this.emit();
  };
}

if (!customElements.get('fx-filter-bar')) {
  customElements.define('fx-filter-bar', FxFilterBar);
}
