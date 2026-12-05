import { FxElement } from './base';
import { setAttr } from './form-utils';
import { CORE_ICON_NAMES } from '../icons/core';
import {
  hasIconLibrary,
  resolveIcon,
  resolveStaticIcon,
  splitIconName,
} from '../icons/registry';

/** Backward-compatible alias for the built-in core glyph names. */
export const ICON_NAMES: readonly string[] = CORE_ICON_NAMES;

type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZES: readonly IconSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

const DEFAULT_STROKE = '1.5';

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
    stroke-width: var(--fx-icon-stroke, 1.5);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* Brand logotypes are solid fills, never stroked. Set per resolved library
     so both the library attribute and prefix-name syntax fill correctly. */
  .glyph[data-library="brand"] {
    fill: currentColor;
    stroke: none;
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
    stroke-width: var(--fx-icon-stroke, 1.5);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  @keyframes fx-icon-spin {
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    :host([spin]) .wrap {
      animation-duration: 3s;
    }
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
    return ['name', 'size', 'label', 'spin', 'library', 'stroke-width'];
  }

  private glyph!: SVGElement;

  /** Monotonic guard: only the latest async load may paint the glyph. */
  private loadToken = 0;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.glyph = this.query<SVGElement>('.glyph');
  }

  private applyStrokeWidth(): void {
    const raw = this.getAttribute('stroke-width');

    // Absent attribute → inherit `--fx-icon-stroke` from the host page (the
    // CSS fallback is 1.5), so a container can retune a whole forest of icons.
    if (raw === null) {
      this.style.removeProperty('--fx-icon-stroke');
      return;
    }

    const value = Number.isFinite(Number(raw)) && Number(raw) > 0 ? raw : DEFAULT_STROKE;
    if (raw !== value) setAttr(this, 'stroke-width', value);
    this.style.setProperty('--fx-icon-stroke', value);
  }

  private clearGlyph(): void {
    this.glyph.innerHTML = '';
  }

  private paint(svg: SVGSVGElement): void {
    this.glyph.innerHTML = '';
    this.glyph.append(svg);
  }

  protected sync(): void {
    if (!this.glyph) return;

    const rawSize = this.getAttribute('size');
    if (!SIZES.includes(rawSize as IconSize)) {
      setAttr(this, 'size', 'md');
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

    this.applyStrokeWidth();

    // Every name / library change invalidates any in-flight load.
    const token = ++this.loadToken;
    const name = this.getAttribute('name');

    if (!name) {
      this.glyph.removeAttribute('data-library');
      this.clearGlyph();
      return;
    }

    const { library, name: iconName } = splitIconName(name, this.getAttribute('library') || 'default');
    this.glyph.dataset.library = library;

    // Static (core / brand / registerIcons) renders synchronously — zero lag.
    const statik = resolveStaticIcon(name, this.getAttribute('library') || 'default');
    if (statik) {
      this.paint(statik);
      return;
    }

    // Keyed static lookup so a built-in library without this glyph stays empty.
    if (!hasIconLibrary(library)) {
      this.clearGlyph();
      return;
    }

    void resolveIcon(name, this.getAttribute('library') || 'default')
      .then((svg) => {
        if (token !== this.loadToken) return; // a newer request superseded us
        if (svg) {
          this.paint(svg);
          return;
        }
        this.clearGlyph();
        this.emitError(iconName, library);
      })
      .catch(() => {
        if (token !== this.loadToken) return;
        this.clearGlyph();
        this.emitError(iconName, library);
      });
  }

  private emitError(name: string, library: string): void {
    this.dispatchEvent(
      new CustomEvent('fx-icon-error', {
        detail: { name, library },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get('fx-icon')) {
  customElements.define('fx-icon', FxIcon);
}
