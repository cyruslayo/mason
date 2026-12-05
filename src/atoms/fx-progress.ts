import { gsap } from 'gsap';

import { FxBatch2CElement } from './batch-2c-base';
import { prefersReducedMotion } from '../tokens/motion';
import { PROGRESS_MOTION } from '../tokens/motion-2c';

type ProgressVariant = 'accent' | 'success' | 'warning' | 'danger';
type ProgressSize = 'xs' | 'sm' | 'md';

const VARIANTS: readonly ProgressVariant[] = ['accent', 'success', 'warning', 'danger'];
const SIZES: readonly ProgressSize[] = ['xs', 'sm', 'md'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const styles = `
  :host {
    --_track-h: 8px;
    --_radius: var(--fx-radius-pill, 999px);
    --_tone: var(--fx-accent, #5e6ad2);

    display: block;
    width: 100%;
    min-width: 120px;
    vertical-align: middle;
  }

  :host([hidden]) { display: none; }

  :host([size="xs"]) { --_track-h: 4px; }
  :host([size="sm"]) { --_track-h: 6px; }
  :host([size="md"]) { --_track-h: 10px; }

  :host([variant="success"]) { --_tone: var(--fx-success, #30a46c); }
  :host([variant="warning"]) { --_tone: #f5a524; }
  :host([variant="danger"]) { --_tone: var(--fx-danger, #e5484d); }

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
    color: var(--fx-ink, #f7f8f8);
  }

  .readout[hidden] { display: none; }

  .track {
    position: relative;
    height: var(--_track-h);
    border-radius: var(--_radius);
    background: var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    overflow: hidden;
    isolation: isolate;
  }

  .fill {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--_tone);
    transform: scaleX(0);
    transform-origin: left center;
    will-change: transform;
  }

  /* Indeterminate: a crisp sweeping sheen band across the track. */
  .sheen {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    opacity: 0;
    pointer-events: none;
    background: linear-gradient(
      100deg,
      transparent 20%,
      color-mix(in srgb, var(--_tone) 88%, white) 50%,
      transparent 80%
    );
    background-size: 45% 100%;
    background-repeat: no-repeat;
    will-change: transform, opacity;
  }

  :host([indeterminate]) .fill {
    transform: scaleX(1);
    background: color-mix(in srgb, var(--_tone) 26%, transparent);
  }

  :host([indeterminate]) .sheen { opacity: 1; }

  /* Leading-edge pulse dot for determinate progress (progress.exode "Pulse"). */
  .pulse {
    position: absolute;
    top: 50%;
    left: 0;
    width: var(--_track-h);
    height: var(--_track-h);
    margin-top: calc(var(--_track-h) / -2);
    margin-left: calc(var(--_track-h) / -2);
    border-radius: var(--_radius);
    background: var(--_tone);
    opacity: 0;
    pointer-events: none;
    will-change: transform, opacity;
  }

  :host([indeterminate]) .pulse { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .sheen { display: none; }
  }
`;

const content = `
  <div class="field" part="field">
    <div class="head">
      <span class="label" part="label"></span>
      <span class="readout" part="readout"></span>
    </div>
    <div class="track" part="track">
      <div class="fill" part="fill"></div>
      <div class="sheen" part="sheen" aria-hidden="true"></div>
      <div class="pulse" part="pulse" aria-hidden="true"></div>
    </div>
  </div>
`;

export class FxProgress extends FxBatch2CElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'value',
      'max',
      'indeterminate',
      'size',
      'variant',
      'label',
      'show-value',
    ];
  }

  private head!: HTMLDivElement;
  private track!: HTMLDivElement;
  private labelEl!: HTMLSpanElement;
  private readout!: HTMLSpanElement;
  private fill!: HTMLDivElement;
  private sheen!: HTMLDivElement;
  private pulse!: HTMLDivElement;

  private sheenTween: gsap.core.Tween | null = null;
  private pulseTween: gsap.core.Timeline | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.head = this.query<HTMLDivElement>('.head');
    this.track = this.query<HTMLDivElement>('.track');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.readout = this.query<HTMLSpanElement>('.readout');
    this.fill = this.query<HTMLDivElement>('.fill');
    this.sheen = this.query<HTMLDivElement>('.sheen');
    this.pulse = this.query<HTMLDivElement>('.pulse');
  }

  public get value(): number {
    return clamp(this.number('value', 0), 0, this.max());
  }

  public set value(next: number) {
    this.setAttribute('value', String(next));
  }

  private max(): number {
    const raw = Number(this.getAttribute('max'));
    return Number.isFinite(raw) && raw > 0 ? raw : 100;
  }

  private number(name: string, fallback: number): number {
    const raw = Number(this.getAttribute(name));
    return Number.isFinite(raw) ? raw : fallback;
  }

  private safeVariant(): ProgressVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as ProgressVariant) ? (raw as ProgressVariant) : 'accent';
  }

  private safeSize(): ProgressSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as ProgressSize) ? (raw as ProgressSize) : 'sm';
  }

  private ratio(): number {
    return clamp(this.value / this.max(), 0, 1);
  }

  protected sync(): void {
    if (!this.fill) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) this.setAttribute('variant', variant);

    const size = this.safeSize();
    if (this.getAttribute('size') !== size) this.setAttribute('size', size);

    const indeterminate = this.flag('indeterminate');
    const max = this.max();
    const value = this.value;
    const pct = max === 0 ? 0 : Math.round((value / max) * 100);

    // Accessibility contract.
    this.track.setAttribute('role', 'progressbar');
    this.track.setAttribute('aria-valuemin', '0');
    this.track.setAttribute('aria-valuemax', String(max));
    if (indeterminate) {
      this.track.removeAttribute('aria-valuenow');
      this.track.setAttribute('aria-busy', 'true');
    } else {
      this.track.setAttribute('aria-valuenow', String(value));
      this.track.removeAttribute('aria-busy');
    }

    const label = this.getAttribute('label') ?? '';
    this.labelEl.textContent = label;
    if (label) this.track.setAttribute('aria-label', label);
    else this.track.removeAttribute('aria-label');

    const showValue = this.flag('show-value') && !indeterminate;
    this.readout.hidden = !showValue;
    this.readout.textContent = `${pct}%`;
    this.head.toggleAttribute('data-visible', showValue || label.length > 0);

    if (indeterminate) {
      this.stopPulse();
      this.fill.style.transform = 'scaleX(1)';
      this.startSheen();
    } else {
      this.stopSheen();
      this.animateFill(this.ratio());
      this.syncPulse();
    }
  }

  private animateFill(ratio: number): void {
    const transform = `scaleX(${ratio})`;
    if (prefersReducedMotion()) {
      gsap.set(this.fill, { clearProps: 'transform' });
      this.fill.style.transform = transform;
      return;
    }
    gsap.to(this.fill, {
      scaleX: ratio,
      duration: PROGRESS_MOTION.fillDuration,
      ease: PROGRESS_MOTION.fillEase,
      overwrite: 'auto',
    });
  }

  /** Keep the leading-edge pulse parked at the fill tip while determinate. */
  private syncPulse(): void {
    const ratio = this.ratio();
    const width = this.track.clientWidth;
    gsap.set(this.pulse, { left: ratio * width });

    if (!prefersReducedMotion() && ratio > 0 && ratio < 1) {
      this.startPulse();
    } else {
      this.stopPulse();
    }
  }

  private startPulse(): void {
    if (this.pulseTween) return;

    if (prefersReducedMotion()) {
      gsap.set(this.pulse, { opacity: 0 });
      return;
    }

    const hold = PROGRESS_MOTION.pulseDuration - PROGRESS_MOTION.pulseExpandUntil;
    this.pulseTween = gsap
      .timeline({ repeat: -1 })
      .fromTo(
        this.pulse,
        { scale: 1, opacity: PROGRESS_MOTION.pulseOpacityFrom },
        {
          scale: PROGRESS_MOTION.pulseExpand,
          opacity: 0,
          duration: PROGRESS_MOTION.pulseExpandUntil,
          ease: 'power4.out',
        },
      )
      .to(this.pulse, { duration: hold });
  }

  private stopPulse(): void {
    if (this.pulseTween) {
      this.pulseTween.kill();
      this.pulseTween = null;
    }
    gsap.set(this.pulse, { opacity: 0, scale: 1 });
  }

  private startSheen(): void {
    if (this.sheenTween || prefersReducedMotion()) return;
    this.sheenTween = gsap.fromTo(
      this.sheen,
      { backgroundPosition: '150% 0' },
      {
        backgroundPosition: '-50% 0',
        duration: 1.1,
        ease: 'power1.inOut',
        repeat: -1,
        repeatDelay: 0.15,
      },
    );
  }

  private stopSheen(): void {
    if (this.sheenTween) {
      this.sheenTween.kill();
      this.sheenTween = null;
    }
    gsap.set(this.sheen, { backgroundPosition: '150% 0' });
  }

  disconnectedCallback(): void {
    this.stopSheen();
    this.stopPulse();
  }
}

if (!customElements.get('fx-progress')) {
  customElements.define('fx-progress', FxProgress);
}
