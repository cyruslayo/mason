import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid, setAttr, shakeElement } from '../atoms/form-utils';
import { playError, playTick } from '../tokens/audio';
import { prefersReducedMotion, springVars } from '../tokens/motion';
import '../atoms/fx-chip';

const parseValues = (raw: string | null): string[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is string => typeof entry === 'string');
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: block;
    width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
    min-width: 0;
    will-change: transform;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    cursor: default;
    transition: color 160ms ease;
  }

  .label:empty {
    display: none;
  }

  .control {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-width: 0;
    min-height: 38px;
    padding: 5px 10px;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
    border: 1px solid var(--fx-border-strong);
    transition:
      border-color 160ms ease,
      box-shadow 160ms ease,
      background-color 160ms ease;
  }

  .control[data-focused] {
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .control[data-error] {
    border-color: var(--fx-danger);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--fx-danger) 22%, transparent);
  }

  .control[data-error][data-focused] {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--fx-danger) 30%, transparent);
  }

  .control[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .chips {
    display: contents;
  }

  .input {
    flex: 1 1 80px;
    min-width: 80px;
    height: 26px;
    padding: 0 2px;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    caret-color: var(--fx-accent);
  }

  .input::placeholder {
    color: var(--fx-ink-muted);
    opacity: 0.8;
  }

  .input:disabled {
    cursor: not-allowed;
  }

  .message {
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.35;
    letter-spacing: 0.01em;
    color: var(--fx-ink-muted);
    transition: color 160ms ease;
  }

  .message:empty {
    display: none;
  }

  .message[data-error] {
    color: var(--fx-danger);
  }

  @media (prefers-reduced-motion: reduce) {
    .control,
    .label,
    .message {
      transition: none;
    }
  }
`;

const content = `
  <div class="field" part="field">
    <label class="label" part="label"></label>
    <div class="control" part="control">
      <span class="chips" part="chips"></span>
      <input class="input" part="input" type="text" autocomplete="off" />
    </div>
    <span class="message" part="message" aria-live="polite"></span>
  </div>
`;

export class FxTagInput extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'label',
      'placeholder',
      'values',
      'max',
      'allow-duplicates',
      'delimiters',
      'error',
      'disabled',
    ];
  }

  private labelEl!: HTMLLabelElement;
  private control!: HTMLDivElement;
  private chips!: HTMLSpanElement;
  private input!: HTMLInputElement;
  private message!: HTMLSpanElement;

  private tags: string[] = [];
  private delimiters: string[] = [','];
  private max: number | null = null;
  private lastValues: string | null = null;
  private lastDisabled: boolean | null = null;
  private readonly inputId = nextUid('fx-tag-input');
  private readonly messageId = nextUid('fx-tag-input-message');

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.labelEl = this.query<HTMLLabelElement>('.label');
    this.control = this.query<HTMLDivElement>('.control');
    this.chips = this.query<HTMLSpanElement>('.chips');
    this.input = this.query<HTMLInputElement>('.input');
    this.message = this.query<HTMLSpanElement>('.message');

    this.input.id = this.inputId;
    this.labelEl.htmlFor = this.inputId;
    this.message.id = this.messageId;

    this.input.addEventListener('input', this.onInput);
    this.input.addEventListener('keydown', this.onKeyDown);
    this.input.addEventListener('focus', this.onFocus);
    this.input.addEventListener('blur', this.onBlur);
    this.chips.addEventListener('fx-remove', this.onRemove);
    this.control.addEventListener('click', this.onControlClick);
  }

  public get values(): string[] {
    return [...this.tags];
  }

  public set values(next: string[]) {
    setAttr(this, 'values', JSON.stringify(next));
  }

  private parseMax(): number | null {
    const raw = this.getAttribute('max');
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : null;
  }

  private parseDelimiters(): string[] {
    const raw = this.getAttribute('delimiters');
    if (raw === null) return [','];
    return raw.split('');
  }

  private renderChips(animateValue?: string): void {
    this.chips.replaceChildren();
    const disabled = this.flag('disabled');

    for (const tag of this.tags) {
      const chip = document.createElement('fx-chip');
      chip.setAttribute('value', tag);
      chip.setAttribute('removable', '');
      if (disabled) chip.setAttribute('disabled', '');
      chip.textContent = tag;
      this.chips.append(chip);

      if (
        animateValue !== undefined &&
        tag === animateValue &&
        !prefersReducedMotion()
      ) {
        const vars = springVars('snappy');
        gsap.fromTo(
          chip,
          { scale: 0.6, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: vars.duration,
            ease: vars.ease,
            overwrite: 'auto',
          },
        );
      }
    }
  }

  private persist(): void {
    const next = JSON.stringify(this.tags);
    this.lastValues = next;
    setAttr(this, 'values', next);

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { values: [...this.tags] },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private reject(): void {
    shakeElement(this.control);
    playError();
  }

  private tryAdd(raw: string): boolean {
    const value = raw.trim();
    if (!value) return false;

    const allowDuplicates = this.flag('allow-duplicates');

    if (!allowDuplicates && this.tags.includes(value)) {
      this.reject();
      return false;
    }

    if (this.max !== null && this.tags.length >= this.max) {
      this.reject();
      return false;
    }

    this.tags.push(value);
    this.persist();
    this.renderChips(value);
    playTick();
    return true;
  }

  private removeValue(value: string): void {
    const index = this.tags.indexOf(value);
    if (index < 0) return;

    this.tags.splice(index, 1);
    this.persist();
    this.renderChips();
    playTick();
    this.input.focus();
  }

  private splitByDelimiter(value: string): { complete: string[]; remainder: string } {
    const complete: string[] = [];
    let start = 0;

    for (let i = 0; i < value.length; i += 1) {
      if (this.delimiters.includes(value[i])) {
        complete.push(value.slice(start, i));
        start = i + 1;
      }
    }

    return { complete, remainder: value.slice(start) };
  }

  protected sync(): void {
    if (!this.input) return;

    const label = this.getAttribute('label') ?? '';
    const placeholder = this.getAttribute('placeholder') ?? 'Add tag…';
    const error = this.getAttribute('error') ?? '';
    const disabled = this.flag('disabled');

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    this.input.placeholder = placeholder;
    this.input.disabled = disabled;
    this.input.setAttribute('aria-invalid', String(error.length > 0));
    if (error) this.input.setAttribute('aria-describedby', this.messageId);
    else this.input.removeAttribute('aria-describedby');

    this.control.toggleAttribute('data-disabled', disabled);
    this.control.toggleAttribute('data-error', error.length > 0);
    this.message.toggleAttribute('data-error', error.length > 0);
    this.message.textContent = error;

    this.max = this.parseMax();
    this.delimiters = this.parseDelimiters();

    const raw = this.getAttribute('values');
    const disabledChanged = this.lastDisabled !== disabled;

    if (raw !== this.lastValues) {
      this.tags = parseValues(raw);
      this.lastValues = raw;
      this.lastDisabled = disabled;
      this.renderChips();
    } else if (disabledChanged) {
      this.lastDisabled = disabled;
      this.renderChips();
    }
  }

  private onInput = (): void => {
    const value = this.input.value;
    if (this.delimiters.length === 0) return;
    if (!this.delimiters.some((delimiter) => value.includes(delimiter))) return;

    const { complete, remainder } = this.splitByDelimiter(value);

    for (const part of complete) this.tryAdd(part);
    this.input.value = remainder;
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const raw = this.input.value.trim();
      if (raw && this.tryAdd(raw)) this.input.value = '';
      return;
    }

    if (event.key === 'Backspace' && this.input.value.length === 0 && this.tags.length > 0) {
      event.preventDefault();
      this.removeValue(this.tags[this.tags.length - 1]);
    }
  };

  private onRemove = (event: Event): void => {
    const target = event.target as Element | null;
    if (!target) return;
    const chip = target.closest('fx-chip') ?? target;
    const value = chip.getAttribute('value');
    if (value === null) return;
    this.removeValue(value);
  };

  private onControlClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    if (target && target.closest('fx-chip')) return;
    if (this.flag('disabled')) return;
    this.input.focus();
  };

  private onFocus = (): void => {
    this.control.toggleAttribute('data-focused', true);
  };

  private onBlur = (): void => {
    this.control.toggleAttribute('data-focused', false);
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(Array.from(this.chips.children));
  }
}

if (!customElements.get('fx-tag-input')) {
  customElements.define('fx-tag-input', FxTagInput);
}
