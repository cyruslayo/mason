import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { AriaForwarding, screenReaderStyles, setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import '../atoms/fx-close-button';
import '../atoms/fx-icon';
import '../atoms/fx-kbd';
import '../atoms/fx-spinner';

const styles = `
  ${screenReaderStyles}

  :host {
    display: block;
    width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .control {
    position: relative;
    display: flex;
    align-items: center;
    gap: 9px;
    width: 100%;
    min-height: 38px;
    padding: 0 10px 0 12px;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
    border: 1px solid var(--fx-border-strong);
    transition:
      border-color 160ms ease,
      box-shadow 160ms ease,
      background-color 160ms ease;
  }

  .control[data-focused],
  .control:focus-within {
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .control[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .leading {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    color: var(--fx-ink-muted);
  }

  .spinner[hidden],
  .search-icon[hidden] {
    display: none;
  }

  .input {
    flex: 1;
    min-width: 0;
    width: 100%;
    height: 36px;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    appearance: none;
    caret-color: var(--fx-accent);
  }

  .input::placeholder {
    color: var(--fx-ink-muted);
    opacity: 0.8;
  }

  .input:disabled {
    cursor: not-allowed;
  }

  .input::-webkit-search-cancel-button,
  .input::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
    display: none;
  }

  /* Both affixes share one grid cell so the cross-fade never shifts layout. */
  .trailing {
    display: inline-grid;
    place-items: center;
    flex: none;
  }

  .trailing[hidden] {
    display: none;
  }

  .kbd,
  .clear {
    grid-area: 1 / 1;
    visibility: hidden;
    opacity: 0;
  }

  .clear {
    margin-right: -4px;
  }

  @media (prefers-reduced-motion: reduce) {
    .control {
      transition: none;
    }
  }
`;

const content = `
  <span class="control" part="control">
    <span class="leading" part="leading">
      <fx-icon class="search-icon" part="icon" name="search" size="sm"></fx-icon>
      <fx-spinner class="spinner" part="spinner" size="xs" hidden></fx-spinner>
    </span>
    <input class="input" part="input" type="search" autocomplete="off" spellcheck="false" />
    <span class="trailing" part="trailing" hidden>
      <fx-kbd class="kbd" part="kbd" size="sm"></fx-kbd>
      <fx-close-button class="clear" part="clear" size="sm" label="Clear search"></fx-close-button>
    </span>
  </span>
`;

export class FxSearchInput extends FxElement {
  static get observedAttributes(): string[] {
    return [
      'value',
      'placeholder',
      'shortcut',
      'loading',
      'clearable',
      'disabled',
      'aria-label',
      'required',
      'invalid',
      'aria-required',
      'aria-invalid',
      'aria-describedby',
      'aria-description',
    ];
  }

  private control!: HTMLSpanElement;
  private searchIcon!: HTMLElement;
  private spinner!: HTMLElement;
  private input!: HTMLInputElement;
  private trailing!: HTMLSpanElement;
  private kbd!: HTMLElement;
  private clearButton!: HTMLElement;
  private aria!: AriaForwarding;
  private shortcut = '';
  private clearable = true;
  private hasText = false;
  private lastValue = '';
  private didSync = false;
  private pendingFocus: FocusOptions | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.control = this.query<HTMLSpanElement>('.control');
    this.searchIcon = this.query<HTMLElement>('.search-icon');
    this.spinner = this.query<HTMLElement>('.spinner');
    this.input = this.query<HTMLInputElement>('.input');
    this.trailing = this.query<HTMLSpanElement>('.trailing');
    this.kbd = this.query<HTMLElement>('.kbd');
    this.clearButton = this.query<HTMLElement>('.clear');

    this.input.addEventListener('input', this.onInput);
    this.input.addEventListener('keydown', this.onKeyDown);
    this.input.addEventListener('focus', this.onFocus);
    this.input.addEventListener('blur', this.onBlur);
    this.clearButton.addEventListener('fx-close', this.onClearClick);

    this.aria = new AriaForwarding(this, this.input, this.root);
  }

  public get value(): string {
    return this.input ? this.input.value : (this.getAttribute('value') ?? '');
  }

  public set value(next: string) {
    setAttr(this, 'value', next);
  }

  public focusInput(): void {
    this.input?.focus();
  }

  /**
   * Focus the internal `<input>` directly. Calls made before the host is
   * connected/render complete are queued and flushed on connection.
   */
  public focus(options?: FocusOptions): void {
    if (this.input) {
      this.input.focus(options);
      return;
    }
    this.pendingFocus = options ?? {};
  }

  public blur(): void {
    this.input?.blur();
  }

  public select(): void {
    this.input?.select();
  }

  public setSelectionRange(start: number | null, end: number | null, direction: 'forward' | 'backward' | 'none' = 'none'): void {
    this.input?.setSelectionRange(start, end, direction);
  }

  public get selectionStart(): number | null {
    return this.input ? this.input.selectionStart : null;
  }

  public set selectionStart(value: number | null) {
    if (this.input) this.input.selectionStart = value;
  }

  public get selectionEnd(): number | null {
    return this.input ? this.input.selectionEnd : null;
  }

  public set selectionEnd(value: number | null) {
    if (this.input) this.input.selectionEnd = value;
  }

  public get selectionDirection(): 'forward' | 'backward' | 'none' | null {
    return this.input ? this.input.selectionDirection : null;
  }

  public set selectionDirection(value: 'forward' | 'backward' | 'none' | null) {
    if (this.input) this.input.selectionDirection = value;
  }

  private crossfade(element: HTMLElement, show: boolean, animate: boolean): void {
    element.toggleAttribute('inert', !show);
    if (show) element.removeAttribute('aria-hidden');
    else element.setAttribute('aria-hidden', 'true');

    gsap.killTweensOf(element);

    if (!animate || prefersReducedMotion()) {
      gsap.set(element, { opacity: show ? 1 : 0 });
      element.style.visibility = show ? 'visible' : 'hidden';
      return;
    }

    element.style.visibility = 'visible';
    gsap.to(element, {
      opacity: show ? 1 : 0,
      duration: show ? 0.16 : 0.12,
      ease: show ? 'power2.out' : 'power2.in',
      overwrite: 'auto',
      onComplete: () => {
        if (!show) element.style.visibility = 'hidden';
      },
    });
  }

  private updateTrailing(animate: boolean): void {
    const showKbd = this.shortcut.length > 0 && !this.hasText;
    const showClear = this.hasText && this.clearable;
    const anyActive = showKbd || showClear;

    if (!anyActive) {
      if (!animate || prefersReducedMotion() || this.trailing.hidden) {
        this.crossfade(this.kbd, false, false);
        this.crossfade(this.clearButton, false, false);
        this.trailing.hidden = true;
        return;
      }

      this.crossfade(this.kbd, false, true);
      this.clearButton.toggleAttribute('inert', true);
      this.clearButton.setAttribute('aria-hidden', 'true');
      gsap.to(this.clearButton, {
        opacity: 0,
        duration: 0.12,
        ease: 'power2.in',
        overwrite: 'auto',
        onComplete: () => {
          this.clearButton.style.visibility = 'hidden';
          this.trailing.hidden = true;
        },
      });
      return;
    }

    this.trailing.hidden = false;
    this.crossfade(this.kbd, showKbd, animate);
    this.crossfade(this.clearButton, showClear, animate);
  }

  protected sync(): void {
    if (!this.input) return;

    const placeholder = this.getAttribute('placeholder') ?? 'Search...';
    const disabled = this.flag('disabled');
    const loading = this.flag('loading');
    const value = this.getAttribute('value') ?? '';

    this.shortcut = this.getAttribute('shortcut') ?? '';
    this.clearable = this.getAttribute('clearable') !== 'false';

    this.input.placeholder = placeholder;
    this.input.disabled = disabled;
    this.input.setAttribute(
      'aria-label',
      this.getAttribute('aria-label') ?? (placeholder || 'Search'),
    );

    this.control.toggleAttribute('data-disabled', disabled);
    this.searchIcon.hidden = loading;
    this.spinner.hidden = !loading;
    this.aria.sync();

    this.kbd.textContent = this.shortcut;

    if (value !== this.lastValue && this.root.activeElement !== this.input) {
      this.input.value = value;
    }
    this.lastValue = value;

    const hasText = this.input.value.length > 0;
    const changed = hasText !== this.hasText;
    this.hasText = hasText;

    this.updateTrailing(this.didSync && changed);
    this.didSync = true;
  }

  private onInput = (): void => {
    const next = this.input.value;
    this.lastValue = next;
    setAttr(this, 'value', next);

    this.dispatchEvent(
      new CustomEvent('fx-input', {
        detail: { value: next },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      if (this.input.value.length > 0) {
        event.preventDefault();
        this.clear(true);
      }
      return;
    }

    if (event.key === 'Enter') {
      this.dispatchEvent(
        new CustomEvent('fx-submit', {
          detail: { value: this.input.value },
          bubbles: true,
          composed: true,
        }),
      );
    }
  };

  private onClearClick = (): void => {
    this.clear(false);
  };

  private clear(withSound: boolean): void {
    if (this.input.value.length === 0) {
      this.input.focus();
      return;
    }

    this.input.value = '';
    this.lastValue = '';
    setAttr(this, 'value', '');

    if (withSound) playTick();

    this.dispatchEvent(
      new CustomEvent('fx-clear', {
        detail: { value: '' },
        bubbles: true,
        composed: true,
      }),
    );
    this.dispatchEvent(
      new CustomEvent('fx-input', {
        detail: { value: '' },
        bubbles: true,
        composed: true,
      }),
    );

    this.input.focus();
  }

  private onFocus = (): void => {
    this.control.toggleAttribute('data-focused', true);
  };

  private onBlur = (): void => {
    this.control.toggleAttribute('data-focused', false);
  };

  connectedCallback(): void {
    super.connectedCallback();
    if (this.pendingFocus) {
      const options = this.pendingFocus;
      this.pendingFocus = null;
      this.input?.focus(options);
    }
  }

  disconnectedCallback(): void {
    this.aria?.disconnect();
    gsap.killTweensOf([this.kbd, this.clearButton]);
  }
}

if (!customElements.get('fx-search-input')) {
  customElements.define('fx-search-input', FxSearchInput);
}
