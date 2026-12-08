import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { CALENDAR_MOTION, calendarGlideVars, prefersReducedMotion } from '../tokens/motion';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';

type CalendarMode = 'single' | 'range';

const MODES: readonly CalendarMode[] = ['single', 'range'];

const WEEKDAYS_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAYS_SUN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const pad = (value: number): string => String(value).padStart(2, '0');

const isoOf = (year: number, month: number, day: number): string =>
  `${year}-${pad(month + 1)}-${pad(day)}`;

const parseIso = (raw: string | null): { year: number; month: number; day: number } | null => {
  if (!raw) return null;
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (!Number.isFinite(year) || month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
};

const daysInMonth = (year: number, month: number): number =>
  new Date(year, month + 1, 0).getDate();

const compareIso = (a: string, b: string): number => a.localeCompare(b);

const styles = `
  :host {
    display: inline-block;
    width: 100%;
    max-width: 320px;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .calendar {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    padding: 12px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .month-label {
    flex: 1;
    text-align: center;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    color: var(--fx-ink, #f7f8f8);
  }

  .weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
  }

  .weekday {
    display: grid;
    place-items: center;
    height: 24px;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
    color: var(--fx-ink-muted, #8a8f98);
    user-select: none;
  }

  .viewport {
    position: relative;
    overflow: hidden;
  }

  .grid {
    position: relative;
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
    will-change: transform, opacity;
  }

  /* The range bridge is a CSS fill that spans contiguous selected days. Both
     the committed range and the hover preview set it, so it stays frame-tight. */
  .cell {
    position: relative;
    display: grid;
    place-items: center;
    height: 34px;
    border-radius: var(--fx-radius-sm, 6px);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    color: var(--fx-ink, #f7f8f8);
    cursor: pointer;
    user-select: none;
    z-index: 1;
    transition: background-color 120ms ease, color 120ms ease;
  }

  .cell::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--fx-highlight, rgba(255, 255, 255, 0.06));
    opacity: 0;
    pointer-events: none;
  }

  .cell[data-bridge]::before {
    opacity: 1;
    background: color-mix(in srgb, var(--fx-accent) 16%, transparent);
  }

  .cell[data-bridge="start"]::before {
    border-radius: var(--fx-radius-sm, 6px) 0 0 var(--fx-radius-sm, 6px);
    left: 50%;
    right: 0;
    transform: translateX(-50%);
  }

  .cell[data-bridge="end"]::before {
    border-radius: 0 var(--fx-radius-sm, 6px) var(--fx-radius-sm, 6px) 0;
    left: 0;
    right: 50%;
    transform: translateX(50%);
  }

  .cell[data-bridge="middle"]::before {
    border-radius: 0;
  }

  .cell:hover:not([aria-disabled="true"]):not([aria-selected="true"]) {
    background: var(--fx-highlight, rgba(255, 255, 255, 0.06));
  }

  .cell:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
    position: relative;
    z-index: 1;
  }

  .cell[aria-selected="true"] {
    background: var(--fx-accent, #5e6ad2);
    color: var(--fx-on-accent, #fff);
    font-weight: var(--fx-weight-semibold, 600);
  }

  .cell[data-edge="start"] {
    border-radius: var(--fx-radius-sm, 6px) 4px 4px var(--fx-radius-sm, 6px);
  }

  .cell[data-edge="end"] {
    border-radius: 4px var(--fx-radius-sm, 6px) var(--fx-radius-sm, 6px) 4px;
  }

  .cell[data-outside] {
    color: var(--fx-ink-muted);
    font-style: italic;
    font-weight: var(--fx-weight-regular, 400);
    background: color-mix(in srgb, var(--fx-surface-hover) 45%, transparent);
  }

  .cell[aria-disabled="true"] {
    color: color-mix(in srgb, var(--fx-ink-muted) 45%, transparent);
    cursor: not-allowed;
    text-decoration: line-through;
    text-decoration-color: color-mix(in srgb, var(--fx-ink-muted) 40%, transparent);
  }

  .cell[data-today]::after {
    content: "";
    position: absolute;
    bottom: 4px;
    left: 50%;
    width: 4px;
    height: 4px;
    margin-left: -2px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent, #5e6ad2);
  }

  .cell[aria-selected="true"][data-today]::after {
    background: var(--fx-on-accent, #fff);
  }

  @media (prefers-reduced-motion: reduce) {
    .cell {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <div class="calendar" part="calendar">
    <div class="head" part="head">
      <fx-icon-button class="prev" part="prev" variant="ghost" size="sm" shape="circle" label="Previous month">
        <fx-icon name="chevron-left" size="sm"></fx-icon>
      </fx-icon-button>
      <span class="month-label" part="month-label" aria-live="polite"></span>
      <fx-icon-button class="next" part="next" variant="ghost" size="sm" shape="circle" label="Next month">
        <fx-icon name="chevron-right" size="sm"></fx-icon>
      </fx-icon-button>
    </div>
    <div class="weekdays" part="weekdays" role="presentation"></div>
    <div class="viewport" part="viewport">
      <div class="grid" part="grid" role="grid"></div>
    </div>
  </div>
`;

interface DayRef {
  iso: string;
  day: number;
  inMonth: boolean;
  disabled: boolean;
}

export class FxCalendar extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'mode',
      'value',
      'start-date',
      'end-date',
      'min',
      'max',
      'month',
      'week-starts-on',
    ];
  }

  private monthLabel!: HTMLSpanElement;
  private weekdays!: HTMLDivElement;
  private grid!: HTMLDivElement;
  private prevButton!: HTMLElement;
  private nextButton!: HTMLElement;

  private viewYear = new Date().getFullYear();
  private viewMonth = new Date().getMonth();
  private days: DayRef[] = [];
  private cellNodes: HTMLDivElement[] = [];
  private focusDay = 1;
  private hoverIso: string | null = null;
  private lastViewKey = '';
  private structureKey = '';
  private pendingDirection = 1;
  private didInit = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.monthLabel = this.query<HTMLSpanElement>('.month-label');
    this.weekdays = this.query<HTMLDivElement>('.weekdays');
    this.grid = this.query<HTMLDivElement>('.grid');
    this.prevButton = this.query<HTMLElement>('.prev');
    this.nextButton = this.query<HTMLElement>('.next');

    this.prevButton.addEventListener('click', () => this.stepMonth(-1));
    this.nextButton.addEventListener('click', () => this.stepMonth(1));
    this.grid.addEventListener('keydown', this.onKeyDown);
    this.grid.addEventListener('click', this.onClick);
    this.grid.addEventListener('pointerover', this.onPointerOver);
    this.grid.addEventListener('pointerleave', this.onPointerLeave);
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    setAttr(this, 'value', next);
  }

  private mode(): CalendarMode {
    const raw = this.getAttribute('mode');
    return MODES.includes(raw as CalendarMode) ? (raw as CalendarMode) : 'single';
  }

  private weekStart(): number {
    return this.getAttribute('week-starts-on') === '0' ? 0 : 1;
  }

  private todayIso(): string {
    const now = new Date();
    return isoOf(now.getFullYear(), now.getMonth(), now.getDate());
  }

  private minIso(): string | null {
    return parseIso(this.getAttribute('min')) ? this.getAttribute('min')!.slice(0, 10) : null;
  }

  private maxIso(): string | null {
    return parseIso(this.getAttribute('max')) ? this.getAttribute('max')!.slice(0, 10) : null;
  }

  private isDisabledDay(iso: string): boolean {
    const min = this.minIso();
    const max = this.maxIso();
    if (min && compareIso(iso, min) < 0) return true;
    if (max && compareIso(iso, max) > 0) return true;
    return false;
  }

  private anchors(): { value: string; start: string; end: string } {
    const value = parseIso(this.getAttribute('value'))
      ? this.getAttribute('value')!.slice(0, 10)
      : '';
    const startRaw = this.getAttribute('start-date');
    const endRaw = this.getAttribute('end-date');
    const start = parseIso(startRaw) ? startRaw!.slice(0, 10) : '';
    const end = parseIso(endRaw) ? endRaw!.slice(0, 10) : '';
    return { value, start, end };
  }

  /** Resolve the view anchor from `month` → selection → today. */
  private resolveView(): void {
    const month = this.getAttribute('month');
    const monthMatch = month?.match(/^(\d{4})-(\d{2})$/);
    if (monthMatch) {
      this.viewYear = Number(monthMatch[1]);
      this.viewMonth = Number(monthMatch[2]) - 1;
      return;
    }

    const { value, start, end } = this.anchors();
    const anchor = start || value || end;
    const parsed = parseIso(anchor);
    if (parsed) {
      this.viewYear = parsed.year;
      this.viewMonth = parsed.month;
      return;
    }

    if (this.lastViewKey === '') {
      const now = new Date();
      this.viewYear = now.getFullYear();
      this.viewMonth = now.getMonth();
    }
  }

  protected sync(): void {
    if (!this.grid) return;

    const monthAttribute = this.getAttribute('month');
    if (monthAttribute) {
      this.resolveView();
    } else if (!this.didInit) {
      this.resolveView();
    }

    if (!this.didInit) this.focusDay = this.resolveInitialFocus();

    this.renderWeekdays();

    // A selection / bounds update must repaint in place: rebuilding the cells
    // would destroy the node the user's focus sits on (Enter would then land on
    // a detached element). Only rebuild when the grid's structure changes.
    const key = this.buildStructureKey();
    if (this.didInit && key === this.structureKey) {
      this.paintSelection();
      this.setRoving(this.clampFocusDay());
      return;
    }

    this.render();
    this.didInit = true;
  }

  private buildStructureKey(): string {
    return [
      this.viewYear,
      this.viewMonth,
      this.weekStart(),
      this.minIso() ?? '',
      this.maxIso() ?? '',
    ].join('|');
  }

  private renderWeekdays(): void {
    const labels = this.weekStart() === 0 ? WEEKDAYS_SUN : WEEKDAYS_MON;
    this.weekdays.replaceChildren();
    for (const label of labels) {
      const cell = document.createElement('div');
      cell.className = 'weekday';
      cell.setAttribute('role', 'columnheader');
      cell.textContent = label;
      this.weekdays.append(cell);
    }
  }

  private buildDays(): DayRef[] {
    const weekStart = this.weekStart();
    const firstOfMonth = new Date(this.viewYear, this.viewMonth, 1);
    const firstWeekday = (firstOfMonth.getDay() - weekStart + 7) % 7;
    const total = daysInMonth(this.viewYear, this.viewMonth);
    const prevTotal = daysInMonth(this.viewYear, this.viewMonth - 1);

    const days: DayRef[] = [];

    for (let i = firstWeekday - 1; i >= 0; i -= 1) {
      const day = prevTotal - i;
      const date = new Date(this.viewYear, this.viewMonth - 1, day);
      const iso = isoOf(date.getFullYear(), date.getMonth(), date.getDate());
      days.push({ iso, day, inMonth: false, disabled: this.isDisabledDay(iso) });
    }

    for (let day = 1; day <= total; day += 1) {
      const iso = isoOf(this.viewYear, this.viewMonth, day);
      days.push({ iso, day, inMonth: true, disabled: this.isDisabledDay(iso) });
    }

    let nextDay = 1;
    while (days.length % 7 !== 0) {
      const date = new Date(this.viewYear, this.viewMonth + 1, nextDay);
      const iso = isoOf(date.getFullYear(), date.getMonth(), date.getDate());
      days.push({ iso, day: nextDay, inMonth: false, disabled: this.isDisabledDay(iso) });
      nextDay += 1;
    }

    return days;
  }

  private render(): void {
    this.days = this.buildDays();
    this.monthLabel.textContent = `${MONTHS[this.viewMonth]} ${this.viewYear}`;

    const min = this.minIso();
    const max = this.maxIso();
    this.prevButton.toggleAttribute('disabled', Boolean(min) && this.monthBeforeMin());
    this.nextButton.toggleAttribute('disabled', Boolean(max) && this.monthAfterMax());

    this.grid.replaceChildren();
    this.cellNodes = [];

    const viewKey = `${this.viewYear}-${this.viewMonth}`;
    const animate = this.didInit && viewKey !== this.lastViewKey;
    this.lastViewKey = viewKey;
    this.structureKey = this.buildStructureKey();

    for (const day of this.days) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.setAttribute('role', 'gridcell');
      cell.dataset.iso = day.iso;
      cell.textContent = String(day.day);
      if (!day.inMonth) cell.setAttribute('data-outside', '');
      if (day.iso === this.todayIso()) cell.setAttribute('data-today', '');
      if (day.disabled) cell.setAttribute('aria-disabled', 'true');

      this.grid.append(cell);
      this.cellNodes.push(cell);
    }

    this.paintSelection();
    this.setRoving(this.clampFocusDay());

    if (animate && !prefersReducedMotion()) {
      const vars = calendarGlideVars();
      const from = this.pendingDirection >= 0 ? CALENDAR_MOTION.glideDistance : -CALENDAR_MOTION.glideDistance;
      gsap.fromTo(
        this.grid,
        { x: from, opacity: CALENDAR_MOTION.glideOpacityFrom },
        {
          x: 0,
          opacity: 1,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
        },
      );
    }
  }

  private monthBeforeMin(): boolean {
    const min = parseIso(this.minIso());
    if (!min) return false;
    return (
      this.viewYear < min.year ||
      (this.viewYear === min.year && this.viewMonth <= min.month)
    );
  }

  private monthAfterMax(): boolean {
    const max = parseIso(this.maxIso());
    if (!max) return false;
    return (
      this.viewYear > max.year ||
      (this.viewYear === max.year && this.viewMonth >= max.month)
    );
  }

  private paintSelection(): void {
    const mode = this.mode();
    const { value, start, end } = this.anchors();
    const previewEnd =
      mode === 'range' && start && !end && this.hoverIso ? this.hoverIso : end;

    let rangeStart = start;
    let rangeEnd = previewEnd;
    if (mode === 'range' && rangeStart && rangeEnd && compareIso(rangeStart, rangeEnd) > 0) {
      [rangeStart, rangeEnd] = [rangeEnd, rangeStart];
    }

    const singleDayRange = Boolean(rangeStart && rangeEnd && rangeStart === rangeEnd);

    for (const cell of this.cellNodes) {
      const iso = cell.dataset.iso ?? '';
      cell.removeAttribute('aria-selected');
      cell.removeAttribute('data-bridge');
      cell.removeAttribute('data-edge');
      cell.removeAttribute('tabindex');

      if (mode === 'single') {
        if (value && iso === value) {
          cell.setAttribute('aria-selected', 'true');
          cell.setAttribute('data-edge', 'start');
        }
        continue;
      }

      const isStart = Boolean(rangeStart && iso === rangeStart);
      const isEnd = Boolean(rangeEnd && iso === rangeEnd);
      if (isStart || isEnd) cell.setAttribute('aria-selected', 'true');

      if (!rangeStart || !rangeEnd || singleDayRange) continue;
      if (compareIso(iso, rangeStart) < 0 || compareIso(iso, rangeEnd) > 0) continue;

      if (iso === rangeStart) {
        cell.setAttribute('data-bridge', 'start');
        cell.setAttribute('data-edge', 'start');
      } else if (iso === rangeEnd) {
        cell.setAttribute('data-bridge', 'end');
        cell.setAttribute('data-edge', 'end');
      } else {
        cell.setAttribute('data-bridge', 'middle');
      }
    }
  }

  private resolveInitialFocus(): number {
    const { value, start } = this.anchors();
    const anchor = parseIso(start || value);
    if (anchor && anchor.year === this.viewYear && anchor.month === this.viewMonth) {
      return anchor.day;
    }
    const now = new Date();
    if (now.getFullYear() === this.viewYear && now.getMonth() === this.viewMonth) {
      return now.getDate();
    }
    return 1;
  }

  private clampFocusDay(): number {
    const total = daysInMonth(this.viewYear, this.viewMonth);
    this.focusDay = Math.max(1, Math.min(total, this.focusDay || 1));
    return this.focusDay;
  }

  private cellForDay(day: number): HTMLDivElement | undefined {
    const iso = isoOf(this.viewYear, this.viewMonth, day);
    return this.cellNodes.find((cell) => cell.dataset.iso === iso);
  }

  private setRoving(day: number): void {
    for (const cell of this.cellNodes) cell.tabIndex = -1;
    const target = this.cellForDay(day);
    if (target) target.tabIndex = 0;
  }

  private focusCell(day: number): void {
    this.focusDay = day;
    this.setRoving(day);
    this.cellForDay(day)?.focus({ preventScroll: true });
  }

  private moveFocus(delta: number): void {
    const target = new Date(this.viewYear, this.viewMonth, this.focusDay + delta);
    this.goToDate(target, delta > 0 ? 1 : -1);
  }

  private goToDate(date: Date, direction: number): void {
    const sameMonth = date.getFullYear() === this.viewYear && date.getMonth() === this.viewMonth;
    this.focusDay = date.getDate();

    if (!sameMonth) {
      this.viewYear = date.getFullYear();
      this.viewMonth = date.getMonth();
      this.pendingDirection = direction;
      this.render();
    }

    this.focusCell(date.getDate());
  }

  private stepMonth(delta: number): void {
    this.pendingDirection = delta;
    const target = new Date(this.viewYear, this.viewMonth + delta, 1);
    this.viewYear = target.getFullYear();
    this.viewMonth = target.getMonth();
    this.render();
    this.focusCell(Math.min(this.focusDay, daysInMonth(this.viewYear, this.viewMonth)));
  }

  private selectIso(iso: string): void {
    if (this.isDisabledDay(iso)) return;

    if (this.mode() === 'single') {
      setAttr(this, 'value', iso);
      this.emitSingle(iso);
      playTick();
      return;
    }

    const { start, end } = this.anchors();
    if (!start || (start && end)) {
      setAttr(this, 'start-date', iso);
      setAttr(this, 'end-date', '');
      this.hoverIso = iso;
      this.paintSelection();
      playTick();
      // A fresh anchor is still a meaningful state change for range consumers.
      this.emitRange(iso, '');
      return;
    }

    if (compareIso(iso, start) < 0) {
      setAttr(this, 'start-date', iso);
      setAttr(this, 'end-date', start);
      playTick();
      this.emitRange(iso, start);
      return;
    }

    setAttr(this, 'end-date', iso);
    this.hoverIso = null;
    playTick();
    this.emitRange(start, iso);
  }

  private emitSingle(iso: string): void {
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: iso },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private emitRange(startDate: string, endDate: string): void {
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { startDate, endDate },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    const cell = (event.target as HTMLElement | null)?.closest<HTMLDivElement>('.cell');
    if (!cell) return;

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        this.moveFocus(-1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.moveFocus(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveFocus(-7);
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.moveFocus(7);
        break;
      case 'Home': {
        event.preventDefault();
        const weekday = new Date(this.viewYear, this.viewMonth, this.focusDay).getDay();
        const offset = (weekday - this.weekStart() + 7) % 7;
        this.focusCell(Math.max(1, this.focusDay - offset));
        break;
      }
      case 'End': {
        event.preventDefault();
        const weekday = new Date(this.viewYear, this.viewMonth, this.focusDay).getDay();
        const offset = (weekday - this.weekStart() + 7) % 7;
        const total = daysInMonth(this.viewYear, this.viewMonth);
        this.focusCell(Math.min(total, this.focusDay + (6 - offset)));
        break;
      }
      case 'PageUp':
        event.preventDefault();
        if (event.shiftKey) this.stepYear(-1);
        else this.stepMonth(-1);
        break;
      case 'PageDown':
        event.preventDefault();
        if (event.shiftKey) this.stepYear(1);
        else this.stepMonth(1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.selectIso(cell.dataset.iso ?? '');
        break;
      default:
        break;
    }
  };

  private stepYear(delta: number): void {
    this.viewYear += delta;
    this.render();
    this.focusCell(Math.min(this.focusDay, daysInMonth(this.viewYear, this.viewMonth)));
  }

  private onClick = (event: MouseEvent): void => {
    const cell = (event.target as HTMLElement | null)?.closest<HTMLDivElement>('.cell');
    if (!cell) return;
    const iso = cell.dataset.iso ?? '';
    if (!iso) return;

    const parsed = parseIso(iso);
    if (parsed) {
      this.viewYear = parsed.year;
      this.viewMonth = parsed.month;
      this.focusDay = parsed.day;
      // Clicking a trailing/leading day jumps the grid to its month first so
      // selection and the visible month never disagree.
      if (cell.hasAttribute('data-outside')) {
        this.pendingDirection = 0;
        this.render();
      }
    }

    this.focusCell(this.focusDay);
    this.selectIso(iso);
  };

  private onPointerOver = (event: PointerEvent): void => {
    if (this.mode() !== 'range') return;
    const { start, end } = this.anchors();
    if (!start || end) return;

    const cell = (event.target as HTMLElement | null)?.closest<HTMLDivElement>('.cell');
    const iso = cell?.dataset.iso ?? null;
    if (iso === this.hoverIso) return;
    this.hoverIso = iso;
    this.paintSelection();
  };

  private onPointerLeave = (): void => {
    if (!this.hoverIso) return;
    this.hoverIso = null;
    this.paintSelection();
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.grid);
  }
}

if (!customElements.get('fx-calendar')) {
  customElements.define('fx-calendar', FxCalendar);
}
