import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { SPLIT_PANE_MOTION, splitPaneGripVars } from '../tokens/motion-4c';

type Orientation = 'horizontal' | 'vertical';

const ORIENTATIONS: readonly Orientation[] = ['horizontal', 'vertical'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const styles = `
  :host {
    --_divider: 12px;
    --_hairline: 2px;
    --_accent: var(--fx-accent);

    display: flex;
    flex-direction: row;
    width: 100%;
    min-width: 0;
    min-height: 0;
    height: 100%;
  }

  :host([hidden]) { display: none; }

  :host([orientation="vertical"]) {
    flex-direction: column;
  }

  .pane {
    position: relative;
    min-width: 0;
    min-height: 0;
    overflow: auto;
  }

  .pane-start {
    flex: 0 0 auto;
    flex-basis: var(--_position, 50%);
  }

  .pane-end {
    flex: 1 1 auto;
  }

  /* Divider ------------------------------------------------------------- */
  .divider {
    position: relative;
    flex: 0 0 var(--_divider);
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: stretch;
    cursor: col-resize;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
    background: transparent;
    border: 0;
    padding: 0;
    z-index: 2;
  }

  :host([orientation="vertical"]) .divider {
    cursor: row-resize;
  }

  .divider:focus-visible {
    outline: none;
  }

  .divider:focus-visible .hairline {
    box-shadow: var(--fx-ring);
  }

  /* Accent hairline that brightens on hover / drag / focus. */
  .hairline {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: var(--_hairline);
    transform: translateX(-50%);
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-border-strong);
    transition: background-color 160ms ease, box-shadow 160ms ease;
  }

  :host([orientation="vertical"]) .hairline {
    top: 50%;
    bottom: auto;
    left: 0;
    right: 0;
    width: auto;
    height: var(--_hairline);
    transform: translateY(-50%);
  }

  .divider[data-hover] .hairline,
  .divider[data-drag] .hairline,
  .divider:focus-visible .hairline {
    background: var(--_accent);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--_accent) 30%, transparent);
  }

  .divider[data-drag] .hairline {
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--_accent) 40%, transparent),
      0 0 12px color-mix(in srgb, var(--_accent) 45%, transparent);
  }

  /* Grip pill. */
  .grip {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 34px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated, #121316);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18));
    will-change: transform;
    transition: border-color 160ms ease, background-color 160ms ease;
  }

  :host([orientation="vertical"]) .grip {
    width: 34px;
    height: 16px;
  }

  .divider[data-hover] .grip,
  .divider[data-drag] .grip {
    border-color: color-mix(in srgb, var(--_accent) 50%, var(--fx-border-strong));
  }

  .grip::before,
  .grip::after {
    content: "";
    width: 2px;
    height: 2px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-ink-muted);
    box-shadow: 0 3px 0 var(--fx-ink-muted), 0 -3px 0 var(--fx-ink-muted);
    margin: 0 1.5px;
  }

  :host([orientation="vertical"]) .grip::before,
  :host([orientation="vertical"]) .grip::after {
    width: 2px;
    height: 2px;
    margin: 0;
    box-shadow: 3px 0 0 var(--fx-ink-muted), -3px 0 0 var(--fx-ink-muted), 6px 0 0 var(--fx-ink-muted), -6px 0 0 var(--fx-ink-muted);
  }

  :host([orientation="vertical"]) .grip::after { display: none; }

  .divider[data-hover] .grip::before,
  .divider[data-hover] .grip::after,
  .divider[data-drag] .grip::before,
  .divider[data-drag] .grip::after {
    background: var(--_accent);
    box-shadow: 0 3px 0 var(--_accent), 0 -3px 0 var(--_accent);
  }

  :host([orientation="vertical"]) .divider[data-hover] .grip::before,
  :host([orientation="vertical"]) .divider[data-drag] .grip::before {
    box-shadow: 3px 0 0 var(--_accent), -3px 0 0 var(--_accent), 6px 0 0 var(--_accent), -6px 0 0 var(--_accent);
  }

  .pane[hidden] { display: none !important; }

  @media (prefers-reduced-motion: reduce) {
    .hairline, .grip { transition: none; }
  }
`;

const content = `
  <div class="pane pane-start" part="pane-start"><slot name="start"></slot></div>
  <div class="divider" part="divider" role="separator" tabindex="0">
    <span class="hairline" aria-hidden="true"></span>
    <span class="grip" part="grip" aria-hidden="true"></span>
  </div>
  <div class="pane pane-end" part="pane-end"><slot name="end"></slot></div>
`;

export class FxSplitPane extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['orientation', 'position', 'min', 'max', 'default-position', 'disabled'];
  }

  private host!: HTMLElement;
  private divider!: HTMLDivElement;
  private grip!: HTMLSpanElement;

  private dragging = false;
  private activePointer: number | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.host = this;
    this.divider = this.query<HTMLDivElement>('.divider');
    this.grip = this.query<HTMLSpanElement>('.grip');

    this.divider.addEventListener('pointerdown', this.onPointerDown);
    this.divider.addEventListener('pointermove', this.onPointerMove);
    this.divider.addEventListener('pointerup', this.onPointerUp);
    this.divider.addEventListener('pointercancel', this.onPointerUp);
    this.divider.addEventListener('dblclick', this.onDoubleClick);
    this.divider.addEventListener('keydown', this.onKeyDown);
    this.divider.addEventListener('pointerenter', this.onPointerEnter);
    this.divider.addEventListener('pointerleave', this.onPointerLeave);
  }

  private safeOrientation(): Orientation {
    const raw = this.getAttribute('orientation');
    return ORIENTATIONS.includes(raw as Orientation) ? (raw as Orientation) : 'horizontal';
  }

  private min(): number {
    const raw = Number(this.getAttribute('min'));
    return Number.isFinite(raw) ? clamp(raw, 0, 100) : 15;
  }

  private max(): number {
    const raw = Number(this.getAttribute('max'));
    return Number.isFinite(raw) ? clamp(raw, 0, 100) : 85;
  }

  private position(): number {
    const raw = Number(this.getAttribute('position'));
    const value = Number.isFinite(raw) ? raw : 50;
    return clamp(value, this.min(), this.max());
  }

  private defaultPosition(): number {
    const raw = Number(this.getAttribute('default-position'));
    const value = Number.isFinite(raw) ? raw : 50;
    return clamp(value, this.min(), this.max());
  }

  protected sync(): void {
    if (!this.divider) return;

    const orientation = this.safeOrientation();
    if (this.getAttribute('orientation') !== orientation) setAttr(this, 'orientation', orientation);

    const position = this.position();
    if (this.getAttribute('position') !== String(position)) setAttr(this, 'position', String(position));

    const disabled = this.flag('disabled');
    this.divider.tabIndex = disabled ? -1 : 0;
    this.divider.setAttribute('aria-disabled', String(disabled));

    this.divider.setAttribute('aria-orientation', orientation);
    this.divider.setAttribute('aria-valuemin', String(this.min()));
    this.divider.setAttribute('aria-valuemax', String(this.max()));
    this.divider.setAttribute('aria-valuenow', String(Math.round(position)));
    this.divider.setAttribute('aria-valuetext', `${Math.round(position)}%`);

    this.applyPosition(position);
  }

  private applyPosition(position: number): void {
    const clamped = clamp(position, this.min(), this.max());
    // The start pane reads this as its flex-basis; flexbox handles both axes.
    this.host.style.setProperty('--_position', `${clamped}%`);
  }

  private positionFromPointer(event: PointerEvent): number {
    const rect = this.host.getBoundingClientRect();
    const horizontal = this.safeOrientation() === 'horizontal';
    const dimension = horizontal ? rect.width : rect.height;
    if (dimension <= 0) return this.position();
    const offset = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
    return clamp((offset / dimension) * 100, this.min(), this.max());
  }

  private commit(position: number): void {
    const clamped = clamp(position, this.min(), this.max());
    const rounded = Math.round(clamped * 100) / 100;
    const previous = this.position();
    // The attribute already mirrors the live value, so a no-op move is silent.
    if (rounded === previous) return;

    setAttr(this, 'position', String(rounded));
    this.applyPosition(rounded);
    this.divider.setAttribute('aria-valuenow', String(Math.round(rounded)));
    this.divider.setAttribute('aria-valuetext', `${Math.round(rounded)}%`);

    this.dispatchEvent(
      new CustomEvent('fx-resize', {
        detail: { position: rounded },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private animateGrip(to: number): void {
    if (prefersReducedMotion()) {
      gsap.set(this.grip, { scale: to });
      return;
    }
    const vars = splitPaneGripVars();
    gsap.to(this.grip, { scale: to, duration: vars.duration, ease: vars.ease, overwrite: 'auto' });
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (this.flag('disabled') || event.button !== 0) return;
    this.dragging = true;
    this.activePointer = event.pointerId;
    this.divider.setPointerCapture(event.pointerId);
    this.divider.setAttribute('data-drag', '');
    this.divider.focus({ preventScroll: true });

    if (!prefersReducedMotion()) {
      const vars = splitPaneGripVars();
      gsap.to(this.grip, {
        scaleX: this.safeOrientation() === 'horizontal' ? SPLIT_PANE_MOTION.dragScale : 1,
        scaleY: this.safeOrientation() === 'vertical' ? SPLIT_PANE_MOTION.dragScale : 1,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      });
    }

    this.commit(this.positionFromPointer(event));
    event.preventDefault();
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.activePointer) return;
    this.commit(this.positionFromPointer(event));
  };

  private onPointerUp = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.activePointer) return;
    this.dragging = false;
    this.activePointer = null;
    this.divider.removeAttribute('data-drag');
    if (this.divider.hasPointerCapture(event.pointerId)) {
      this.divider.releasePointerCapture(event.pointerId);
    }
    this.animateGrip(1);
    playTick();
  };

  private onDoubleClick = (): void => {
    if (this.flag('disabled')) return;
    this.commit(this.defaultPosition());
    playTick();
  };

  private onPointerEnter = (): void => {
    if (this.flag('disabled') || this.dragging) return;
    this.divider.setAttribute('data-hover', '');
    this.animateGrip(SPLIT_PANE_MOTION.hoverScale);
  };

  private onPointerLeave = (): void => {
    this.divider.removeAttribute('data-hover');
    if (!this.dragging) this.animateGrip(1);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;

    const horizontal = this.safeOrientation() === 'horizontal';
    const step = event.shiftKey ? SPLIT_PANE_MOTION.shiftStep : SPLIT_PANE_MOTION.step;
    const current = this.position();
    let next: number | null = null;

    if (horizontal) {
      if (event.key === 'ArrowRight') next = current + step;
      else if (event.key === 'ArrowLeft') next = current - step;
    } else {
      if (event.key === 'ArrowDown') next = current + step;
      else if (event.key === 'ArrowUp') next = current - step;
    }

    if (event.key === 'Home') next = this.min();
    else if (event.key === 'End') next = this.max();

    if (next === null) return;
    event.preventDefault();

    this.animateGrip(SPLIT_PANE_MOTION.hoverScale);
    this.commit(next);
    gsap.delayedCall(0.16, () => {
      if (!this.dragging) this.animateGrip(1);
    });
    playTick();
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.grip);
  }
}

if (!customElements.get('fx-split-pane')) {
  customElements.define('fx-split-pane', FxSplitPane);
}
