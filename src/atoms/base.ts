/**
 * Shared plumbing for the Tier 1 atoms: open Shadow DOM, a single render pass,
 * and a baseline stylesheet that only touches `--fx-*` custom properties.
 */

export const baseStyles = `
  :host {
    box-sizing: border-box;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    color: var(--fx-ink, #111214);
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    margin: 0;
    padding: 0;
    cursor: pointer;
  }

  :focus-visible {
    outline: none;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
  }
`;

export abstract class FxElement extends HTMLElement {
  /**
   * Atoms delegate focus to their first focusable control. Composites that
   * manage roving focus or active descendants (tabs, dropdowns, sliders) opt
   * out so clicking the host never steals focus from the managed control.
   */
  static readonly delegatesFocus: boolean = true;

  private shadow: ShadowRoot;
  private rendered = false;

  constructor() {
    super();
    const ctor = this.constructor as typeof FxElement;
    this.shadow = this.attachShadow({
      mode: 'open',
      delegatesFocus: ctor.delegatesFocus,
    });
  }

  protected get root(): ShadowRoot {
    return this.shadow;
  }

  /** Component-specific CSS appended after the shared baseline. */
  protected abstract styles(): string;

  /** Shadow markup, inserted once on first connect. */
  protected abstract content(): string;

  /** Cache refs and wire listeners. Runs once, after markup exists. */
  protected abstract init(): void;

  /** Push current attribute state into the rendered DOM. */
  protected abstract sync(): void;

  connectedCallback(): void {
    if (!this.rendered) {
      this.rendered = true;
      this.shadow.innerHTML = `<style>${baseStyles}${this.styles()}</style>${this.content()}`;
      this.init();
    }
    this.sync();
  }

  /**
   * Batch 2B house rule: never re-run sync when a reflective write lands the
   * same value back on the attribute (guards synchronous setAttribute recursion).
   */
  attributeChangedCallback(
    _name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;
    if (this.rendered) this.sync();
  }

  /** Query one element from the shadow tree with a guaranteed result. */
  protected query<T extends Element>(selector: string): T {
    const node = this.shadow.querySelector<T>(selector);
    if (!node) {
      throw new Error(`<${this.tagName.toLowerCase()}> is missing ${selector}`);
    }
    return node;
  }

  protected flag(name: string): boolean {
    return this.hasAttribute(name);
  }
}
