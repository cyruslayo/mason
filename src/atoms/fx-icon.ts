import { FxElement } from './base';

type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZES: readonly IconSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/**
 * Built-in registry. Every glyph is drawn on the same 24-unit grid with a
 * 1.5px stroke so mixed icons keep identical optical weight at any size.
 */
const ICONS: Readonly<Record<string, string>> = {
  close: '<path d="M6 6 18 18"/><path d="M18 6 6 18"/>',
  'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 3.5 3.5"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  alert:
    '<path d="M12 4 21.5 20h-19L12 4Z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
  external:
    '<path d="M15 3h6v6"/><path d="m10 14 11-11"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  sparkles:
    '<path d="M12 3l1.9 5.4L19 10.3l-5.1 1.9L12 17.6l-1.9-5.4L5 10.3l5.1-1.9L12 3Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
};

export const ICON_NAMES = Object.keys(ICONS);

const styles = `
  :host {
    --_size: 16px;

    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_size);
    height: var(--_size);
    vertical-align: middle;
    flex: none;
    color: currentColor;
  }

  :host([size="xs"]) { --_size: 12px; }
  :host([size="sm"]) { --_size: 14px; }
  :host([size="md"]) { --_size: 16px; }
  :host([size="lg"]) { --_size: 20px; }
  :host([size="xl"]) { --_size: 24px; }

  :host([hidden]) { display: none; }

  .wrap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  :host([spin]) .wrap {
    animation: fx-icon-spin 1s linear infinite;
  }

  .glyph {
    display: block;
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  :host(:not([name])) .glyph {
    display: none;
  }

  :host([name]) slot {
    display: none;
  }

  ::slotted(svg) {
    display: block;
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  @keyframes fx-icon-spin {
    to { transform: rotate(360deg); }
  }
`;

const content = `
  <span class="wrap" part="wrap">
    <svg class="glyph" part="glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"></svg>
    <slot></slot>
  </span>
`;

export class FxIcon extends FxElement {
  static get observedAttributes(): string[] {
    return ['name', 'size', 'label', 'spin'];
  }

  private glyph!: SVGElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.glyph = this.query<SVGElement>('.glyph');
  }

  protected sync(): void {
    if (!this.glyph) return;

    const rawSize = this.getAttribute('size');
    if (!SIZES.includes(rawSize as IconSize)) {
      this.setAttribute('size', 'md');
    }

    const label = this.getAttribute('label');
    if (label) {
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', label);
      this.removeAttribute('aria-hidden');
    } else {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.setAttribute('aria-hidden', 'true');
    }

    const name = this.getAttribute('name');
    const markup = name ? ICONS[name] : undefined;
    if (markup) {
      this.glyph.innerHTML = markup;
    } else {
      this.glyph.innerHTML = '';
    }
  }
}

if (!customElements.get('fx-icon')) {
  customElements.define('fx-icon', FxIcon);
}
