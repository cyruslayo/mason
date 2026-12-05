import { gsap } from 'gsap';

import { FxBatch2CElement } from './batch-2c-base';
import { prefersReducedMotion } from '../tokens/motion';
import { PROGRESS_MOTION } from '../tokens/motion-2c';

type RingVariant = 'accent' | 'success' | 'warning' | 'danger';

const VARIANTS: readonly RingVariant[] = ['accent', 'success', 'warning', 'danger'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const styles = `
  :host {
    --_size: 44px;
    --_tone: var(--fx-accent, #5e6ad2);

    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_size);
    height: var(--_size);
    vertical-align: middle;
    position: relative;
  }

  :host([hidden]) { display: none; }

  :host([variant="success"]) { --_tone: var(--fx-success, #30a46c); }
  :host([variant="warning"]) { --_tone: #f5a524; }
  :host([variant="danger"]) { --_tone: var(--fx-danger, #e5484d); }

  .ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
    overflow: visible;
  }

  .track {
    fill: none;
    stroke: var(--fx-border-strong, rgba(255, 255, 255, 0.16));
  }

  .arc {
    fill: none;
    stroke: var(--_tone);
    stroke-linecap: round;
    will-change: stroke-dashoffset;
  }

  .label {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: baseline;
    justify-content: center;
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.02em;
    color: var(--fx-ink, #f7f8f8);
    line-height: 1;
    pointer-events: none;
  }

  .label[hidden] { display: none; }

  .unit {
    font-size: 0.62em;
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted, #8a8f98);
    margin-left: 0.5px;
  }
`;

const content = `
  <svg class="ring" part="ring" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
    <circle class="track" part="track" cx="22" cy="22"></circle>
    <circle class="arc" part="arc" cx="22" cy="22"></circle>
  </svg>
  <span class="label" part="label"><span class="value"></span><span class="unit">%</span></span>
`;

export class FxProgressRing extends FxBatch2CElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'size', 'stroke', 'variant', 'show-value', 'label'];
  }

  private ring!: SVGSVGElement;
  private track!: SVGCircleElement;
  private arc!: SVGCircleElement;
  private labelEl!: HTMLSpanElement;
  private valueEl!: HTMLSpanElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.ring = this.query<SVGSVGElement>('.ring');
    this.track = this.query<SVGCircleElement>('.track');
    this.arc = this.query<SVGCircleElement>('.arc');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.valueEl = this.query<HTMLSpanElement>('.value');
  }

  public get value(): number {
    const raw = Number(this.getAttribute('value'));
    return clamp(Number.isFinite(raw) ? raw : 0, 0, 100);
  }

  public set value(next: number) {
    this.setAttribute('value', String(next));
  }

  private size(): number {
    const raw = Number(this.getAttribute('size'));
    return Number.isFinite(raw) && raw > 0 ? raw : 44;
  }

  private stroke(): number {
    const raw = Number(this.getAttribute('stroke'));
    return Number.isFinite(raw) && raw > 0 ? raw : 3;
  }

  private safeVariant(): RingVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as RingVariant) ? (raw as RingVariant) : 'accent';
  }

  protected sync(): void {
    if (!this.arc) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) this.setAttribute('variant', variant);

    const size = this.size();
    const stroke = this.stroke();
    this.style.setProperty('--_size', `${size}px`);

    // Geometry in viewBox units — we keep a fixed 44-unit viewBox and scale by
    // rewriting the points so the SVG stays crisp at any pixel size.
    const cx = size / 2;
    const r = Math.max(0, (size - stroke) / 2);
    const circumference = 2 * Math.PI * r;

    this.ring.setAttribute('viewBox', `0 0 ${size} ${size}`);
    for (const circle of [this.track, this.arc]) {
      circle.setAttribute('cx', String(cx));
      circle.setAttribute('cy', String(cx));
      circle.setAttribute('r', String(r));
      circle.setAttribute('stroke-width', String(stroke));
    }
    this.arc.style.strokeDasharray = `${circumference} ${circumference}`;

    const ratio = this.value / 100;
    this.animateOffset(circumference * (1 - ratio));

    // Centre readout.
    const show = this.flag('show-value');
    this.labelEl.hidden = !show;
    const pct = Math.round(this.value);
    this.valueEl.textContent = String(pct);

    // Size-proportional font, so the number never crowds the ring.
    this.labelEl.style.fontSize = `${Math.max(9, size * 0.3)}px`;

    // Accessibility: role=progressbar on the host, full label in aria.
    this.setAttribute('role', 'progressbar');
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', '100');
    this.setAttribute('aria-valuenow', String(this.value));
    const label = this.getAttribute('label');
    if (label) {
      this.setAttribute('aria-label', label);
      this.setAttribute('title', label);
    }
  }

  private animateOffset(dashoffset: number): void {
    if (prefersReducedMotion()) {
      gsap.set(this.arc, { strokeDashoffset: dashoffset });
      return;
    }
    gsap.to(this.arc, {
      strokeDashoffset: dashoffset,
      duration: PROGRESS_MOTION.fillDuration,
      ease: PROGRESS_MOTION.fillEase,
      overwrite: 'auto',
    });
  }

  disconnectedCallback(): void {
    gsap.killTweensOf(this.arc);
  }
}

if (!customElements.get('fx-progress-ring')) {
  customElements.define('fx-progress-ring', FxProgressRing);
}
