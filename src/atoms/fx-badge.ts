import { FxElement } from './base';
import { setAttr } from './form-utils';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

const TONES: readonly BadgeTone[] = [
  'neutral',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
];

const styles = `
  :host {
    --_fg: var(--fx-ink);
    --_bg: color-mix(in oklch, var(--fx-ink) 8%, var(--fx-surface));
    --_bd: var(--fx-border);
    --_h: 22px;
    --_fs: var(--fx-text-xs, 0.6875rem);
    --_pad: 0 9px;

    display: inline-flex;
    vertical-align: middle;
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    font-feature-settings: "tnum" 1;
  }

  :host([hidden]) { display: none !important; }
  [hidden] { display: none !important; }

  :host([size="sm"]) {
    --_h: 18px;
    --_fs: 0.625rem;
    --_pad: 0 7px;
  }

  :host([variant="accent"]) {
    --_fg: var(--fx-accent-text, var(--fx-accent));
    --_bg: color-mix(in oklch, var(--fx-accent) 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, var(--fx-accent) 28%, var(--fx-surface));
  }

  :host([variant="success"]) {
    --_fg: var(--fx-success-text, var(--fx-success));
    --_bg: color-mix(in oklch, var(--fx-success) 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, var(--fx-success) 28%, var(--fx-surface));
  }

  :host([variant="warning"]) {
    --_fg: var(--fx-warning-text, #92400e);
    --_bg: color-mix(in oklch, #f59e0b 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, #f59e0b 30%, var(--fx-surface));
  }

  :host([variant="danger"]) {
    --_fg: var(--fx-danger-text, var(--fx-danger));
    --_bg: color-mix(in oklch, var(--fx-danger) 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, var(--fx-danger) 28%, var(--fx-surface));
  }

  /* Semantic tones are placed after variant so an explicit tone wins when
     both are present; neutral reproduces the default badge exactly. */
  :host([tone="neutral"]) {
    --_fg: var(--fx-ink);
    --_bg: color-mix(in oklch, var(--fx-ink) 8%, var(--fx-surface));
    --_bd: var(--fx-border);
  }

  :host([tone="accent"]) {
    --_fg: var(--fx-accent-text, var(--fx-accent));
    --_bg: color-mix(in oklch, var(--fx-accent) 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, var(--fx-accent) 28%, var(--fx-surface));
  }

  :host([tone="success"]) {
    --_fg: var(--fx-success-text, var(--fx-success));
    --_bg: color-mix(in oklch, var(--fx-success) 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, var(--fx-success) 28%, var(--fx-surface));
  }

  :host([tone="warning"]) {
    --_fg: var(--fx-warning-text, #92400e);
    --_bg: color-mix(in oklch, #f59e0b 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, #f59e0b 30%, var(--fx-surface));
  }

  :host([tone="danger"]) {
    --_fg: var(--fx-danger-text, var(--fx-danger));
    --_bg: color-mix(in oklch, var(--fx-danger) 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, var(--fx-danger) 28%, var(--fx-surface));
  }

  :host([tone="info"]) {
    --_fg: var(--fx-info-text, var(--fx-info));
    --_bg: color-mix(in oklch, var(--fx-info) 12%, var(--fx-surface));
    --_bd: color-mix(in oklch, var(--fx-info) 28%, var(--fx-surface));
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: var(--_h);
    padding: var(--_pad);
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--_bd);
    background: var(--_bg);
    color: var(--_fg);
    font-size: var(--_fs);
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 1;
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    white-space: nowrap;
  }

  :host([pill="false"]) .badge {
    border-radius: var(--fx-radius-sm, 6px);
  }

  .dot {
    width: 6px;
    height: 6px;
    flex: none;
    border-radius: var(--fx-radius-pill, 999px);
    background: currentColor;
  }

  .dot[hidden] { display: none; }

  .text {
    display: inline-flex;
    align-items: center;
  }
`;

const content = `
  <span class="badge" part="badge">
    <span class="dot" part="dot" aria-hidden="true" hidden></span>
    <span class="text" part="text"><slot></slot></span>
  </span>
`;

export class FxBadge extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['dot', 'tone'];
  }

  private dot!: HTMLSpanElement;

  /** Semantic color meaning; independent from `variant`'s visual treatment. */
  public get tone(): BadgeTone {
    const raw = this.getAttribute('tone');
    return TONES.includes(raw as BadgeTone) ? (raw as BadgeTone) : 'neutral';
  }

  public set tone(next: BadgeTone) {
    setAttr(this, 'tone', next);
  }

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.dot = this.query<HTMLSpanElement>('.dot');
  }

  protected sync(): void {
    if (!this.dot) return;
    this.dot.hidden = !this.flag('dot');
  }
}

if (!customElements.get('fx-badge')) {
  customElements.define('fx-badge', FxBadge);
}
