import { FxBatch2CElement } from './batch-2c-base';

type TimeFormat = 'relative' | 'short' | 'full';

const FORMATS: readonly TimeFormat[] = ['relative', 'short', 'full'];

/** How often `live` refreshes the relative string (ms). */
const TICK_MS = 30_000;

const styles = `
  :host {
    display: inline;
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    color: inherit;
    white-space: nowrap;
  }

  :host([hidden]) { display: none; }

  time {
    cursor: default;
    text-decoration: none;
    border-bottom: 1px dotted var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    padding-bottom: 1px;
  }

  time:hover {
    border-bottom-color: var(--fx-ink-muted, #8a8f98);
  }
`;

const content = `<time part="time"></time>`;

const UNITS: ReadonlyArray<readonly [Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
  ['second', 1],
];

export class FxTime extends FxBatch2CElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['datetime', 'format', 'live'];
  }

  private timeEl!: HTMLTimeElement;
  private timer: number | null = null;
  private relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.timeEl = this.query<HTMLTimeElement>('time');
  }

  private safeFormat(): TimeFormat {
    const raw = this.getAttribute('format');
    return FORMATS.includes(raw as TimeFormat) ? (raw as TimeFormat) : 'relative';
  }

  /** Parse an ISO string or a numeric timestamp into a valid Date, or null. */
  private parse(): Date | null {
    const raw = this.getAttribute('datetime');
    if (!raw) return null;

    const asNumber = Number(raw);
    const date = Number.isFinite(asNumber) && raw.trim() !== '' ? new Date(asNumber) : new Date(raw);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  private relativeString(date: Date): string {
    const deltaSeconds = (date.getTime() - Date.now()) / 1000;
    const abs = Math.abs(deltaSeconds);

    for (const [unit, secondsPerUnit] of UNITS) {
      if (abs >= secondsPerUnit || unit === 'second') {
        const value = Math.round(deltaSeconds / secondsPerUnit);
        return this.relative.format(value, unit);
      }
    }
    return this.relative.format(0, 'second');
  }

  private shortString(date: Date): string {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  }

  private fullString(date: Date): string {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
    }).format(date);
  }

  private render(): void {
    const date = this.parse();
    if (!date) {
      this.timeEl.removeAttribute('datetime');
      this.timeEl.removeAttribute('title');
      this.timeEl.textContent = '';
      this.removeAttribute('title');
      return;
    }

    const iso = date.toISOString();
    if (this.timeEl.getAttribute('datetime') !== iso) this.timeEl.setAttribute('datetime', iso);

    const format = this.safeFormat();
    let text: string;
    if (format === 'short') text = this.shortString(date);
    else if (format === 'full') text = this.fullString(date);
    else text = this.relativeString(date);

    if (this.timeEl.textContent !== text) this.timeEl.textContent = text;

    // Full localized timestamp in the title for instant inspection, regardless
    // of the visible format.
    const full = this.fullString(date);
    if (this.timeEl.getAttribute('title') !== full) this.timeEl.setAttribute('title', full);
  }

  protected sync(): void {
    if (!this.timeEl) return;

    const format = this.safeFormat();
    if (this.getAttribute('format') !== format) this.setAttribute('format', format);

    this.render();
    this.updateTimer();
  }

  /** A live relative clock only ticks for the `relative` format. */
  private updateTimer(): void {
    const shouldRun = this.flag('live') && this.safeFormat() === 'relative' && this.parse() !== null;

    if (shouldRun && this.timer === null) {
      this.timer = window.setInterval(this.onTick, TICK_MS);
    } else if (!shouldRun && this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private onTick = (): void => {
    this.render();
  };

  disconnectedCallback(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

if (!customElements.get('fx-time')) {
  customElements.define('fx-time', FxTime);
}
