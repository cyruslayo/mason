import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid } from '../atoms/form-utils';
import { prefersReducedMotion, springVars } from '../tokens/motion';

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
  }

  .label-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
  }

  .label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    cursor: default;
    transition: color 160ms ease;
  }

  .label-text:empty {
    display: none;
  }

  .req {
    flex: none;
    color: var(--fx-accent-text, var(--fx-accent));
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 1;
  }

  .req[hidden] {
    display: none;
  }

  .action {
    display: inline-flex;
    align-items: center;
    margin-left: auto;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
  }

  .action[hidden] {
    display: none;
  }

  .control {
    display: block;
    width: 100%;
    min-width: 0;
  }

  .message {
    overflow: hidden;
    height: 0;
    will-change: height;
  }

  .message-text {
    display: block;
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.35;
    letter-spacing: 0.01em;
    color: var(--fx-ink-muted);
    transition: color 160ms ease;
  }

  .message-text[data-error] {
    color: var(--fx-danger);
  }

  .field[data-error] .label {
    color: var(--fx-danger);
  }

  :host([disabled]) .label {
    opacity: 0.55;
  }

  :host([orientation="horizontal"]) .field {
    display: grid;
    grid-template-columns: minmax(120px, 0.38fr) minmax(0, 1fr);
    grid-template-areas:
      "label control"
      "message message";
    align-items: start;
    column-gap: 16px;
    row-gap: 6px;
  }

  :host([orientation="horizontal"]) .label-row {
    grid-area: label;
    justify-content: flex-start;
    padding-top: 9px;
  }

  :host([orientation="horizontal"]) .control {
    grid-area: control;
  }

  :host([orientation="horizontal"]) .message {
    grid-area: message;
  }

  @media (prefers-reduced-motion: reduce) {
    .label,
    .message-text {
      transition: none;
    }
  }
`;

const content = `
  <div class="field" part="field">
    <div class="label-row" part="label-row">
      <label class="label" part="label">
        <span class="label-text" part="label-text"></span>
        <span class="req" part="required" aria-hidden="true" hidden>*</span>
      </label>
      <span class="action" part="action" hidden><slot name="action"></slot></span>
    </div>
    <div class="control" part="control"><slot></slot></div>
    <div class="message" part="message" aria-live="polite">
      <span class="message-text" part="message-text"></span>
    </div>
  </div>
`;

interface OriginalAria {
  invalid: string | null;
  describedby: string | null;
}

export class FxFormField extends FxElement {
  static get observedAttributes(): string[] {
    return ['label', 'for', 'required', 'helper', 'error', 'orientation', 'disabled'];
  }

  private field!: HTMLDivElement;
  private labelEl!: HTMLLabelElement;
  private labelText!: HTMLSpanElement;
  private reqEl!: HTMLSpanElement;
  private actionEl!: HTMLSpanElement;
  private actionSlot!: HTMLSlotElement;
  private message!: HTMLDivElement;
  private messageText!: HTMLSpanElement;
  private defaultSlot!: HTMLSlotElement;
  private readonly messageId = nextUid('fx-form-field-message');
  private readonly touched = new Map<Element, OriginalAria>();
  private lastVisible = false;
  private didSync = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.field = this.query<HTMLDivElement>('.field');
    this.labelEl = this.query<HTMLLabelElement>('.label');
    this.labelText = this.query<HTMLSpanElement>('.label-text');
    this.reqEl = this.query<HTMLSpanElement>('.req');
    this.actionEl = this.query<HTMLSpanElement>('.action');
    this.actionSlot = this.query<HTMLSlotElement>('slot[name="action"]');
    this.message = this.query<HTMLDivElement>('.message');
    this.messageText = this.query<HTMLSpanElement>('.message-text');
    this.defaultSlot = this.query<HTMLSlotElement>('slot:not([name])');

    this.messageText.id = this.messageId;

    this.actionSlot.addEventListener('slotchange', this.onActionChange);
    this.defaultSlot.addEventListener('slotchange', this.onControlChange);

    gsap.set(this.message, { height: 0 });
  }

  private onActionChange = (): void => {
    this.actionEl.hidden = this.actionSlot.assignedNodes({ flatten: true }).length === 0;
  };

  private onControlChange = (): void => {
    this.applyInvalid(this.getAttribute('error') ?? '');
  };

  private applyInvalid(error: string): void {
    const assigned = this.defaultSlot.assignedElements({ flatten: true });

    if (error.length > 0) {
      for (const element of assigned) {
        if (!this.touched.has(element)) {
          this.touched.set(element, {
            invalid: element.getAttribute('aria-invalid'),
            describedby: element.getAttribute('aria-describedby'),
          });
        }
        element.setAttribute('aria-invalid', 'true');

        const ids = new Set(
          (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean),
        );
        ids.add(this.messageId);
        element.setAttribute('aria-describedby', Array.from(ids).join(' '));
      }
      return;
    }

    for (const [element, original] of this.touched) {
      if (original.invalid === null) element.removeAttribute('aria-invalid');
      else element.setAttribute('aria-invalid', original.invalid);

      if (original.describedby === null) element.removeAttribute('aria-describedby');
      else element.setAttribute('aria-describedby', original.describedby);
    }
    this.touched.clear();
  }

  private updateMessage(text: string, isError: boolean, animate: boolean): void {
    this.messageText.textContent = text;
    this.messageText.toggleAttribute('data-error', isError);
    this.field.toggleAttribute('data-error', isError);

    const visible = text.length > 0;

    if (!animate || prefersReducedMotion()) {
      gsap.killTweensOf(this.message);
      gsap.set(this.message, { height: visible ? 'auto' : 0 });
      this.lastVisible = visible;
      return;
    }

    gsap.killTweensOf(this.message);

    if (visible) {
      const start = this.message.offsetHeight;
      this.message.style.height = 'auto';
      const end = this.message.scrollHeight;
      const vars = springVars('snappy');
      gsap.fromTo(
        this.message,
        { height: start },
        {
          height: end,
          duration: vars.duration,
          ease: vars.ease,
          onComplete: () => {
            this.message.style.height = 'auto';
          },
        },
      );
    } else {
      const vars = springVars('snappy');
      gsap.to(this.message, {
        height: 0,
        duration: vars.duration,
        ease: vars.ease,
      });
    }

    this.lastVisible = visible;
  }

  protected sync(): void {
    if (!this.field) return;

    const label = this.getAttribute('label') ?? '';
    const target = this.getAttribute('for') ?? '';
    const helper = this.getAttribute('helper') ?? '';
    const error = this.getAttribute('error') ?? '';
    const disabled = this.flag('disabled');

    this.labelText.textContent = label;
    this.reqEl.hidden = !this.flag('required');

    if (target) this.labelEl.htmlFor = target;
    else this.labelEl.removeAttribute('for');

    this.field.toggleAttribute('data-disabled', disabled);

    const text = error || helper;
    const visible = text.length > 0;
    const animate = this.didSync && visible !== this.lastVisible;

    this.updateMessage(text, error.length > 0, animate);
    this.applyInvalid(error);

    this.didSync = true;
  }

  disconnectedCallback(): void {
    gsap.killTweensOf(this.message);
  }
}

if (!customElements.get('fx-form-field')) {
  customElements.define('fx-form-field', FxFormField);
}
