import { gsap } from 'gsap';

import { FxBatch2CElement } from './progress-base';
import { prefersReducedMotion } from '../tokens/motion';

const styles = `
  :host {
    display: inline-flex;
    align-items: baseline;
    white-space: nowrap;
    vertical-align: baseline;
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    font-feature-settings: "tnum" 1;
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.01em;
    color: var(--fx-ink, #f7f8f8);
    line-height: 1.1;
  }

  :host([hidden]) { display: none; }

  .prefix,
  .suffix {
    color: var(--fx-ink-muted, #8a8f98);
    font-weight: var(--fx-weight-medium, 500);
  }

  .prefix:empty,
  .suffix:empty { display: none; }

  .prefix { margin-right: 0.06em; }
  .suffix { margin-left: 0.06em; }

  /* The value cell has a fixed tabular width so digits never reflow. */
  .value {
    display: inline-block;
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum" 1;
    text-align: right;
    will-change: transform;
  }
`;

const content = `
  <span class="prefix" part="prefix" aria-hidden="true"></span><span class="value" part="value"></span><span class="suffix" part="suffix" aria-hidden="true"></span>
`;

export class FxNumberFlow extends FxBatch2CElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'prefix', 'suffix', 'decimals', 'duration'];
  }

  private prefixEl!: HTMLSpanElement;
  private valueEl!: HTMLSpanElement;
  private suffixEl!: HTMLSpanElement;

  private current = 0;
  private initialized = false;
  private tween: gsap.core.Tween | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.prefixEl = this.query<HTMLSpanElement>('.prefix');
    this.valueEl = this.query<HTMLSpanElement>('.value');
    this.suffixEl = this.query<HTMLSpanElement>('.suffix');
  }

  public get value(): number {
    return this.target();
  }

  public set value(next: number) {
    this.setAttribute('value', String(next));
  }

  private target(): number {
    const raw = Number(this.getAttribute('value'));
    return Number.isFinite(raw) ? raw : 0;
  }

  private decimals(): number {
    const raw = Number(this.getAttribute('decimals'));
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(Math.min(raw, 8)) : 0;
  }

  private durationS(): number {
    const raw = Number(this.getAttribute('duration'));
    return Number.isFinite(raw) && raw >= 0 ? raw : 0.45;
  }

  private format(value: number): string {
    const decimals = this.decimals();
    return value.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  protected sync(): void {
    if (!this.valueEl) return;

    this.prefixEl.textContent = this.getAttribute('prefix') ?? '';
    this.suffixEl.textContent = this.getAttribute('suffix') ?? '';

    const next = this.target();

    if (!this.initialized) {
      this.initialized = true;
      this.current = next;
      this.valueEl.textContent = this.format(next);
      this.updateAria();
      return;
    }

    if (next === this.current) {
      this.valueEl.textContent = this.format(next);
      this.updateAria();
      return;
    }

    this.animateTo(next);
    this.updateAria();
  }

  private animateTo(next: number): void {
    const from = this.current;
    this.current = next;

    if (prefersReducedMotion() || this.durationS() === 0) {
      this.valueEl.textContent = this.format(next);
      return;
    }

    const proxy = { value: from };
    this.tween?.kill();
    this.tween = gsap.to(proxy, {
      value: next,
      duration: this.durationS(),
      ease: 'power2.out',
      onUpdate: () => {
        this.valueEl.textContent = this.format(proxy.value);
      },
      onComplete: () => {
        this.valueEl.textContent = this.format(next);
        this.tween = null;
      },
    });
  }

  private updateAria(): void {
    const prefix = this.getAttribute('prefix') ?? '';
    const suffix = this.getAttribute('suffix') ?? '';
    const text = `${prefix}${this.format(this.current)}${suffix}`;
    this.setAttribute('aria-label', text);
    this.setAttribute('role', 'status');
    this.setAttribute('aria-live', 'polite');
  }

  disconnectedCallback(): void {
    this.tween?.kill();
    this.tween = null;
  }
}

if (!customElements.get('fx-number-flow')) {
  customElements.define('fx-number-flow', FxNumberFlow);
}
