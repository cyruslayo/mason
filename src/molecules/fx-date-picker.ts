import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid, setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  DATE_PICKER_MOTION,
  datePickerExitVars,
  datePickerRevealVars,
} from '../tokens/motion-3y';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';
import './fx-calendar';

type DatePickerMode = 'single' | 'range';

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

const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
    ? CSS.supports('top: anchor(bottom)') && CSS.supports('position-anchor: --x')
    : false;

type PresetKey = 'today' | 'last7' | 'last30' | 'thisMonth' | 'lastMonth';

interface Preset {
  key: PresetKey;
  label: string;
  range: () => { start: string; end: string };
}

const PRESETS: readonly Preset[] = [
  {
    key: 'today',
    label: 'Today',
    range: () => {
      const today = isoOf(new Date());
      return { start: today, end: today };
    },
  },
  {
    key: 'last7',
    label: 'Last 7 days',
    range: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 6);
      return { start: isoOf(start), end: isoOf(end) };
    },
  },
  {
    key: 'last30',
    label: 'Last 30 days',
    range: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 29);
      return { start: isoOf(start), end: isoOf(end) };
    },
  },
  {
    key: 'thisMonth',
    label: 'This month',
    range: () => {
      const now = new Date();
      return {
        start: isoOf(new Date(now.getFullYear(), now.getMonth(), 1)),
        end: isoOf(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
      };
    },
  },
  {
    key: 'lastMonth',
    label: 'Last month',
    range: () => {
      const now = new Date();
      return {
        start: isoOf(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        end: isoOf(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
    },
  },
];

const styles = `
  :host {
    display: inline-block;
    position: relative;
    width: 100%;
    max-width: 320px;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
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
    border-color: var(--fx-accent, #5e6ad2);
    box-shadow: var(--fx-ring);
  }

  .trigger[aria-expanded="true"] {
    border-color: var(--fx-accent, #5e6ad2);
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

  .clear[hidden] {
    display: none;
  }

  /* Top-layer panel. Base rule stays display:none so the UA's closed popover
     state is preserved; the flex row only applies once the popover is open. */
  .panel {
    position: fixed;
    inset: auto;
    margin: 0;
    display: none;
    gap: 0;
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

  .presets[hidden] {
    display: none;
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
    color: var(--fx-accent, #5e6ad2);
    background: color-mix(in srgb, var(--fx-accent) 12%, transparent);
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
  }

  .body fx-calendar {
    max-width: 288px;
  }

  .time-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 4px 2px;
    border-top: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  .time-row[hidden] {
    display: none;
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
    border-color: var(--fx-accent, #5e6ad2);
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
  private activePreset: PresetKey | null = null;
  private readonly uid = nextUid('fx-date-picker');

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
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
  }

  public get isOpen(): boolean {
    return this.open;
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    setAttr(this, 'value', next);
  }

  private mode(): DatePickerMode {
    const raw = this.getAttribute('mode');
    return MODES.includes(raw as DatePickerMode) ? (raw as DatePickerMode) : 'single';
  }

  private clearable(): boolean {
    // Declared default is `true`; only an explicit `clearable="false"` disables.
    return this.getAttribute('clearable') !== 'false';
  }

  private showTime(): boolean {
    return this.flag('show-time');
  }

  protected sync(): void {
    if (!this.trigger) return;

    const label = this.getAttribute('label') ?? '';
    const disabled = this.flag('disabled');
    const mode = this.mode();

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;
    if (label) this.trigger.setAttribute('aria-labelledby', this.labelEl.id);
    else this.trigger.removeAttribute('aria-labelledby');

    this.trigger.disabled = disabled;

    const hasValue =
      mode === 'range'
        ? Boolean(this.getAttribute('start-date'))
        : Boolean(this.getAttribute('value'));
    this.clearButton.hidden = !this.clearable() || !hasValue || disabled;

    this.renderReadout();

    if (!this.open) return;

    // Keep the popover's calendar mirroring the live attributes.
    this.syncCalendar();
  }

  private renderReadout(): void {
    const mode = this.mode();
    const placeholder = this.getAttribute('placeholder') ?? (mode === 'range' ? 'Select dates' : 'Select date');

    if (mode === 'range') {
      const start = formatDate(this.getAttribute('start-date'));
      const end = formatDate(this.getAttribute('end-date'));
      if (start && end) {
        this.readout.textContent = `${start} → ${end}`;
        this.readout.removeAttribute('data-placeholder');
      } else if (start) {
        this.readout.textContent = `${start} → …`;
        this.readout.removeAttribute('data-placeholder');
      } else {
        this.readout.textContent = placeholder;
        this.readout.setAttribute('data-placeholder', '');
      }
      return;
    }

    const value = formatDate(this.getAttribute('value'));
    if (value) {
      const suffix = this.showTime() ? ` · ${this.hourInput.value}:${this.minuteInput.value}` : '';
      this.readout.textContent = `${value}${suffix}`;
      this.readout.removeAttribute('data-placeholder');
    } else {
      this.readout.textContent = placeholder;
      this.readout.setAttribute('data-placeholder', '');
    }
  }

  private syncCalendar(): void {
    const mode = this.mode();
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
    this.presetsEl.hidden = mode !== 'range' || !this.flag('presets');

    this.renderPresets();
    this.updateFooter();
  }

  private renderPresets(): void {
    this.presetsEl.replaceChildren();
    if (this.mode() !== 'range' || !this.flag('presets')) return;

    for (const preset of PRESETS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'preset';
      button.textContent = preset.label;
      button.dataset.key = preset.key;
      if (preset.key === this.activePreset) button.setAttribute('data-active', '');
      if (this.flag('disabled')) button.disabled = true;
      button.addEventListener('click', () => this.applyPreset(preset));
      this.presetsEl.append(button);
    }
  }

  private updateFooter(): void {
    const disabled = this.flag('disabled');
    const hasPending =
      this.mode() === 'range'
        ? Boolean(this.pendingStart)
        : Boolean(this.pendingValue);

    this.applyBtn.disabled = disabled || !hasPending;
    this.clearBtn.disabled = disabled || !hasPending;
  }

  private snapshotPending(): void {
    this.pendingValue = this.getAttribute('value') ?? '';
    this.pendingStart = this.getAttribute('start-date') ?? '';
    this.pendingEnd = this.getAttribute('end-date') ?? '';
  }

  private show(): void {
    if (this.open || this.flag('disabled')) return;
    this.open = true;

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

    if (prefersReducedMotion()) {
      this.finishHide();
      if (returnFocus) this.trigger.focus();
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
        if (returnFocus && !this.open) this.trigger.focus();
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
    if (supportsAnchorPositioning()) {
      this.panel.removeAttribute('style');
      return;
    }

    const rect = this.trigger.getBoundingClientRect();
    const panelRect = this.panel.getBoundingClientRect();
    const width = panelRect.width || 340;
    const height = panelRect.height || 380;
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < height + 12 && rect.top > spaceBelow;

    const left = Math.max(6, Math.min(rect.left, window.innerWidth - width - 6));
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

  private emitChange(): void {
    const mode = this.mode();
    if (mode === 'range') {
      this.dispatchEvent(
        new CustomEvent('fx-change', {
          detail: {
            startDate: this.getAttribute('start-date') ?? '',
            endDate: this.getAttribute('end-date') ?? '',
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

  private commit(): void {
    const mode = this.mode();
    if (mode === 'range') {
      setAttr(this, 'start-date', this.pendingStart);
      if (this.pendingEnd) setAttr(this, 'end-date', this.pendingEnd);
      else this.removeAttribute('end-date');
    } else {
      const time = this.showTime() ? `T${this.hourInput.value.padStart(2, '0')}:${this.minuteInput.value.padStart(2, '0')}` : '';
      setAttr(this, 'value', `${this.pendingValue}${time}`);
    }

    this.renderReadout();
    playTick();
    this.emitChange();
  }

  private applyPreset(preset: Preset): void {
    const { start, end } = preset.range();
    this.pendingStart = start;
    this.pendingEnd = end;
    this.activePreset = preset.key;
    this.syncCalendar();
    this.commit();
    this.close();
  }

  private onCalendarChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ value?: string; startDate?: string; endDate?: string }>).detail;
    this.activePreset = null;

    if (this.mode() === 'range') {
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

    // Single-date selection is a terminal choice: commit and dismiss, matching
    // the quickest path a user expects from a date field.
    if (this.pendingValue) {
      this.commit();
      this.close();
    }
  };

  private onApply = (): void => {
    if (this.flag('disabled')) return;
    this.commit();
    this.close();
  };

  private onClear = (): void => {
    if (this.flag('disabled')) return;

    if (this.mode() === 'range') {
      this.pendingStart = '';
      this.pendingEnd = '';
      this.removeAttribute('start-date');
      this.removeAttribute('end-date');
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
      input.value = String(Number.isFinite(value) ? Math.max(0, Math.min(max, Math.round(value))) : 0).padStart(2, '0');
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
