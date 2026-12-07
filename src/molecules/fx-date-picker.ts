import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid, setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import {
  DATE_PICKER_MOTION,
  datePickerExitVars,
  datePickerRevealVars,
  prefersReducedMotion,
} from '../tokens/motion';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';
import './fx-calendar';

type DatePickerMode = 'single' | 'range';

export interface DatePickerPreset {
  id: string;
  label: string;
  days?: number;
  start?: string;
  end?: string;
}

const MODES: readonly DatePickerMode[] = ['single', 'range'];

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const pad = (value: number): string => String(value).padStart(2, '0');

const isoOf = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseIso = (raw: string | null): Date | null => {
  if (!raw) return null;
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (raw: string | null): string => {
  const date = parseIso(raw);
  if (!date) return '';
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};

const formatRange = (startRaw: string, endRaw: string): string => {
  const start = parseIso(startRaw);
  const end = parseIso(endRaw);
  if (!start) return '';
  if (!end) return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()}, ${start.getFullYear()} – …`;

  if (start.getFullYear() === end.getFullYear()) {
    return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()} – ${MONTHS_SHORT[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;
  }
  return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()}, ${start.getFullYear()} – ${MONTHS_SHORT[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;
};

const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
    ? CSS.supports('top: anchor(bottom)') && CSS.supports('position-anchor: --x')
    : false;

const deepActiveElement = (): HTMLElement | null => {
  if (typeof document === 'undefined') return null;
  let active: Element | null = document.activeElement;
  while (active && active.shadowRoot && active.shadowRoot.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active instanceof HTMLElement ? active : null;
};

const BUILTIN_PRESETS: readonly DatePickerPreset[] = [
  { id: 'last-7', label: 'Last 7 days', days: 7 },
  { id: 'last-30', label: 'Last 30 days', days: 30 },
  { id: 'last-90', label: 'Last 90 days', days: 90 },
  { id: 'this-month', label: 'This month' },
];

const resolvePresetRange = (preset: DatePickerPreset): { start: string; end: string } => {
  if (preset.start && preset.end) {
    return { start: preset.start, end: preset.end };
  }
  const now = new Date();
  if (preset.id === 'this-month') {
    return {
      start: isoOf(new Date(now.getFullYear(), now.getMonth(), 1)),
      end: isoOf(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
    };
  }
  const days = Math.max(1, preset.days ?? 7);
  const start = new Date(now);
  start.setDate(now.getDate() - (days - 1));
  return { start: isoOf(start), end: isoOf(now) };
};

const normalizePresets = (input: unknown): DatePickerPreset[] => {
  if (!Array.isArray(input)) return [];
  return input.flatMap((entry): DatePickerPreset[] => {
    if (!entry || typeof entry !== 'object') return [];
    const candidate = entry as Partial<DatePickerPreset>;
    if (typeof candidate.id !== 'string' || typeof candidate.label !== 'string') return [];
    return [
      {
        id: candidate.id,
        label: candidate.label,
        days: typeof candidate.days === 'number' ? candidate.days : undefined,
        start: typeof candidate.start === 'string' ? candidate.start : undefined,
        end: typeof candidate.end === 'string' ? candidate.end : undefined,
      },
    ];
  });
};

const styles = `
  :host {
    display: inline-block;
    position: relative;
    width: 100%;
    max-width: 320px;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted, #8a8f98);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .label:empty {
    display: none;
  }

  .control {
    position: relative;
    width: 100%;
  }

  .trigger {
    anchor-name: --fx-date-picker-anchor;
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 38px;
    padding: 0 34px 0 12px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      border-color 160ms ease,
      box-shadow 160ms ease,
      background-color 160ms ease;
  }

  .trigger:hover:not(:disabled) {
    background: var(--fx-surface-hover, #1a1c20);
  }

  .trigger:focus-visible {
    outline: none;
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .trigger[aria-expanded="true"] {
    border-color: var(--fx-accent);
  }

  .trigger:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .trigger-icon {
    flex: none;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .readout {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  .readout[data-placeholder] {
    color: var(--fx-ink-muted, #8a8f98);
  }

  .clear {
    position: absolute;
    top: 50%;
    right: 8px;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: var(--fx-radius-pill, 999px);
    color: var(--fx-ink-muted, #8a8f98);
    cursor: pointer;
  }

  .clear:hover {
    background: var(--fx-highlight, rgba(255, 255, 255, 0.06));
    color: var(--fx-ink, #f7f8f8);
  }

  .clear:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  /* Top-layer panel. Base rule stays display:none so the UA's closed popover
     state is preserved; the flex row only applies once the popover is open. */
  .panel {
    position: fixed;
    inset: auto;
    margin: 0;
    display: none;
    gap: 0;
    max-width: calc(100vw - 16px);
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    transform-origin: top left;
    will-change: transform, opacity;
    overflow: hidden;
  }

  .panel:popover-open,
  .panel[data-open] {
    display: flex;
  }

  .panel::backdrop {
    background: transparent;
  }

  .panel[data-placement="top"] {
    transform-origin: bottom left;
  }

  @supports (top: anchor(bottom)) {
    .panel {
      position-anchor: --fx-date-picker-anchor;
      top: anchor(bottom);
      left: anchor(left);
      margin-block-start: 6px;
      position-try-fallbacks: flip-block;
    }

    .panel[data-placement="top"] {
      top: auto;
      bottom: anchor(top);
      margin-block-start: 0;
      margin-block-end: 6px;
    }
  }

  .presets {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px;
    border-right: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
    background: color-mix(in srgb, var(--fx-surface-hover) 60%, transparent);
  }

  .preset {
    padding: 7px 12px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted, #8a8f98);
    font: inherit;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .preset:hover:not(:disabled) {
    background: var(--fx-surface-hover, #1a1c20);
    color: var(--fx-ink, #f7f8f8);
  }

  .preset[data-active] {
    color: var(--fx-accent-text, var(--fx-accent));
    background: var(--fx-accent-subtle, color-mix(in srgb, var(--fx-accent) 14%, transparent));
  }

  .preset:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .preset:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px;
    min-width: 0;
  }

  .body fx-calendar {
    max-width: 288px;
    width: 100%;
  }

  .time-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 4px 2px;
    border-top: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  .time-row label {
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .time-input {
    width: 42px;
    height: 28px;
    padding: 0 6px;
    border-radius: var(--fx-radius-sm, 6px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    text-align: center;
  }

  .time-input:focus-visible {
    outline: none;
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .time-sep {
    color: var(--fx-ink-muted, #8a8f98);
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px;
    border-top: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  .footer-btn {
    padding: 6px 12px;
    border-radius: var(--fx-radius-sm, 6px);
    font: inherit;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .footer-btn.clear-btn {
    color: var(--fx-ink-muted, #8a8f98);
  }

  .footer-btn.clear-btn:hover:not(:disabled) {
    background: var(--fx-surface-hover, #1a1c20);
    color: var(--fx-ink, #f7f8f8);
  }

  .footer-btn.apply-btn {
    background: var(--fx-accent, #5e6ad2);
    color: var(--fx-on-accent, #fff);
  }

  .footer-btn.apply-btn:hover:not(:disabled) {
    background: color-mix(in srgb, var(--fx-accent) 88%, var(--fx-ink) 4%);
  }

  .footer-btn:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .footer-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @media (max-width: 639px) {
    .trigger {
      min-height: 44px;
    }

    .panel:popover-open,
    .panel[data-open] {
      flex-direction: column;
      max-height: min(85dvh, 560px);
      overflow-y: auto;
    }

    .presets {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 6px;
      border-right: 0;
      border-bottom: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
    }

    .preset {
      min-height: 44px;
      display: inline-flex;
      align-items: center;
      padding: 8px 12px;
    }

    .footer-btn {
      min-height: 44px;
      padding: 8px 14px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trigger,
    .preset,
    .footer-btn {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <div class="field" part="field">
    <span class="label" part="label"></span>
    <div class="control" part="control">
      <button class="trigger" part="trigger" type="button" aria-haspopup="dialog" aria-expanded="false">
        <fx-icon class="trigger-icon" part="trigger-icon" name="calendar" size="sm"></fx-icon>
        <span class="readout" part="readout"></span>
      </button>
      <span class="clear" part="clear" role="button" tabindex="0" aria-label="Clear date" hidden>
        <fx-icon name="close" size="xs"></fx-icon>
      </span>
    </div>
  </div>
  <div class="panel" part="panel" popover="auto" role="dialog">
    <div class="presets" part="presets" hidden></div>
    <div class="body" part="body">
      <fx-calendar class="calendar" part="calendar"></fx-calendar>
      <div class="time-row" part="time-row" hidden>
        <label>Time</label>
        <input class="time-input hour" type="text" inputmode="numeric" maxlength="2" value="00" aria-label="Hour" />
        <span class="time-sep">:</span>
        <input class="time-input minute" type="text" inputmode="numeric" maxlength="2" value="00" aria-label="Minute" />
      </div>
      <div class="footer" part="footer">
        <button class="footer-btn clear-btn" type="button" part="clear-btn">Clear</button>
        <button class="footer-btn apply-btn" type="button" part="apply-btn">Apply</button>
      </div>
    </div>
  </div>
`;

export class FxDatePicker extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'label',
      'mode',
      'value',
      'start',
      'end',
      'start-date',
      'end-date',
      'min',
      'max',
      'placeholder',
      'presets',
      'show-time',
      'clearable',
      'disabled',
    ];
  }

  private labelEl!: HTMLSpanElement;
  private trigger!: HTMLButtonElement;
  private readout!: HTMLSpanElement;
  private clearButton!: HTMLSpanElement;
  private panel!: HTMLDivElement;
  private presetsEl!: HTMLDivElement;
  private calendar!: HTMLElement;
  private timeRow!: HTMLDivElement;
  private hourInput!: HTMLInputElement;
  private minuteInput!: HTMLInputElement;
  private clearBtn!: HTMLButtonElement;
  private applyBtn!: HTMLButtonElement;

  private open = false;
  private pendingStart = '';
  private pendingEnd = '';
  private pendingValue = '';
  private activePreset: string | null = null;
  private customPresets: DatePickerPreset[] | null = null;
  private previousFocus: HTMLElement | null = null;
  private readonly uid = nextUid('fx-date-picker');

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  private reconcilePreConnectProps(): void {
    const props = ['mode', 'value', 'start', 'end', 'presets'] as const;
    for (const prop of props) {
      if (Object.prototype.hasOwnProperty.call(this, prop)) {
        const val = (this as unknown as Record<string, unknown>)[prop];
        delete (this as unknown as Record<string, unknown>)[prop];
        (this as unknown as Record<string, unknown>)[prop] = val;
      }
    }
  }

  protected init(): void {
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.trigger = this.query<HTMLButtonElement>('.trigger');
    this.readout = this.query<HTMLSpanElement>('.readout');
    this.clearButton = this.query<HTMLSpanElement>('.clear');
    this.panel = this.query<HTMLDivElement>('.panel');
    this.presetsEl = this.query<HTMLDivElement>('.presets');
    this.calendar = this.query<HTMLElement>('.calendar');
    this.timeRow = this.query<HTMLDivElement>('.time-row');
    this.hourInput = this.query<HTMLInputElement>('.hour');
    this.minuteInput = this.query<HTMLInputElement>('.minute');
    this.clearBtn = this.query<HTMLButtonElement>('.clear-btn');
    this.applyBtn = this.query<HTMLButtonElement>('.apply-btn');

    this.panel.id = `${this.uid}-panel`;
    this.trigger.setAttribute('aria-controls', this.panel.id);

    this.trigger.addEventListener('click', this.onTriggerClick);
    this.trigger.addEventListener('keydown', this.onTriggerKeyDown);
    this.clearButton.addEventListener('click', this.onClear);
    this.clearButton.addEventListener('keydown', this.onClearKeyDown);
    this.panel.addEventListener('toggle', this.onToggle);
    this.panel.addEventListener('keydown', this.onPanelKeyDown);
    this.calendar.addEventListener('fx-change', this.onCalendarChange);
    this.clearBtn.addEventListener('click', this.onClear);
    this.applyBtn.addEventListener('click', this.onApply);
    this.hourInput.addEventListener('blur', this.onTimeCommit);
    this.minuteInput.addEventListener('blur', this.onTimeCommit);
    this.hourInput.addEventListener('keydown', this.onTimeKeyDown);
    this.minuteInput.addEventListener('keydown', this.onTimeKeyDown);

    this.reconcilePreConnectProps();
  }

  public get isOpen(): boolean {
    return this.open;
  }

  public get mode(): DatePickerMode {
    const raw = this.getAttribute('mode');
    return MODES.includes(raw as DatePickerMode) ? (raw as DatePickerMode) : 'single';
  }

  public set mode(next: DatePickerMode) {
    setAttr(this, 'mode', next);
  }

  public get start(): string {
    const explicit = this.getAttribute('start') ?? this.getAttribute('start-date');
    if (explicit) return explicit;
    if (this.mode === 'range') {
      const val = this.getAttribute('value') ?? '';
      if (val.includes('..')) return val.split('..')[0] ?? '';
    }
    return '';
  }

  public set start(next: string) {
    if (next) {
      setAttr(this, 'start', next);
      setAttr(this, 'start-date', next);
    } else {
      this.removeAttribute('start');
      this.removeAttribute('start-date');
    }
    this.syncRangeValueAttr();
  }

  public get end(): string {
    const explicit = this.getAttribute('end') ?? this.getAttribute('end-date');
    if (explicit) return explicit;
    if (this.mode === 'range') {
      const val = this.getAttribute('value') ?? '';
      if (val.includes('..')) return val.split('..')[1] ?? '';
    }
    return '';
  }

  public set end(next: string) {
    if (next) {
      setAttr(this, 'end', next);
      setAttr(this, 'end-date', next);
    } else {
      this.removeAttribute('end');
      this.removeAttribute('end-date');
    }
    this.syncRangeValueAttr();
  }

  public get value(): string {
    if (this.mode === 'range') {
      const s = this.start;
      const e = this.end;
      if (s && e) return `${s}..${e}`;
    }
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    if (this.mode === 'range' && next.includes('..')) {
      const [s, e] = next.split('..');
      if (s) {
        setAttr(this, 'start', s);
        setAttr(this, 'start-date', s);
      } else {
        this.removeAttribute('start');
        this.removeAttribute('start-date');
      }
      if (e) {
        setAttr(this, 'end', e);
        setAttr(this, 'end-date', e);
      } else {
        this.removeAttribute('end');
        this.removeAttribute('end-date');
      }
    }
    if (next) setAttr(this, 'value', next);
    else this.removeAttribute('value');
  }

  public get presets(): DatePickerPreset[] | boolean {
    if (this.customPresets) return this.customPresets;
    return this.hasPresets();
  }

  public set presets(next: DatePickerPreset[] | boolean) {
    if (Array.isArray(next)) {
      this.customPresets = normalizePresets(next);
      this.setAttribute('presets', '');
    } else {
      this.customPresets = null;
      if (next) this.setAttribute('presets', '');
      else this.removeAttribute('presets');
    }
    if (this.open) this.syncCalendar();
  }

  private syncRangeValueAttr(): void {
    if (this.mode !== 'range') return;
    const s = this.getAttribute('start') ?? this.getAttribute('start-date') ?? '';
    const e = this.getAttribute('end') ?? this.getAttribute('end-date') ?? '';
    if (s && e) setAttr(this, 'value', `${s}..${e}`);
    else if (this.hasAttribute('value') && (this.getAttribute('value') ?? '').includes('..')) {
      this.removeAttribute('value');
    }
  }

  private clearable(): boolean {
    return this.getAttribute('clearable') !== 'false';
  }

  private showTime(): boolean {
    return this.flag('show-time');
  }

  private hasPresets(): boolean {
    if (this.customPresets && this.customPresets.length > 0) return true;
    const attr = this.getAttribute('presets');
    if (attr === null || attr === 'false') return false;
    return true;
  }

  private resolvedPresets(): readonly DatePickerPreset[] {
    if (this.customPresets && this.customPresets.length > 0) {
      return this.customPresets;
    }
    const attr = this.getAttribute('presets');
    if (attr && attr.trim().startsWith('[')) {
      try {
        const parsed = normalizePresets(JSON.parse(attr));
        if (parsed.length > 0) return parsed;
      } catch {
        // Fallback to built-in presets.
      }
    }
    return BUILTIN_PRESETS;
  }

  protected sync(): void {
    if (!this.trigger) return;

    const label = this.getAttribute('label') ?? '';
    const disabled = this.flag('disabled');
    const mode = this.mode;

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;
    if (label) this.trigger.setAttribute('aria-labelledby', this.labelEl.id);
    else this.trigger.removeAttribute('aria-labelledby');

    this.trigger.disabled = disabled;

    const hasValue =
      mode === 'range'
        ? Boolean(this.start)
        : Boolean(this.getAttribute('value'));
    this.clearButton.hidden = !this.clearable() || !hasValue || disabled;

    this.renderReadout();

    if (!this.open) return;

    this.syncCalendar();
  }

  private renderReadout(): void {
    const mode = this.mode;
    const placeholder =
      this.getAttribute('placeholder') ?? (mode === 'range' ? 'Select dates' : 'Select date');

    if (mode === 'range') {
      const formatted = formatRange(this.start, this.end);
      if (formatted) {
        this.readout.textContent = formatted;
        this.readout.removeAttribute('data-placeholder');
      } else {
        this.readout.textContent = placeholder;
        this.readout.setAttribute('data-placeholder', '');
      }
      return;
    }

    const value = formatDate(this.getAttribute('value'));
    if (value) {
      const suffix = this.showTime()
        ? ` · ${this.hourInput.value}:${this.minuteInput.value}`
        : '';
      this.readout.textContent = `${value}${suffix}`;
      this.readout.removeAttribute('data-placeholder');
    } else {
      this.readout.textContent = placeholder;
      this.readout.setAttribute('data-placeholder', '');
    }
  }

  private syncCalendar(): void {
    const mode = this.mode;
    this.calendar.setAttribute('mode', mode);

    const min = this.getAttribute('min');
    const max = this.getAttribute('max');
    if (min) this.calendar.setAttribute('min', min);
    else this.calendar.removeAttribute('min');
    if (max) this.calendar.setAttribute('max', max);
    else this.calendar.removeAttribute('max');

    if (mode === 'range') {
      if (this.pendingStart) this.calendar.setAttribute('start-date', this.pendingStart);
      else this.calendar.removeAttribute('start-date');
      if (this.pendingEnd) this.calendar.setAttribute('end-date', this.pendingEnd);
      else this.calendar.removeAttribute('end-date');
      this.calendar.removeAttribute('value');
    } else {
      if (this.pendingValue) this.calendar.setAttribute('value', this.pendingValue);
      else this.calendar.removeAttribute('value');
      this.calendar.removeAttribute('start-date');
      this.calendar.removeAttribute('end-date');
    }

    this.timeRow.hidden = mode !== 'single' || !this.showTime();
    this.presetsEl.hidden = mode !== 'range' || !this.hasPresets();

    this.renderPresets();
    this.updateFooter();
  }

  private renderPresets(): void {
    this.presetsEl.replaceChildren();
    if (this.mode !== 'range' || !this.hasPresets()) return;

    for (const preset of this.resolvedPresets()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'preset';
      button.textContent = preset.label;
      button.dataset.key = preset.id;
      if (preset.id === this.activePreset) button.setAttribute('data-active', '');
      if (this.flag('disabled')) button.disabled = true;
      button.addEventListener('click', () => this.applyPreset(preset));
      this.presetsEl.append(button);
    }
  }

  private updateFooter(): void {
    const disabled = this.flag('disabled');
    const hasPending =
      this.mode === 'range'
        ? Boolean(this.pendingStart)
        : Boolean(this.pendingValue);

    this.applyBtn.disabled = disabled || !hasPending;
    this.clearBtn.disabled = disabled || !hasPending;
  }

  private snapshotPending(): void {
    this.pendingValue = this.getAttribute('value') ?? '';
    this.pendingStart = this.start;
    this.pendingEnd = this.end;
  }

  private show(): void {
    if (this.open || this.flag('disabled')) return;
    this.open = true;
    this.previousFocus = deepActiveElement();

    this.snapshotPending();
    this.activePreset = null;

    if (this.showTime() && this.pendingValue.length > 10) {
      const time = this.pendingValue.slice(11);
      const [hour, minute] = time.split(':');
      if (hour) this.hourInput.value = hour.padStart(2, '0');
      if (minute) this.minuteInput.value = minute.padStart(2, '0');
    }

    this.trigger.setAttribute('aria-expanded', 'true');

    gsap.killTweensOf(this.panel);
    gsap.set(this.panel, { clearProps: 'opacity,transform,translate,scale,rotate' });
    this.panel.removeAttribute('data-open');

    this.syncCalendar();

    if (typeof this.panel.showPopover === 'function') {
      try {
        if (!this.panel.matches(':popover-open')) this.panel.showPopover();
      } catch {
        this.panel.setAttribute('data-open', '');
      }
    } else {
      this.panel.setAttribute('data-open', '');
    }

    this.place();
    this.animateIn();
    this.focusFirstDay();
    playTick();
  }

  private focusFirstDay(): void {
    window.setTimeout(() => {
      const grid = this.calendar.shadowRoot?.querySelector<HTMLElement>('.cell[tabindex="0"]');
      grid?.focus({ preventScroll: true });
    }, 0);
  }

  private close(returnFocus = true): void {
    if (!this.open) return;
    this.open = false;
    this.trigger.setAttribute('aria-expanded', 'false');

    const restoreFocus = (): void => {
      if (!returnFocus) return;
      const target = this.previousFocus ?? this.trigger;
      this.previousFocus = null;
      if (target && target.isConnected) target.focus({ preventScroll: true });
    };

    if (prefersReducedMotion()) {
      this.finishHide();
      restoreFocus();
      return;
    }

    const vars = datePickerExitVars();
    gsap.killTweensOf(this.panel);
    gsap.to(this.panel, {
      opacity: 0,
      y: -DATE_PICKER_MOTION.revealTravel * 0.4,
      scale: DATE_PICKER_MOTION.scaleFrom,
      duration: vars.duration,
      ease: vars.ease,
      onComplete: () => {
        if (!this.open) this.finishHide();
        if (!this.open) restoreFocus();
      },
    });
  }

  private finishHide(): void {
    gsap.set(this.panel, { clearProps: 'all' });
    this.panel.removeAttribute('data-open');

    if (typeof this.panel.hidePopover === 'function' && this.panel.matches(':popover-open')) {
      try {
        this.panel.hidePopover();
      } catch {
        // Already dismissed by the UA.
      }
    }
  }

  private place(): void {
    if (supportsAnchorPositioning() && window.innerWidth >= 640) {
      this.panel.removeAttribute('style');
      return;
    }

    const rect = this.trigger.getBoundingClientRect();
    const panelRect = this.panel.getBoundingClientRect();
    const maxW = Math.max(240, window.innerWidth - 16);
    const width = Math.min(panelRect.width || 340, maxW);
    const height = panelRect.height || 380;
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < height + 12 && rect.top > spaceBelow;

    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    this.panel.style.left = `${Math.round(left)}px`;

    if (placeAbove) {
      this.panel.style.top = '';
      this.panel.style.bottom = `${Math.round(window.innerHeight - rect.top + 6)}px`;
      this.panel.dataset.placement = 'top';
    } else {
      this.panel.style.bottom = '';
      this.panel.style.top = `${Math.round(rect.bottom + 6)}px`;
      this.panel.dataset.placement = 'bottom';
    }
  }

  private animateIn(): void {
    const vars = datePickerRevealVars();

    if (prefersReducedMotion()) {
      gsap.set(this.panel, { opacity: 1, y: 0, scale: 1 });
      return;
    }

    const upward = this.panel.dataset.placement === 'top';
    const offset = DATE_PICKER_MOTION.revealTravel * (upward ? 1 : -1);

    gsap.fromTo(
      this.panel,
      { opacity: 0, y: offset, scale: DATE_PICKER_MOTION.scaleFrom },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
        clearProps: 'transform,opacity',
      },
    );
  }

  private emitChange(presetId?: string): void {
    const mode = this.mode;
    if (mode === 'range') {
      const start = this.start;
      const end = this.end;
      const value = start && end ? `${start}..${end}` : '';
      this.dispatchEvent(
        new CustomEvent('fx-range-change', {
          detail: { start, end, ...(presetId ? { presetId } : {}) },
          bubbles: true,
          composed: true,
        }),
      );
      this.dispatchEvent(
        new CustomEvent('fx-change', {
          detail: {
            startDate: start,
            endDate: end,
            start,
            end,
            value,
          },
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: this.getAttribute('value') ?? '' },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private commit(presetId?: string): void {
    const mode = this.mode;
    if (mode === 'range') {
      let s = this.pendingStart;
      let e = this.pendingEnd;
      if (s && e && s.localeCompare(e) > 0) {
        [s, e] = [e, s];
      }
      if (s) {
        setAttr(this, 'start', s);
        setAttr(this, 'start-date', s);
      } else {
        this.removeAttribute('start');
        this.removeAttribute('start-date');
      }
      if (e) {
        setAttr(this, 'end', e);
        setAttr(this, 'end-date', e);
      } else {
        this.removeAttribute('end');
        this.removeAttribute('end-date');
      }
      this.syncRangeValueAttr();
    } else {
      const time = this.showTime()
        ? `T${this.hourInput.value.padStart(2, '0')}:${this.minuteInput.value.padStart(2, '0')}`
        : '';
      setAttr(this, 'value', `${this.pendingValue}${time}`);
    }

    this.renderReadout();
    playTick();
    this.emitChange(presetId);
  }

  private applyPreset(preset: DatePickerPreset): void {
    const { start, end } = resolvePresetRange(preset);
    this.pendingStart = start;
    this.pendingEnd = end;
    this.activePreset = preset.id;
    this.syncCalendar();
    this.commit(preset.id);
    this.close();
  }

  private onCalendarChange = (event: Event): void => {
    const detail = (
      event as CustomEvent<{ value?: string; startDate?: string; endDate?: string }>
    ).detail;
    this.activePreset = null;

    if (this.mode === 'range') {
      this.pendingStart = detail.startDate ?? '';
      this.pendingEnd = detail.endDate ?? '';
      if (this.pendingEnd) {
        this.commit();
        this.close();
      }
      this.renderPresets();
      this.updateFooter();
      return;
    }

    this.pendingValue = detail.value ?? '';
    this.updateFooter();

    if (this.pendingValue) {
      this.commit();
      this.close();
    }
  };

  private onApply = (): void => {
    if (this.flag('disabled')) return;
    this.commit(this.activePreset ?? undefined);
    this.close();
  };

  private onClear = (): void => {
    if (this.flag('disabled')) return;

    if (this.mode === 'range') {
      this.pendingStart = '';
      this.pendingEnd = '';
      this.removeAttribute('start');
      this.removeAttribute('end');
      this.removeAttribute('start-date');
      this.removeAttribute('end-date');
      this.removeAttribute('value');
    } else {
      this.pendingValue = '';
      this.removeAttribute('value');
    }

    this.activePreset = null;
    this.renderReadout();
    if (this.open) this.syncCalendar();

    playTick();
    this.emitChange();
  };

  private onClearKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.onClear();
  };

  private onTimeCommit = (): void => {
    const normalize = (input: HTMLInputElement, max: number): void => {
      const value = Number(input.value);
      input.value = String(
        Number.isFinite(value) ? Math.max(0, Math.min(max, Math.round(value))) : 0,
      ).padStart(2, '0');
    };
    normalize(this.hourInput, 23);
    normalize(this.minuteInput, 59);
    this.renderReadout();
  };

  private onTimeKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.onTimeCommit();
    }
  };

  private onTriggerClick = (): void => {
    if (this.open) this.close();
    else this.show();
  };

  private onTriggerKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.open) this.show();
    }
  };

  private onPanelKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.close();
  };

  private onToggle = (event: Event): void => {
    const toggle = event as Event & { newState?: string };
    if (toggle.newState !== 'closed' || !this.open) return;

    this.open = false;
    this.trigger.setAttribute('aria-expanded', 'false');
    gsap.set(this.panel, { clearProps: 'all' });
    this.panel.removeAttribute('data-open');
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.panel);
  }
}

if (!customElements.get('fx-date-picker')) {
  customElements.define('fx-date-picker', FxDatePicker);
}
