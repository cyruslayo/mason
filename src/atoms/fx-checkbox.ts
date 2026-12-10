import { gsap } from 'gsap';

import { playToggle } from '../tokens/audio';
import { CHECKBOX_MOTION, duration, prefersReducedMotion, springVars } from '../tokens/motion';
import { FxElement } from './base';

let uid = 0;

type CheckState = 'unchecked' | 'checked' | 'mixed';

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
    justify-content: center;
    padding: 0;
    border: 0;
    border-radius: var(--fx-radius-sm, 6px);
    background: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .control:focus-visible {
    outline: none;
  }

  .control:disabled {
    cursor: not-allowed;
  }

  .box {
    position: relative;
    display: block;
    width: 20px;
    height: 20px;
    border-radius: var(--fx-radius-sm, 6px);
    background: transparent;
    box-shadow: inset 0 0 0 1.5px var(--fx-border-strong);
    overflow: hidden;
    transition: box-shadow 160ms ease;
  }

  :host(:not([checked]):not([indeterminate])) .control:hover .box {
    box-shadow: inset 0 0 0 1.5px var(--fx-ink-muted);
  }

  :host([checked]) .box,
  :host([indeterminate]) .box {
    box-shadow: none;
  }

  .control:focus-visible .box,
  :host([checked]) .control:focus-visible .box,
  :host([indeterminate]) .control:focus-visible .box,
  :host(:not([checked]):not([indeterminate])) .control:hover:focus-visible .box {
    box-shadow: var(--fx-ring);
  }

  .fill {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--fx-accent, #5e6ad2);
    opacity: 0;
    transform: scale(${CHECKBOX_MOTION.popFromScale});
    will-change: transform, opacity;
  }

  .tick {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 12px;
    height: 12px;
    margin: -6px 0 0 -6px;
    opacity: 0;
    overflow: visible;
  }

  .tick-path {
    fill: none;
    stroke: var(--fx-on-accent, #fff);
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }

  .dash {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 9px;
    height: 2.4px;
    margin: -1.2px 0 0 -4.5px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-on-accent, #fff);
    opacity: 0;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    user-select: none;
    cursor: pointer;
  }

  .label:empty {
    display: none;
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .description {
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.4;
    color: var(--fx-text-muted, var(--fx-ink-muted));
    letter-spacing: 0.01em;
  }

  .description[hidden] {
    display: none;
  }

  .description-text:empty {
    display: none;
  }

  :host([disabled]) .control {
    opacity: 0.45;
  }

  :host([disabled]) .label,
  :host([disabled]) .description {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const content = `
  <button class="control" part="control" type="button" role="checkbox" aria-checked="false">
    <span class="box" part="box">
      <span class="fill" part="fill" aria-hidden="true"></span>
      <svg class="tick" part="tick" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path class="tick-path" pathLength="1" d="M2.4 6.3 L4.8 8.7 L9.6 3.6"/>
      </svg>
      <span class="dash" part="dash" aria-hidden="true"></span>
    </span>
  </button>
  <span class="text" part="text">
    <span class="label" part="label"></span>
    <span class="description" part="description" hidden>
      <span class="description-text"></span>
      <slot name="description"></slot>
    </span>
  </span>
`;

export class FxCheckbox extends FxElement {
  static get observedAttributes(): string[] {
    return ['checked', 'indeterminate', 'disabled', 'label', 'description'];
  }

  private control!: HTMLButtonElement;
  private fill!: HTMLSpanElement;
  private tick!: SVGElement;
  private tickPath!: SVGPathElement;
  private dash!: HTMLSpanElement;
  private labelEl!: HTMLSpanElement;
  private descriptionEl!: HTMLSpanElement;
  private descriptionTextEl!: HTMLSpanElement;
  private descriptionSlot!: HTMLSlotElement;
  private labelId = '';
  private descriptionId = '';
  private lastState: CheckState = 'unchecked';
  private didInit = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.control = this.query<HTMLButtonElement>('.control');
    this.fill = this.query<HTMLSpanElement>('.fill');
    this.tick = this.query<SVGElement>('.tick');
    this.tickPath = this.query<SVGPathElement>('.tick-path');
    this.dash = this.query<HTMLSpanElement>('.dash');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.descriptionEl = this.query<HTMLSpanElement>('.description');
    this.descriptionTextEl = this.query<HTMLSpanElement>('.description-text');
    this.descriptionSlot = this.query<HTMLSlotElement>('slot[name="description"]');

    uid += 1;
    this.labelId = `fx-checkbox-label-${uid}`;
    this.descriptionId = `fx-checkbox-description-${uid}`;
    this.labelEl.id = this.labelId;
    this.descriptionEl.id = this.descriptionId;

    this.control.addEventListener('click', this.onClick);
    this.control.addEventListener('keydown', this.onKeyDown);
    this.labelEl.addEventListener('click', this.onLabelClick);
    this.descriptionSlot.addEventListener('slotchange', this.onDescriptionSlotChange);
  }

  public get value(): string {
    return this.getAttribute('value') ?? 'on';
  }

  public get description(): string {
    return this.getAttribute('description') ?? '';
  }

  public set description(next: string) {
    if (next) this.setAttribute('description', next);
    else this.removeAttribute('description');
  }

  protected sync(): void {
    if (!this.control) return;

    const disabled = this.flag('disabled');
    const indeterminate = this.flag('indeterminate');
    const checked = !indeterminate && this.flag('checked');
    const state: CheckState = indeterminate ? 'mixed' : checked ? 'checked' : 'unchecked';
    const label = this.getAttribute('label') ?? '';

    this.control.disabled = disabled;
    this.control.tabIndex = disabled ? -1 : 0;
    this.control.setAttribute('aria-checked', indeterminate ? 'mixed' : String(checked));
    this.control.setAttribute('aria-disabled', String(disabled));

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    const description = this.getAttribute('description') ?? '';
    const hasSlottedDescription = this.descriptionSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    const hasDescription = description.length > 0 || hasSlottedDescription;

    this.descriptionTextEl.textContent = description;
    this.descriptionEl.hidden = !hasDescription;

    if (hasDescription) {
      const ids = (this.control.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter((id) => id.length > 0 && id !== this.descriptionId);
      ids.unshift(this.descriptionId);
      this.control.setAttribute('aria-describedby', ids.join(' '));
    } else {
      const ids = (this.control.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter((id) => id.length > 0 && id !== this.descriptionId);
      if (ids.length > 0) this.control.setAttribute('aria-describedby', ids.join(' '));
      else this.control.removeAttribute('aria-describedby');
    }

    if (label) {
      this.control.setAttribute('aria-labelledby', this.labelId);
      this.control.removeAttribute('aria-label');
    } else {
      this.control.removeAttribute('aria-labelledby');
      this.control.setAttribute('aria-label', 'Checkbox');
    }

    if (!this.didInit) {
      this.didInit = true;
      this.lastState = state;
      this.render(state, false);
      return;
    }

    if (state !== this.lastState) {
      this.lastState = state;
      this.render(state, true);
      playToggle(state !== 'unchecked');
    }
  }

  private render(state: CheckState, animate: boolean): void {
    const on = state !== 'unchecked';
    const checked = state === 'checked';
    const mixed = state === 'mixed';

    if (!animate || prefersReducedMotion()) {
      gsap.set(this.fill, {
        scale: on ? 1 : CHECKBOX_MOTION.popFromScale,
        opacity: on ? 1 : 0,
      });
      gsap.set(this.tick, { opacity: checked ? 1 : 0 });
      gsap.set(this.tickPath, { strokeDashoffset: checked ? 0 : 1 });
      gsap.set(this.dash, { opacity: mixed ? 1 : 0 });
      return;
    }

    const spring = springVars('snappy');

    // Pop the fill from its 0.4 rest scale; gsap.to reads the live values so a
    // mixed → checked swap only draws the tick without re-popping the box.
    gsap.to(this.fill, {
      scale: on ? 1 : CHECKBOX_MOTION.popFromScale,
      opacity: on ? 1 : 0,
      duration: spring.duration,
      ease: spring.ease,
      overwrite: 'auto',
    });

    gsap.to(this.tick, {
      opacity: checked ? 1 : 0,
      duration: checked ? 0.12 : 0.08,
      delay: checked ? CHECKBOX_MOTION.tickDrawDelay : 0,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    // pathLength=1 normalises the dash maths so it is independent of glyph size.
    gsap.to(this.tickPath, {
      strokeDashoffset: checked ? 0 : 1,
      duration: checked ? CHECKBOX_MOTION.tickDrawDuration : duration('fast'),
      delay: checked ? CHECKBOX_MOTION.tickDrawDelay : 0,
      ease: CHECKBOX_MOTION.easing.outQuart,
      overwrite: 'auto',
    });

    gsap.to(this.dash, {
      opacity: mixed ? 1 : 0,
      duration: 0.12,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  private toggle(): void {
    if (this.flag('disabled')) return;

    if (this.flag('indeterminate')) {
      // Promote mixed → checked: set checked first so the intermediate sync
      // never flashes an "unchecked" state.
      if (!this.flag('checked')) this.setAttribute('checked', '');
      this.removeAttribute('indeterminate');
    } else {
      this.toggleAttribute('checked', !this.flag('checked'));
    }

    this.emitChange();
  }

  private emitChange(): void {
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: {
          checked: this.flag('checked'),
          indeterminate: this.flag('indeterminate'),
          value: this.value,
        },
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

  private onLabelClick = (): void => {
    this.toggle();
  };

  private onDescriptionSlotChange = (): void => {
    this.sync();
  };
}

if (!customElements.get('fx-checkbox')) {
  customElements.define('fx-checkbox', FxCheckbox);
}
