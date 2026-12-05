import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { MOTION, duration, prefersReducedMotion, springVars } from '../tokens/motion';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Snap to the nearest step and strip floating-point dust (0.1 + 0.2 → 0.3). */
const quantize = (value: number, min: number, step: number): number => {
  if (!Number.isFinite(step) || step <= 0) return value;
  const steps = Math.round((value - min) / step);
  const snapped = min + steps * step;
  const decimals = (String(step).split('.')[1] ?? '').length;
  return Number(snapped.toFixed(decimals));
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 180px;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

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

  /* Tabular mono so the live value never jitters as digits change. */
  .readout {
    display: inline-flex;
    align-items: baseline;
    gap: 1px;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: 0.02em;
    color: var(--fx-ink, #f7f8f8);
  }

  .unit {
    color: var(--fx-ink-muted, #8a8f98);
  }

  .unit:empty {
    display: none;
  }

  .track-wrap {
    position: relative;
    display: flex;
    align-items: center;
    height: 28px;
    cursor: pointer;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
  }

  .track {
    position: relative;
    width: 100%;
    height: 4px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    overflow: hidden;
  }

  .fill {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--fx-accent, #5e6ad2);
    transform-origin: left center;
    will-change: transform;
  }

  /* Optional heat ramp: the fill warms along the track as value rises. */
  :host([heat]) .fill {
    background: linear-gradient(
      90deg,
      var(--fx-accent, #5e6ad2) 0%,
      color-mix(in srgb, var(--fx-accent, #5e6ad2) 55%, #ff7a45) 62%,
      #ff5a36 100%
    );
  }

  :host([heat]) .thumb {
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.35),
      0 0 0 1px rgba(0, 0, 0, 0.1),
      0 0 10px color-mix(in srgb, #ff5a36 calc(var(--_heat, 0) * 40%), transparent);
  }

  .thumb {
    position: absolute;
    top: 50%;
    left: 0;
    width: 16px;
    height: 16px;
    margin-top: -8px;
    margin-left: -8px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-surface-elevated, #121316);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.35),
      inset 0 1px 0 rgba(255, 255, 255, 0.16);
    will-change: transform;
    pointer-events: none;
  }

  .track-wrap:focus-visible {
    outline: none;
  }

  .track-wrap:focus-visible .thumb {
    box-shadow: var(--fx-ring);
  }

  :host([disabled]) {
    cursor: not-allowed;
  }

  :host([disabled]) .track-wrap {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .ticks {
    position: relative;
    display: flex;
    justify-content: space-between;
    height: 10px;
    margin-top: 2px;
  }

  .tick {
    width: 1px;
    height: 3px;
    background: var(--fx-border-strong, rgba(255, 255, 255, 0.16));
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      transition-duration: 0.001ms !important;
    }
  }
`;

const content = `
  <div class="field" part="field">
    <div class="head">
      <span class="label" part="label"></span>
      <span class="readout" part="readout" aria-hidden="true">
        <span class="value"></span><span class="unit"></span>
      </span>
    </div>
    <div class="track-wrap" part="control" role="slider" tabindex="0"
         aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <div class="track" part="track">
        <div class="fill" part="fill"></div>
      </div>
      <div class="thumb" part="thumb"></div>
    </div>
  </div>
`;

export class FxSlider extends FxElement {
  static override readonly delegatesFocus: boolean = true;

  static get observedAttributes(): string[] {
    return ['label', 'min', 'max', 'step', 'value', 'unit', 'disabled', 'heat'];
  }

  private control!: HTMLDivElement;
  private labelEl!: HTMLSpanElement;
  private valueEl!: HTMLSpanElement;
  private unitEl!: HTMLSpanElement;
  private track!: HTMLDivElement;
  private fill!: HTMLDivElement;
  private thumb!: HTMLDivElement;
  private dragging = false;
  private activePointer: number | null = null;
  private lastEmitted = Number.NaN;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.control = this.query<HTMLDivElement>('.track-wrap');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.valueEl = this.query<HTMLSpanElement>('.value');
    this.unitEl = this.query<HTMLSpanElement>('.unit');
    this.track = this.query<HTMLDivElement>('.track');
    this.fill = this.query<HTMLDivElement>('.fill');
    this.thumb = this.query<HTMLDivElement>('.thumb');

    this.control.addEventListener('pointerdown', this.onPointerDown);
    this.control.addEventListener('pointermove', this.onPointerMove);
    this.control.addEventListener('pointerup', this.onPointerUp);
    this.control.addEventListener('pointercancel', this.onPointerUp);
    this.control.addEventListener('keydown', this.onKeyDown);
    this.control.addEventListener('pointerenter', this.onPointerEnter);
    this.control.addEventListener('pointerleave', this.onPointerLeave);

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => this.renderPosition());
      observer.observe(this.track);
      this.root.addEventListener('fx-disconnect', () => observer.disconnect());
    }
  }

  public get value(): number {
    return this.currentValue();
  }

  public set value(next: number) {
    this.setAttribute('value', String(next));
  }

  private min(): number {
    const raw = Number(this.getAttribute('min'));
    return Number.isFinite(raw) ? raw : 0;
  }

  private max(): number {
    const raw = Number(this.getAttribute('max'));
    return Number.isFinite(raw) ? raw : 100;
  }

  private step(): number {
    const raw = Number(this.getAttribute('step'));
    return Number.isFinite(raw) && raw > 0 ? raw : 1;
  }

  private currentValue(): number {
    const raw = Number(this.getAttribute('value'));
    const base = Number.isFinite(raw) ? raw : this.min();
    return clamp(quantize(base, this.min(), this.step()), this.min(), this.max());
  }

  /** Ratio in [0,1], guarding the min == max degenerate case. */
  private ratio(value: number): number {
    const min = this.min();
    const max = this.max();
    return max === min ? 0 : clamp((value - min) / (max - min), 0, 1);
  }

  protected sync(): void {
    if (!this.control) return;

    const label = this.getAttribute('label') ?? '';
    const unit = this.getAttribute('unit') ?? '';
    const disabled = this.flag('disabled');
    const min = this.min();
    const max = this.max();
    const value = this.currentValue();

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;
    this.unitEl.textContent = unit;

    this.valueEl.textContent = this.format(value);

    if (this.getAttribute('value') !== String(value)) {
      this.setAttribute('value', String(value));
    }

    this.control.setAttribute('aria-valuemin', String(min));
    this.control.setAttribute('aria-valuemax', String(max));
    this.control.setAttribute('aria-valuenow', String(value));
    this.control.setAttribute('aria-valuetext', `${this.plain(value)}${unit ? ` ${unit}` : ''}`);
    this.control.setAttribute('aria-disabled', String(disabled));
    this.control.tabIndex = disabled ? -1 : 0;
    if (label) this.control.setAttribute('aria-label', label);
    else this.control.removeAttribute('aria-label');

    this.renderPosition();
  }

  /** Unpadded value string, used for `aria-valuetext`. */
  private plain(value: number): string {
    const decimals = (String(this.step()).split('.')[1] ?? '').length;
    return decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  }

  private format(value: number): string {
    // Pad so the tabular readout keeps a stable width while dragging.
    const width = String(Math.round(Math.max(Math.abs(this.min()), Math.abs(this.max())))).length;
    return this.plain(value).padStart(width, '\u2007');
  }

  private renderPosition(): void {
    const value = this.currentValue();
    const ratio = this.ratio(value);
    const width = this.track.getBoundingClientRect().width;

    this.fill.style.transform = `scaleX(${ratio})`;
    this.thumb.style.setProperty('--_heat', String(ratio));

    if (this.flag('heat')) {
      this.thumb.style.background = `color-mix(in srgb, var(--fx-surface-elevated, #121316) ${Math.round(
        (1 - ratio) * 100,
      )}%, #ff5a36)`;
    } else {
      this.thumb.style.background = '';
    }

    // Only the resting position is written here; GSAP owns `x` during drags and
    // spring jumps so the two never fight over the transform.
    if (!this.dragging) gsap.set(this.thumb, { x: ratio * width });
  }

  /** Keep the thumb glued to the pointer with a spring on discrete jumps. */
  private moveThumb(value: number, animate: boolean): void {
    const width = this.track.getBoundingClientRect().width;
    const x = this.ratio(value) * width;

    if (!animate || prefersReducedMotion()) {
      gsap.set(this.thumb, { x });
      return;
    }

    const spring = springVars('slide');
    gsap.to(this.thumb, {
      x,
      duration: spring.duration,
      ease: spring.ease,
      overwrite: 'auto',
    });
  }

  private valueFromClientX(clientX: number): number {
    const rect = this.track.getBoundingClientRect();
    if (rect.width <= 0) return this.min();
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    const raw = this.min() + ratio * (this.max() - this.min());
    return clamp(quantize(raw, this.min(), this.step()), this.min(), this.max());
  }

  private apply(next: number, commit: boolean): void {
    const value = clamp(quantize(next, this.min(), this.step()), this.min(), this.max());
    const previous = this.currentValue();
    if (value === previous && !commit) return;

    if (value !== previous) {
      this.setAttribute('value', String(value));
      // Quantized discrete changes get a quiet tick; continuous drags do not,
      // or the sound becomes a machine gun.
      if (Math.round(value / this.step()) !== Math.round(previous / this.step())) {
        playTick();
      }
    }

    this.renderPosition();
    this.moveThumb(value, !this.dragging);

    if (value !== this.lastEmitted) {
      this.lastEmitted = value;
      this.dispatchEvent(
        new CustomEvent('fx-input', {
          detail: { value },
          bubbles: true,
          composed: true,
        }),
      );
    }

    if (commit) {
      this.dispatchEvent(
        new CustomEvent('fx-change', {
          detail: { value },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (this.flag('disabled') || event.button !== 0) return;

    this.control.focus();
    this.dragging = true;
    this.activePointer = event.pointerId;
    this.control.setPointerCapture(event.pointerId);

    // Drag squash: the thumb widens along the travel axis, never both axes.
    if (!prefersReducedMotion()) {
      gsap.to(this.thumb, {
        scaleX: MOTION.sliderDragScale,
        scaleY: 0.94,
        duration: duration('tabPress'),
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    this.apply(this.valueFromClientX(event.clientX), false);
    event.preventDefault();
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.activePointer) return;
    this.apply(this.valueFromClientX(event.clientX), false);
  };

  private onPointerUp = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.activePointer) return;

    this.dragging = false;
    this.activePointer = null;
    if (this.control.hasPointerCapture(event.pointerId)) {
      this.control.releasePointerCapture(event.pointerId);
    }

    if (!prefersReducedMotion()) {
      const spring = springVars('slide');
      gsap.to(this.thumb, {
        scaleX: 1,
        scaleY: 1,
        duration: spring.duration,
        ease: spring.ease,
        overwrite: 'auto',
      });
    } else {
      gsap.set(this.thumb, { scaleX: 1, scaleY: 1 });
    }

    const value = this.currentValue();
    this.lastEmitted = value;
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onPointerEnter = (): void => {
    if (this.flag('disabled') || this.dragging || prefersReducedMotion()) return;
    gsap.to(this.thumb, {
      scale: MOTION.sliderHoverScale,
      duration: duration('fast'),
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  private onPointerLeave = (): void => {
    if (this.flag('disabled') || this.dragging || prefersReducedMotion()) return;
    gsap.to(this.thumb, {
      scale: 1,
      duration: duration('fast'),
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;

    const step = this.step();
    const value = this.currentValue();
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = value + step;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = value - step;
        break;
      case 'PageUp':
        next = value + step * 10;
        break;
      case 'PageDown':
        next = value - step * 10;
        break;
      case 'Home':
        next = this.min();
        break;
      case 'End':
        next = this.max();
        break;
      default:
        return;
    }

    event.preventDefault();
    this.lastEmitted = Number.NaN;
    this.apply(next, true);
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.thumb);
  }
}

if (!customElements.get('fx-slider')) {
  customElements.define('fx-slider', FxSlider);
}
