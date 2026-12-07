import { gsap } from 'gsap';

import { FxBatch2CElement } from './progress-base';
import { prefersReducedMotion, springVars } from '../tokens/motion';

type Level = 'low' | 'medium' | 'high';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const styles = `
  :host {
    --_seg-h: 8px;
    --_gap: 4px;
    --_level: var(--fx-accent, #5e6ad2);

    display: block;
    width: 100%;
    min-width: 120px;
    vertical-align: middle;
  }

  :host([hidden]) { display: none; }

  .field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    min-height: 1em;
  }

  .head:not([data-visible]) { display: none; }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted, #8a8f98);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .label:empty { display: none; }

  .readout {
    flex: none;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: 0.02em;
    color: var(--fx-ink-muted, #8a8f98);
    transition: color 220ms ease;
  }

  :host([data-level="low"]) .readout { color: var(--fx-danger, #e5484d); }
  :host([data-level="medium"]) .readout { color: #f5a524; }
  :host([data-level="high"]) .readout { color: var(--fx-success, #30a46c); }

  /* Segment fill follows the same semantic ramp as the readout:
     low → danger, medium → warning, high → success. */
  :host([data-level="low"]) { --_level: var(--fx-danger, #e5484d); }
  :host([data-level="medium"]) { --_level: #f5a524; }
  :host([data-level="high"]) { --_level: var(--fx-success, #30a46c); }

  .segments {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: var(--_gap);
    height: var(--_seg-h);
  }

  .segment {
    position: relative;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    overflow: hidden;
  }

  .fill {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--_level);
    transform: scaleX(0);
    transform-origin: left center;
    will-change: transform;
    transition: background-color 240ms ease, transform 180ms ease;
  }

  .segment[data-lit="true"] .fill { transform: scaleX(1); }
`;

const content = `
  <div class="field" part="field">
    <div class="head">
      <span class="label" part="label"></span>
      <span class="readout" part="readout"></span>
    </div>
    <div class="segments" part="segments"></div>
  </div>
`;

export class FxMeter extends FxBatch2CElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'min', 'max', 'segments', 'low', 'high', 'label'];
  }

  private head!: HTMLDivElement;
  private segmentsEl!: HTMLDivElement;
  private labelEl!: HTMLSpanElement;
  private readout!: HTMLSpanElement;
  private segments: HTMLDivElement[] = [];
  private fills: HTMLDivElement[] = [];

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.head = this.query<HTMLDivElement>('.head');
    this.segmentsEl = this.query<HTMLDivElement>('.segments');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.readout = this.query<HTMLSpanElement>('.readout');
  }

  public get value(): number {
    return this.clampedValue();
  }

  public set value(next: number) {
    this.setAttribute('value', String(next));
  }

  private num(name: string, fallback: number): number {
    const raw = Number(this.getAttribute(name));
    return Number.isFinite(raw) ? raw : fallback;
  }

  private min(): number {
    return this.num('min', 0);
  }

  private max(): number {
    const max = this.num('max', 100);
    return max > this.min() ? max : this.min() + 100;
  }

  private clampedValue(): number {
    return clamp(this.num('value', this.min()), this.min(), this.max());
  }

  private segCount(): number {
    const raw = this.num('segments', 4);
    return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 4;
  }

  private ratio(): number {
    const span = this.max() - this.min();
    return span === 0 ? 0 : clamp((this.clampedValue() - this.min()) / span, 0, 1);
  }

  private level(ratio: number): Level {
    const low = this.num('low', 0.33);
    const high = this.num('high', 0.66);
    if (ratio <= low) return 'low';
    if (ratio <= high) return 'medium';
    return 'high';
  }

  protected sync(): void {
    if (!this.segmentsEl) return;

    const count = this.segCount();
    const min = this.min();
    const max = this.max();
    const value = this.clampedValue();
    const ratio = this.ratio();
    const level = this.level(ratio);

    this.setAttribute('data-level', level);
    this.segmentsEl.style.setProperty('--_gap', count === 1 ? '0' : '4px');

    // Accessibility: role=meter with live value.
    this.segmentsEl.setAttribute('role', 'meter');
    this.segmentsEl.setAttribute('aria-valuemin', String(min));
    this.segmentsEl.setAttribute('aria-valuemax', String(max));
    this.segmentsEl.setAttribute('aria-valuenow', String(value));
    const label = this.getAttribute('label') ?? '';
    this.labelEl.textContent = label;
    if (label) this.segmentsEl.setAttribute('aria-label', label);
    else this.segmentsEl.removeAttribute('aria-label');

    this.head.toggleAttribute('data-visible', label.length > 0);
    this.readout.textContent = `${Math.round(ratio * 100)}%`;

    this.buildSegments(count);
    this.applyLit(ratio, count);
  }

  private buildSegments(count: number): void {
    while (this.segments.length < count) {
      const segment = document.createElement('div');
      segment.className = 'segment';
      segment.setAttribute('part', 'segment');
      segment.dataset.lit = 'false';

      const fill = document.createElement('div');
      fill.className = 'fill';
      fill.setAttribute('part', 'fill');
      segment.append(fill);

      this.segmentsEl.append(segment);
      this.segments.push(segment);
      this.fills.push(fill);
    }
    while (this.segments.length > count) {
      this.segments.pop()?.remove();
      this.fills.pop();
    }
  }

  private applyLit(ratio: number, count: number): void {
    const filled = ratio * count;
    const spring = springVars('slide');
    const reduced = prefersReducedMotion();

    this.segments.forEach((segment, index) => {
      const lit = ratio > 0 && index < filled;
      const wasLit = segment.dataset.lit === 'true';
      if (lit === wasLit) return;

      segment.dataset.lit = String(lit);

      // Spring scale-in on the fill the moment a segment lights up.
      if (!lit || reduced) {
        gsap.set(this.fills[index], { clearProps: 'transform' });
        return;
      }

      const fill = this.fills[index];
      gsap.fromTo(
        fill,
        { scaleX: 0 },
        { scaleX: 1, duration: spring.duration, ease: spring.ease, overwrite: 'auto' },
      );
    });
  }

  disconnectedCallback(): void {
    this.fills.forEach((fill) => gsap.killTweensOf(fill));
  }
}

if (!customElements.get('fx-meter')) {
  customElements.define('fx-meter', FxMeter);
}
