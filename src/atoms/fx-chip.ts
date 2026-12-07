import { gsap } from 'gsap';

import { playTick } from '../tokens/audio';
import { duration, prefersReducedMotion, springVars } from '../tokens/motion';
import { FxElement } from './base';
import './fx-close-button';

type ChipVariant = 'default' | 'accent' | 'outline';

const VARIANTS: readonly ChipVariant[] = ['default', 'accent', 'outline'];

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    height: 28px;
    padding: 0 12px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1;
    white-space: nowrap;
    user-select: none;
    will-change: transform;
    transition:
      background-color 150ms ease,
      border-color 150ms ease,
      color 150ms ease,
      box-shadow 150ms ease;
  }

  :host([variant="accent"]) .chip {
    background: color-mix(in srgb, var(--fx-accent) 16%, transparent);
    border-color: color-mix(in srgb, var(--fx-accent) 40%, transparent);
    color: var(--fx-accent-text, var(--fx-accent));
  }

  :host([variant="outline"]) .chip {
    background: transparent;
    border-color: var(--fx-border-strong);
  }

  :host([selectable]) .chip {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  :host([selectable]:not([selected])) .chip:hover {
    background: var(--fx-surface-hover);
  }

  :host([selected]) .chip {
    background: var(--fx-accent);
    border-color: transparent;
    color: var(--fx-on-accent);
  }

  :host([selected][variant="outline"]) .chip {
    background: color-mix(in srgb, var(--fx-accent) 16%, transparent);
    border-color: var(--fx-accent);
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .chip:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .label {
    display: inline-flex;
    align-items: center;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .close {
    margin-right: -7px;
    margin-left: 1px;
  }

  .close[hidden] {
    display: none;
  }

  :host([disabled]) .chip {
    cursor: not-allowed;
    opacity: 0.45;
  }
`;

const content = `
  <div class="chip" part="chip">
    <span class="label" part="label"><slot></slot></span>
    <fx-close-button class="close" part="close" size="sm" label="Remove" hidden></fx-close-button>
  </div>
`;

export class FxChip extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['variant', 'selectable', 'selected', 'removable', 'disabled'];
  }

  private chipEl!: HTMLDivElement;
  private close!: HTMLElement;
  private removing = false;
  private didInit = false;
  private lastSelected = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.chipEl = this.query<HTMLDivElement>('.chip');
    this.close = this.query<HTMLElement>('.close');

    this.chipEl.addEventListener('click', this.onClick);
    this.chipEl.addEventListener('keydown', this.onKeyDown);
    this.close.addEventListener('fx-close', this.onClose);
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  private safeVariant(): ChipVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as ChipVariant) ? (raw as ChipVariant) : 'default';
  }

  protected sync(): void {
    if (!this.chipEl) return;

    const selectable = this.flag('selectable');
    const selected = this.flag('selected');
    const removable = this.flag('removable');
    const disabled = this.flag('disabled');

    if (!this.hasAttribute('variant') || !VARIANTS.includes(this.getAttribute('variant') as ChipVariant)) {
      this.setAttribute('variant', this.safeVariant());
    }

    const role = selectable ? 'button' : null;
    if (role) this.chipEl.setAttribute('role', role);
    else this.chipEl.removeAttribute('role');

    this.chipEl.tabIndex = selectable && !disabled ? 0 : -1;
    if (selectable) this.chipEl.setAttribute('aria-pressed', String(selected));
    else this.chipEl.removeAttribute('aria-pressed');
    this.chipEl.setAttribute('aria-disabled', String(disabled));

    this.close.hidden = !removable;
    if (removable) {
      this.close.toggleAttribute('disabled', disabled);
    }

    if (!this.didInit) {
      this.didInit = true;
      this.lastSelected = selected;
      return;
    }

    if (selected !== this.lastSelected) {
      this.lastSelected = selected;
      this.pop();
    }
  }

  private pop(): void {
    if (prefersReducedMotion()) return;
    const spring = springVars('snappy');
    gsap.fromTo(
      this.chipEl,
      { scale: 0.94 },
      { scale: 1, duration: spring.duration, ease: spring.ease, overwrite: 'auto' },
    );
  }

  private toggle(): void {
    if (this.flag('disabled') || !this.flag('selectable')) return;

    const next = !this.flag('selected');
    this.toggleAttribute('selected', next);
    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { selected: next, value: this.value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private dismiss(): void {
    if (this.removing || this.flag('disabled')) return;
    this.removing = true;

    const finish = (): void => {
      this.setAttribute('hidden', '');
      this.dispatchEvent(
        new CustomEvent('fx-remove', {
          detail: { value: this.value },
          bubbles: true,
          composed: true,
        }),
      );
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    gsap.to(this.chipEl, {
      scale: 0.8,
      opacity: 0,
      duration: duration('fast'),
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: finish,
    });
  }

  private onClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    if (target && target === this.close) return;
    this.toggle();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    const target = event.target as Element | null;
    if (target && target === this.close) return;
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat) return;
    this.toggle();
  };

  private onClose = (event: Event): void => {
    event.stopPropagation();
    this.dismiss();
  };
}

if (!customElements.get('fx-chip')) {
  customElements.define('fx-chip', FxChip);
}
