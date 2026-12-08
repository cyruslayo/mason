import { gsap } from 'gsap';

import { playTick } from '../tokens/audio';
import { duration, prefersReducedMotion, springVars } from '../tokens/motion';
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
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 0;
    border-radius: var(--fx-radius-pill, 999px);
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

  .ring {
    position: relative;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: var(--fx-radius-pill, 999px);
    box-shadow: inset 0 0 0 1.5px var(--fx-border-strong);
    transition: box-shadow 160ms ease;
  }

  :host([checked]) .ring {
    box-shadow: inset 0 0 0 1.5px var(--fx-accent, #5e6ad2);
  }

  :host(:not([checked])) .control:hover .ring {
    box-shadow: inset 0 0 0 1.5px var(--fx-ink-muted);
  }

  .control:focus-visible .ring,
  :host([checked]) .control:focus-visible .ring,
  :host(:not([checked])) .control:hover:focus-visible .ring {
    box-shadow: var(--fx-ring), inset 0 0 0 1.5px var(--fx-accent, #5e6ad2);
  }

  .dot {
    width: 10px;
    height: 10px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent, #5e6ad2);
    opacity: 0;
    transform: scale(0.4);
    will-change: transform, opacity;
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

  :host([disabled]) .control,
  :host([group-disabled]) .control {
    opacity: 0.45;
  }

  :host([disabled]) .label,
  :host([group-disabled]) .label {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const content = `
  <button class="control" part="control" type="button" role="radio" aria-checked="false">
    <span class="ring" part="ring">
      <span class="dot" part="dot" aria-hidden="true"></span>
    </span>
  </button>
  <span class="label" part="label"></span>
`;

export class FxRadio extends FxElement {
  static get observedAttributes(): string[] {
    return ['checked', 'disabled', 'group-disabled', 'label', 'value'];
  }

  private control!: HTMLButtonElement;
  private dot!: HTMLSpanElement;
  private labelEl!: HTMLSpanElement;
  private labelId = '';
  private lastChecked = false;
  private didInit = false;
  private roving = true;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.control = this.query<HTMLButtonElement>('.control');
    this.dot = this.query<HTMLSpanElement>('.dot');
    this.labelEl = this.query<HTMLSpanElement>('.label');

    uid += 1;
    this.labelId = `fx-radio-label-${uid}`;
    this.labelEl.id = this.labelId;

    this.control.addEventListener('click', this.onClick);
    this.control.addEventListener('keydown', this.onKeyDown);
    this.labelEl.addEventListener('click', this.onLabelClick);
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    if (this.getAttribute('value') !== next) this.setAttribute('value', next);
  }

  public isDisabled(): boolean {
    return this.hasAttribute('disabled') || this.hasAttribute('group-disabled');
  }

  /** Roving tabindex entry: the group marks exactly one radio as the tab stop. */
  public setRoving(active: boolean): void {
    this.roving = active;
    if (this.control) {
      this.control.tabIndex = active && !this.isDisabled() ? 0 : -1;
    }
  }

  protected sync(): void {
    if (!this.control) return;

    const disabled = this.isDisabled();
    const checked = this.flag('checked');
    const label = this.getAttribute('label') ?? '';
    const value = this.value;

    this.control.disabled = disabled;
    this.control.tabIndex = !disabled && this.roving ? 0 : -1;
    this.control.setAttribute('aria-checked', String(checked));
    this.control.setAttribute('aria-disabled', String(disabled));

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    if (label) {
      this.control.setAttribute('aria-labelledby', this.labelId);
      this.control.removeAttribute('aria-label');
    } else {
      this.control.removeAttribute('aria-labelledby');
      this.control.setAttribute('aria-label', value ? `Option ${value}` : 'Option');
    }

    if (!this.didInit) {
      this.didInit = true;
      this.lastChecked = checked;
      this.render(checked, false);
      return;
    }

    if (checked !== this.lastChecked) {
      this.lastChecked = checked;
      this.render(checked, true);
      if (checked) playTick();
    }
  }

  private render(checked: boolean, animate: boolean): void {
    if (!animate || prefersReducedMotion()) {
      gsap.set(this.dot, { scale: checked ? 1 : 0.4, opacity: checked ? 1 : 0 });
      return;
    }

    if (checked) {
      // Elastic overshoot mirrors the reference dot's 1.35 mid-key pop.
      const spring = springVars('elastic');
      gsap.fromTo(
        this.dot,
        { scale: 0.4, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: spring.duration,
          ease: spring.ease,
          overwrite: 'auto',
        },
      );
    } else {
      gsap.to(this.dot, {
        scale: 0.4,
        opacity: 0,
        duration: duration('fast'),
        ease: 'power2.in',
        overwrite: 'auto',
      });
    }
  }

  private request(): void {
    if (this.isDisabled()) return;

    const value = this.value;
    this.dispatchEvent(
      new CustomEvent('fx-radio-request', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );

    // Standalone radios (no group) own their own selection.
    if (!this.closest('fx-radio-group') && !this.flag('checked')) {
      this.setAttribute('checked', '');
      this.dispatchEvent(
        new CustomEvent('fx-change', {
          detail: { value },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private onClick = (): void => {
    this.request();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat) return;
    this.request();
  };

  private onLabelClick = (): void => {
    this.request();
  };
}

if (!customElements.get('fx-radio')) {
  customElements.define('fx-radio', FxRadio);
}
