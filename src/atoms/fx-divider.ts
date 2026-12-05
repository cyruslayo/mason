import { FxElement } from './base';

type Orientation = 'horizontal' | 'vertical';

const ORIENTATIONS: readonly Orientation[] = ['horizontal', 'vertical'];

const styles = `
  :host {
    display: block;
    width: 100%;
  }

  :host([hidden]) { display: none; }

  .divider {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
  }

  .line {
    flex: 1 1 0;
    height: 1px;
    min-width: 0;
    background: var(--fx-border-strong);
  }

  .label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    color: var(--fx-ink-muted);
    white-space: nowrap;
    user-select: none;
  }

  :host([data-labelattr]) slot {
    display: none;
  }

  :host(:not([data-labeled])) .divider {
    gap: 0;
  }

  :host(:not([data-labeled])) .label {
    display: none;
  }

  :host([inset]) {
    padding-left: 16px;
    padding-right: 16px;
  }

  /* Vertical hairlines stretch to their flex parent's height. */
  :host([orientation="vertical"]) {
    display: inline-block;
    width: 1px;
    height: 100%;
    min-height: 24px;
    vertical-align: middle;
    align-self: stretch;
  }

  :host([orientation="vertical"]) .divider {
    flex-direction: column;
    width: 1px;
    height: 100%;
    gap: 8px;
  }

  :host([orientation="vertical"]) .line {
    width: 1px;
    height: auto;
    flex: 1 1 auto;
  }

  :host([orientation="vertical"]) .label,
  :host([orientation="vertical"]) .line-end {
    display: none;
  }

  :host([orientation="vertical"][inset]) {
    padding-left: 0;
    padding-right: 0;
    padding-top: 16px;
    padding-bottom: 16px;
  }
`;

const content = `
  <div class="divider" part="divider" role="separator" aria-orientation="horizontal">
    <span class="line" part="line"></span>
    <span class="label" part="label">
      <span class="label-text"></span><slot></slot>
    </span>
    <span class="line line-end" part="line"></span>
  </div>
`;

export class FxDivider extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['orientation', 'inset', 'label'];
  }

  private divider!: HTMLDivElement;
  private labelText!: HTMLSpanElement;
  private slotEl!: HTMLSlotElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.divider = this.query<HTMLDivElement>('.divider');
    this.labelText = this.query<HTMLSpanElement>('.label-text');
    this.slotEl = this.query<HTMLSlotElement>('slot');
    this.slotEl.addEventListener('slotchange', this.updateLabeled);
  }

  private safeOrientation(): Orientation {
    const raw = this.getAttribute('orientation');
    return ORIENTATIONS.includes(raw as Orientation) ? (raw as Orientation) : 'horizontal';
  }

  private hasSlottedText(): boolean {
    return this.slotEl
      .assignedNodes({ flatten: true })
      .some((node) => (node.textContent ?? '').trim().length > 0);
  }

  private updateLabeled = (): void => {
    const attributeLabel = (this.getAttribute('label') ?? '').trim();
    this.labelText.textContent = attributeLabel;
    const labeled = attributeLabel.length > 0 || this.hasSlottedText();
    this.toggleAttribute('data-labeled', labeled);
    this.toggleAttribute('data-labelattr', attributeLabel.length > 0);
  };

  protected sync(): void {
    if (!this.divider) return;

    const orientation = this.safeOrientation();
    if (this.getAttribute('orientation') !== orientation) {
      this.setAttribute('orientation', orientation);
    }
    this.divider.setAttribute('aria-orientation', orientation);

    this.labelText.textContent = this.getAttribute('label') ?? '';
    this.updateLabeled();
  }
}

if (!customElements.get('fx-divider')) {
  customElements.define('fx-divider', FxDivider);
}
