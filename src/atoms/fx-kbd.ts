import { FxElement } from './base';

type KbdSize = 'sm' | 'md';

const SIZES: readonly KbdSize[] = ['sm', 'md'];

const styles = `
  :host {
    --_h: 24px;
    --_min: 24px;
    --_px: 7px;
    --_fs: var(--fx-text-sm, 0.8125rem);

    display: inline-flex;
    vertical-align: middle;
  }

  :host([size="sm"]) {
    --_h: 20px;
    --_min: 20px;
    --_px: 5px;
    --_fs: var(--fx-text-xs, 0.6875rem);
  }

  :host([hidden]) { display: none; }

  .key {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--_min);
    height: var(--_h);
    padding: 0 var(--_px);
    font-family: var(--fx-font-mono);
    font-size: var(--_fs);
    font-weight: var(--fx-weight-medium, 500);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    line-height: 1;
    color: var(--fx-ink);
    background-color: var(--fx-surface-elevated);
    background-image: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.06) 0%,
      rgba(255, 255, 255, 0) 100%
    );
    border: 1px solid var(--fx-border-strong);
    border-radius: var(--fx-radius-sm, 6px);
    box-shadow:
      0 2px 0 var(--fx-border-strong),
      var(--fx-press-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.14));
    user-select: none;
    transition:
      transform 120ms ease,
      box-shadow 120ms ease;
  }

  :host([pressed]) .key {
    transform: translateY(1px);
    box-shadow:
      0 0 0 transparent,
      var(--fx-press-shadow, inset 0 1px 0 rgba(255, 255, 255, 0.14));
  }

  @media (prefers-reduced-motion: reduce) {
    .key {
      transition: none;
    }
  }
`;

const content = `
  <kbd class="key" part="key"><slot></slot></kbd>
`;

export class FxKbd extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['size', 'pressed'];
  }

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    // Normalisation happens in sync().
  }

  private safeSize(): KbdSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as KbdSize) ? (raw as KbdSize) : 'md';
  }

  protected sync(): void {
    const size = this.safeSize();
    if (this.getAttribute('size') !== size) this.setAttribute('size', size);
  }
}

if (!customElements.get('fx-kbd')) {
  customElements.define('fx-kbd', FxKbd);
}
