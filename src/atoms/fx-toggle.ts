import { gsap } from 'gsap';

import { playToggle } from '../tokens/audio';
import { MOTION, duration, prefersReducedMotion, springVars } from '../tokens/motion';
import { FxElement } from './base';

let uid = 0;

const styles = `
  :host {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .control {
    position: relative;
    display: inline-flex;
    align-items: center;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .control:disabled {
    cursor: not-allowed;
  }

  .track {
    --_track-w: 44px;
    --_thumb: 16px;
    --_inset: 3px;

    position: relative;
    width: var(--_track-w);
    height: 24px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-border-strong);
    border: 1px solid var(--fx-border);
    transition:
      background-color 220ms ease,
      border-color 220ms ease;
  }

  :host([checked]) .track {
    background: var(--fx-accent);
    border-color: transparent;
  }

  .thumb {
    position: absolute;
    top: var(--_inset);
    left: var(--_inset);
    width: var(--_thumb);
    height: var(--_thumb);
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-surface-elevated);
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.25),
      0 2px 6px rgba(0, 0, 0, 0.12);
    will-change: transform;
    transform-origin: center;
  }

  :host([checked]) .thumb {
    background: var(--fx-on-accent);
  }

  .ring {
    position: absolute;
    top: var(--_inset);
    left: var(--_inset);
    width: var(--_thumb);
    height: var(--_thumb);
    border-radius: var(--fx-radius-pill, 999px);
    pointer-events: none;
    transform: translateX(var(--_ring-x, 0px));
    transition: transform 260ms cubic-bezier(0.2, 0.9, 0.3, 1.35);
  }

  .ring-pulse {
    position: absolute;
    inset: -5px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 2px solid var(--fx-accent);
    opacity: 0;
  }

  .focus-ring {
    position: absolute;
    inset: -4px;
    border-radius: var(--fx-radius-pill, 999px);
    box-shadow: var(--fx-ring);
    opacity: 0;
    pointer-events: none;
    transition: opacity 140ms ease;
  }

  .control:focus-visible .focus-ring {
    opacity: 1;
  }

  :host([disabled]) .control {
    opacity: 0.45;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    user-select: none;
  }

  .label:empty {
    display: none;
  }
`;

const content = `
  <button class="control" part="control" type="button" role="switch" aria-checked="false">
    <span class="focus-ring" aria-hidden="true"></span>
    <span class="track" part="track">
      <span class="ring" part="ring" aria-hidden="true">
        <span class="ring-pulse"></span>
      </span>
      <span class="thumb" part="thumb"></span>
    </span>
  </button>
  <span class="label" part="label"></span>
`;

export class FxToggle extends FxElement {
  static get observedAttributes(): string[] {
    return ['checked', 'disabled', 'label'];
  }

  private control!: HTMLButtonElement;
  private thumb!: HTMLSpanElement;
  private ring!: HTMLSpanElement;
  private ringPulse!: HTMLSpanElement;
  private labelEl!: HTMLSpanElement;
  private labelId = '';
  private lastChecked = false;
  private didInit = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.control = this.query<HTMLButtonElement>('.control');
    this.thumb = this.query<HTMLSpanElement>('.thumb');
    this.ring = this.query<HTMLSpanElement>('.ring');
    this.ringPulse = this.query<HTMLSpanElement>('.ring-pulse');
    this.labelEl = this.query<HTMLSpanElement>('.label');

    uid += 1;
    this.labelId = `fx-toggle-label-${uid}`;
    this.labelEl.id = this.labelId;

    this.control.addEventListener('click', this.onClick);
    this.control.addEventListener('keydown', this.onKeyDown);
  }

  protected sync(): void {
    if (!this.control) return;

    const checked = this.flag('checked');
    const disabled = this.flag('disabled');
    const label = this.getAttribute('label') ?? '';

    this.control.setAttribute('aria-checked', String(checked));
    this.control.disabled = disabled;
    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    if (label) {
      this.control.setAttribute('aria-labelledby', this.labelId);
      this.control.removeAttribute('aria-label');
    } else {
      this.control.removeAttribute('aria-labelledby');
      this.control.setAttribute('aria-label', 'Toggle');
    }

    const travel = this.travel();
    this.ring.style.setProperty('--_ring-x', `${checked ? travel : 0}px`);

    if (!this.didInit) {
      this.didInit = true;
      this.lastChecked = checked;
      gsap.set(this.thumb, { x: checked ? travel : 0 });
      return;
    }

    const changed = checked !== this.lastChecked;
    this.lastChecked = checked;

    if (!changed) {
      gsap.to(this.thumb, {
        x: checked ? travel : 0,
        duration: duration('fast'),
        overwrite: 'auto',
      });
      return;
    }

    this.animateSwitch(checked, travel);
  }

  /**
   * Thumb travel measured from layout: track width minus both insets and the
   * thumb, so the resting gap on each side stays identical (mirrors the
   * 88x48 track → 38px knob geometry in toggle.exode).
   */
  private travel(): number {
    const track = this.thumb.parentElement;
    if (!track) return 20;

    // Border-box width; the track itself never carries a transform.
    const trackWidth = track.getBoundingClientRect().width;
    const thumbStyles = getComputedStyle(this.thumb);
    const trackStyles = getComputedStyle(track);
    const thumbWidth = parseFloat(thumbStyles.width);
    // `left` is offset from the padding box, so add the border to match the
    // visual gap on the outside edge.
    const gap =
      (parseFloat(thumbStyles.left) || 0) + (parseFloat(trackStyles.borderLeftWidth) || 0);

    if (!Number.isFinite(trackWidth) || trackWidth <= 0 || !Number.isFinite(thumbWidth)) {
      return 20;
    }

    return Math.max(0, trackWidth - thumbWidth - gap * 2);
  }

  private animateSwitch(checked: boolean, travel: number): void {
    const thumb = this.thumb;
    const target = checked ? travel : 0;

    gsap.killTweensOf(thumb);

    if (prefersReducedMotion()) {
      gsap.to(thumb, {
        x: target,
        scaleX: 1,
        duration: duration('instant'),
        overwrite: 'auto',
      });
      playToggle(checked);
      return;
    }

    const spring = springVars('tactile');

    gsap
      .timeline({ defaults: { overwrite: 'auto' } })
      .to(
        thumb,
        {
          scaleX: MOTION.toggleSquash,
          duration: 0.16,
          ease: 'power2.inOut',
        },
        0,
      )
      .to(
        thumb,
        {
          x: target,
          duration: spring.duration,
          ease: spring.ease,
        },
        0.16,
      )
      .to(
        thumb,
        {
          scaleX: 1,
          duration: spring.duration,
          ease: spring.ease,
        },
        0.16,
      );

    this.pulseRing();
    playToggle(checked);
  }

  private pulseRing(): void {
    if (prefersReducedMotion()) return;
    gsap.killTweensOf(this.ringPulse);
    gsap.fromTo(
      this.ringPulse,
      { opacity: 0.7, scale: 1 },
      {
        opacity: 0,
        scale: 1.9,
        duration: 0.5,
        delay: 0.18,
        ease: 'power4.out',
        clearProps: 'opacity,scale',
      },
    );
  }

  private toggle(): void {
    if (this.flag('disabled')) return;
    const next = !this.flag('checked');
    this.toggleAttribute('checked', next);
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { checked: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onClick = (): void => {
    this.toggle();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat) return;
    this.toggle();
  };
}

if (!customElements.get('fx-toggle')) {
  customElements.define('fx-toggle', FxToggle);
}
