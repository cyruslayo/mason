import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { duration, prefersReducedMotion } from '../tokens/motion';
import { COLOR_PICKER_MOTION, colorPickerJumpVars } from '../tokens/motion-3y';
import '../atoms/fx-color-swatch';
import '../atoms/fx-copy-button';
import '../atoms/fx-slider';

type PickerMode = 'solid' | 'gradient';
type PickerFormat = 'hex' | 'rgb' | 'hsl';

const MODES: readonly PickerMode[] = ['solid', 'gradient'];
const FORMATS: readonly PickerFormat[] = ['hex', 'rgb', 'hsl'];

const DEFAULT_PRESETS = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#ef4444',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
  '#0f172a',
];

interface Hsv {
  h: number;
  s: number;
  v: number;
  a: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const toHex = (n: number): string => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');

const hsvToRgb = (hsv: Hsv): [number, number, number] => {
  const h = ((hsv.h % 360) + 360) % 360;
  const s = clamp(hsv.s, 0, 100) / 100;
  const v = clamp(hsv.v, 0, 100) / 100;
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
};

const rgbToHsv = (r: number, g: number, b: number, a = 1): Hsv => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === rn) h = ((gn - bn) / delta) % 6;
    else if (max === gn) h = (bn - rn) / delta + 2;
    else h = (rn - gn) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : delta / max;
  return { h, s: s * 100, v: max * 100, a };
};

const rgbToHsl = (r: number, g: number, b: number, a: number): string => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / delta) % 6;
    else if (max === gn) h = (bn - rn) / delta + 2;
    else h = (rn - gn) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const hs = Math.round(h);
  const ss = Math.round(s * 100);
  const ls = Math.round(l * 100);
  return a >= 1
    ? `hsl(${hs}, ${ss}%, ${ls}%)`
    : `hsla(${hs}, ${ss}%, ${ls}%, ${Number(a.toFixed(3))})`;
};

const hsvToHex = (hsv: Hsv): string => {
  const [r, g, b] = hsvToRgb(hsv);
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const hsvToRgba = (hsv: Hsv): string => {
  const [r, g, b] = hsvToRgb(hsv);
  return `rgba(${r}, ${g}, ${b}, ${Number(hsv.a.toFixed(3))})`;
};

const hsvToHsl = (hsv: Hsv): string => {
  const [r, g, b] = hsvToRgb(hsv);
  return rgbToHsl(r, g, b, hsv.a);
};

const parseColor = (raw: string): Hsv | null => {
  const input = raw.trim().toLowerCase();
  if (!input) return null;

  const hex = input.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    const digits = hex[1];
    const expand = (value: string): number => parseInt(value.length === 1 ? value + value : value, 16);
    if (digits.length === 3 || digits.length === 4) {
      const [r, g, b] = [expand(digits[0]), expand(digits[1]), expand(digits[2])];
      const a = digits.length === 4 ? expand(digits[3]) / 255 : 1;
      return rgbToHsv(r, g, b, a);
    }
    if (digits.length === 6 || digits.length === 8) {
      const r = parseInt(digits.slice(0, 2), 16);
      const g = parseInt(digits.slice(2, 4), 16);
      const b = parseInt(digits.slice(4, 6), 16);
      const a = digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1;
      return rgbToHsv(r, g, b, a);
    }
  }

  const rgb = input.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (rgb) {
    const a = rgb[4]
      ? rgb[4].endsWith('%')
        ? parseFloat(rgb[4]) / 100
        : parseFloat(rgb[4])
      : 1;
    return rgbToHsv(Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), clamp(a, 0, 1));
  }

  const hsl = input.match(
    /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+([\d.]+%?))?\s*\)$/,
  );
  if (hsl) {
    const h = ((Number(hsl[1]) % 360) + 360) % 360;
    const s = Number(hsl[2]) / 100;
    const l = Number(hsl[3]) / 100;
    const a = hsl[4]
      ? hsl[4].endsWith('%')
        ? parseFloat(hsl[4]) / 100
        : parseFloat(hsl[4])
      : 1;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0;
    let g = 0;
    let b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return rgbToHsv(
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255),
      clamp(a, 0, 1),
    );
  }

  return null;
};

const cssStop = (hsv: Hsv): string =>
  hsv.a >= 1 ? hsvToHex(hsv) : `rgba(${hsvToRgb(hsv).join(', ')}, ${Number(hsv.a.toFixed(3))})`;

const styles = `
  :host {
    display: block;
    width: 100%;
    max-width: 320px;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }

  .sv-area {
    position: relative;
    width: 100%;
    aspect-ratio: 5 / 3;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background-image:
      linear-gradient(to top, #000, rgba(0, 0, 0, 0)),
      linear-gradient(to right, #fff, rgba(255, 255, 255, 0));
    touch-action: none;
    cursor: crosshair;
    -webkit-tap-highlight-color: transparent;
    overflow: hidden;
  }

  .sv-area:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .sv-area[data-disabled] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .reticle {
    position: absolute;
    width: 14px;
    height: 14px;
    margin: -7px 0 0 -7px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 2px solid #fff;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(0, 0, 0, 0.35);
    pointer-events: none;
    will-change: transform, left, top;
  }

  .bar {
    position: relative;
    width: 100%;
    height: 14px;
    border-radius: var(--fx-radius-pill, 999px);
    touch-action: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .bar:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .bar[data-disabled] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .hue-bar {
    background: linear-gradient(
      to right,
      #f00 0%,
      #ff0 17%,
      #0f0 33%,
      #0ff 50%,
      #00f 67%,
      #f0f 83%,
      #f00 100%
    );
  }

  .alpha-bar {
    background-color: var(--fx-surface-elevated, #121316);
    background-image:
      linear-gradient(to right, transparent, var(--_alpha-color, #6366f1)),
      linear-gradient(45deg, rgba(128, 128, 128, 0.4) 25%, transparent 25%),
      linear-gradient(-45deg, rgba(128, 128, 128, 0.4) 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, rgba(128, 128, 128, 0.4) 75%),
      linear-gradient(-45deg, transparent 75%, rgba(128, 128, 128, 0.4) 75%);
    background-size: auto, 8px 8px, 8px 8px, 8px 8px, 8px 8px;
    background-position: 0 0, 0 0, 0 4px, 4px -4px, -4px 0;
  }

  .bar-thumb {
    position: absolute;
    top: 50%;
    width: 18px;
    height: 18px;
    margin: -9px 0 0 -9px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 2px solid #fff;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45);
    pointer-events: none;
    will-change: transform, left;
  }

  .hue-thumb {
    background: transparent;
  }

  .alpha-thumb {
    background: var(--fx-surface-elevated, #121316);
  }

  .text-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .text-row[hidden] {
    display: none;
  }

  .value-input {
    flex: 1;
    min-width: 0;
    height: 34px;
    padding: 0 10px;
    border-radius: var(--fx-radius-sm, 6px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: 0.01em;
  }

  .value-input:focus-visible {
    outline: none;
    border-color: var(--fx-accent, #5e6ad2);
    box-shadow: var(--fx-ring);
  }

  .value-input:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .gradient-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-top: 4px;
    border-top: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  .gradient-row[hidden] {
    display: none;
  }

  .stops {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .stop-label {
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .angle {
    flex: 1;
    min-width: 90px;
  }

  .angle-slider {
    --fx-text-xs: 0.625rem;
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      transition-duration: 0.001ms !important;
    }
  }
`;

const content = `
  <div class="field" part="field">
    <div class="sv-area" part="sv" tabindex="0" role="slider"
         aria-label="Saturation and value" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
      <span class="reticle" part="reticle" aria-hidden="true"></span>
    </div>
    <div class="bar hue-bar" part="hue" tabindex="0" role="slider"
         aria-label="Hue" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0">
      <span class="bar-thumb hue-thumb" part="hue-thumb" aria-hidden="true"></span>
    </div>
    <div class="bar alpha-bar" part="alpha" tabindex="0" role="slider"
         aria-label="Alpha" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
      <span class="bar-thumb alpha-thumb" part="alpha-thumb" aria-hidden="true"></span>
    </div>
    <div class="text-row" part="text-row">
      <input class="value-input" part="input" type="text" autocomplete="off" spellcheck="false"
             aria-label="Color value" />
      <fx-copy-button class="copy" part="copy" size="sm"></fx-copy-button>
    </div>
    <div class="presets" part="presets"></div>
    <div class="gradient-row" part="gradient-row" hidden>
      <div class="stops" part="stops">
        <span class="stop-label">Stops</span>
        <fx-color-swatch class="stop" data-index="0" size="sm" label="First gradient stop"></fx-color-swatch>
        <fx-color-swatch class="stop" data-index="1" size="sm" label="Second gradient stop"></fx-color-swatch>
      </div>
      <fx-slider class="angle-slider angle" part="angle" label="Angle" unit="°"
                 min="0" max="360" step="1" value="180"></fx-slider>
    </div>
  </div>
`;

export class FxColorPicker extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'mode', 'alpha', 'presets', 'format', 'disabled'];
  }

  private svArea!: HTMLDivElement;
  private reticle!: HTMLSpanElement;
  private hueBar!: HTMLDivElement;
  private hueThumb!: HTMLSpanElement;
  private alphaBar!: HTMLDivElement;
  private alphaThumb!: HTMLSpanElement;
  private valueInput!: HTMLInputElement;
  private copyButton!: HTMLElement;
  private presetsEl!: HTMLDivElement;
  private gradientRow!: HTMLDivElement;
  private stopSwatches: HTMLElement[] = [];
  private angleSlider!: HTMLElement;

  private stops: Hsv[] = [
    { h: 239, s: 71, v: 95, a: 1 },
    { h: 199, s: 89, v: 51, a: 1 },
  ];
  private activeStop = 0;
  private angle = 180;
  private lastValue: string | null = null;
  private dragging: 'sv' | 'hue' | 'alpha' | null = null;
  private activePointer: number | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.svArea = this.query<HTMLDivElement>('.sv-area');
    this.reticle = this.query<HTMLSpanElement>('.reticle');
    this.hueBar = this.query<HTMLDivElement>('.hue-bar');
    this.hueThumb = this.query<HTMLSpanElement>('.hue-thumb');
    this.alphaBar = this.query<HTMLDivElement>('.alpha-bar');
    this.alphaThumb = this.query<HTMLSpanElement>('.alpha-thumb');
    this.valueInput = this.query<HTMLInputElement>('.value-input');
    this.copyButton = this.query<HTMLElement>('.copy');
    this.presetsEl = this.query<HTMLDivElement>('.presets');
    this.gradientRow = this.query<HTMLDivElement>('.gradient-row');
    this.stopSwatches = Array.from(this.root.querySelectorAll<HTMLElement>('.stop'));
    this.angleSlider = this.query<HTMLElement>('.angle');

    this.svArea.addEventListener('pointerdown', this.onSvPointerDown);
    this.svArea.addEventListener('pointermove', this.onSvPointerMove);
    this.svArea.addEventListener('pointerup', this.onPointerUp);
    this.svArea.addEventListener('pointercancel', this.onPointerUp);
    this.svArea.addEventListener('keydown', this.onSvKeyDown);

    this.hueBar.addEventListener('pointerdown', this.onHuePointerDown);
    this.hueBar.addEventListener('pointermove', this.onHuePointerMove);
    this.hueBar.addEventListener('pointerup', this.onPointerUp);
    this.hueBar.addEventListener('pointercancel', this.onPointerUp);
    this.hueBar.addEventListener('keydown', this.onHueKeyDown);

    this.alphaBar.addEventListener('pointerdown', this.onAlphaPointerDown);
    this.alphaBar.addEventListener('pointermove', this.onAlphaPointerMove);
    this.alphaBar.addEventListener('pointerup', this.onPointerUp);
    this.alphaBar.addEventListener('pointercancel', this.onPointerUp);
    this.alphaBar.addEventListener('keydown', this.onAlphaKeyDown);

    this.valueInput.addEventListener('keydown', this.onTextKeyDown);
    this.valueInput.addEventListener('blur', this.onTextCommit);
    this.copyButton.addEventListener('fx-copy', this.onCopy);

    this.angleSlider.addEventListener('fx-change', this.onAngleChange);

    for (const swatch of this.stopSwatches) {
      swatch.addEventListener('fx-select', this.onStopSelect);
    }
  }

  public get value(): string {
    return this.getAttribute('value') ?? this.output();
  }

  public set value(next: string) {
    setAttr(this, 'value', next);
  }

  private mode(): PickerMode {
    const raw = this.getAttribute('mode');
    return MODES.includes(raw as PickerMode) ? (raw as PickerMode) : 'solid';
  }

  private format(): PickerFormat {
    const raw = this.getAttribute('format');
    return FORMATS.includes(raw as PickerFormat) ? (raw as PickerFormat) : 'hex';
  }

  private alphaEnabled(): boolean {
    // Declared default is `true`; only an explicit `alpha="false"` disables it.
    return this.getAttribute('alpha') !== 'false';
  }

  private active(): Hsv {
    return this.stops[this.activeStop];
  }

  private gradient(): string {
    const stops = this.stops.map((stop) => cssStop(stop));
    return `linear-gradient(${this.angle}deg, ${stops[0]}, ${stops[1]})`;
  }

  private output(): string {
    return this.mode() === 'gradient' ? this.gradient() : cssStop(this.active());
  }

  private formatted(): string {
    const hsv = this.active();
    const mode = this.mode();
    if (mode === 'gradient') return this.gradient();

    switch (this.format()) {
      case 'rgb':
        return hsvToRgba(hsv);
      case 'hsl':
        return hsvToHsl(hsv);
      default:
        return hsvToHex(hsv);
    }
  }

  private presets(): string[] {
    const raw = this.getAttribute('presets');
    if (!raw) return DEFAULT_PRESETS;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return DEFAULT_PRESETS;
      const colors = parsed.filter((entry): entry is string => typeof entry === 'string');
      return colors.length > 0 ? colors : DEFAULT_PRESETS;
    } catch {
      return DEFAULT_PRESETS;
    }
  }

  private parseGradient(raw: string): void {
    const matches = Array.from(
      raw.matchAll(/(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\))/g),
    );
    const angleMatch = raw.match(/(-?\d+(?:\.\d+)?)deg/);

    if (angleMatch) this.angle = clamp(Number(angleMatch[1]), 0, 360);

    matches.slice(0, 2).forEach((match, index) => {
      const parsed = parseColor(match[0]);
      if (parsed) this.stops[index] = parsed;
    });
  }

  protected sync(): void {
    if (!this.svArea) return;

    const mode = this.mode();
    const disabled = this.flag('disabled');
    const alphaEnabled = this.alphaEnabled();

    const raw = this.getAttribute('value');
    if (raw !== null && raw !== this.lastValue) {
      this.lastValue = raw;
      if (mode === 'gradient' && raw.includes('gradient')) {
        this.parseGradient(raw);
      } else {
        const parsed = parseColor(raw);
        if (parsed) this.stops[this.activeStop] = parsed;
      }
    }

    // Switching into gradient mode with a solid value seeds a gradient from the
    // current stop so the attribute immediately reflects a valid CSS value.
    if (mode === 'gradient' && (!raw || !raw.includes('gradient'))) {
      const seeded = this.gradient();
      this.lastValue = seeded;
      setAttr(this, 'value', seeded);
    }

    this.gradientRow.hidden = mode !== 'gradient';
    this.alphaBar.hidden = !alphaEnabled;
    this.svArea.setAttribute('data-disabled', String(disabled));
    this.hueBar.setAttribute('data-disabled', String(disabled));
    this.alphaBar.setAttribute('data-disabled', String(disabled));
    this.svArea.tabIndex = disabled ? -1 : 0;
    this.hueBar.tabIndex = disabled ? -1 : 0;
    this.alphaBar.tabIndex = disabled ? -1 : 0;
    this.valueInput.disabled = disabled;

    this.renderPresets(disabled);
    this.renderStops(disabled);
    this.renderAll();
  }

  private renderPresets(disabled: boolean): void {
    this.presetsEl.replaceChildren();
    for (const color of this.presets()) {
      const swatch = document.createElement('fx-color-swatch');
      swatch.setAttribute('color', color);
      swatch.setAttribute('size', 'sm');
      swatch.setAttribute('label', `Use ${color}`);
      if (disabled) swatch.setAttribute('disabled', '');
      swatch.addEventListener('fx-select', () => {
        const parsed = parseColor(color);
        if (parsed) this.apply(parsed, true, true);
      });
      this.presetsEl.append(swatch);
    }
  }

  private renderStops(disabled: boolean): void {
    this.stopSwatches.forEach((swatch, index) => {
      const stop = this.stops[index];
      swatch.setAttribute('color', cssStop(stop));
      swatch.toggleAttribute('selected', index === this.activeStop);
      swatch.toggleAttribute('disabled', disabled);
    });
  }

  private renderAll(): void {
    const hsv = this.active();
    const alphaEnabled = this.alphaEnabled();
    const hueColor = `hsl(${Math.round(hsv.h)} 100% 50%)`;

    this.svArea.style.backgroundColor = hueColor;
    this.reticle.style.left = `${hsv.s}%`;
    this.reticle.style.top = `${100 - hsv.v}%`;

    this.hueThumb.style.left = `${(hsv.h / 360) * 100}%`;
    this.alphaThumb.style.left = `${hsv.a * 100}%`;
    this.alphaThumb.style.background = cssStop({ ...hsv, a: 1 });
    this.alphaBar.style.setProperty('--_alpha-color', cssStop({ ...hsv, a: 1 }));

    this.svArea.setAttribute('aria-valuenow', String(hsv.s));
    this.svArea.setAttribute('aria-valuetext', `Saturation ${hsv.s}%, value ${hsv.v}%`);
    this.hueBar.setAttribute('aria-valuenow', String(hsv.h));
    this.hueBar.setAttribute('aria-valuetext', `${Math.round(hsv.h)} degrees`);
    this.alphaBar.setAttribute('aria-valuenow', String(Math.round(hsv.a * 100)));
    this.alphaBar.setAttribute('aria-valuetext', `${Math.round(hsv.a * 100)}%`);

    this.alphaBar.hidden = !alphaEnabled;

    const formatted = this.formatted();
    if (this.root.activeElement !== this.valueInput) this.valueInput.value = formatted;
    this.copyButton.setAttribute('value', formatted);

    const angleValue = Math.round(this.angle);
    if (this.angleSlider.getAttribute('value') !== String(angleValue)) {
      this.angleSlider.setAttribute('value', String(angleValue));
    }

    this.stopSwatches.forEach((swatch, index) => {
      swatch.setAttribute('color', cssStop(this.stops[index]));
      swatch.toggleAttribute('selected', index === this.activeStop);
    });
  }

  private detail(): { value: string; hex: string; rgba: string; hsl: string } {
    const hsv = this.active();
    return {
      value: this.output(),
      hex: hsvToHex(hsv),
      rgba: hsvToRgba(hsv),
      hsl: hsvToHsl(hsv),
    };
  }

  private emit(type: 'fx-input' | 'fx-change'): void {
    this.dispatchEvent(
      new CustomEvent(type, {
        detail: this.detail(),
        bubbles: true,
        composed: true,
      }),
    );
  }

  private apply(next: Hsv, commit: boolean, animate: boolean): void {
    this.stops[this.activeStop] = {
      h: ((next.h % 360) + 360) % 360,
      s: clamp(next.s, 0, 100),
      v: clamp(next.v, 0, 100),
      a: clamp(next.a, 0, 1),
    };

    const value = this.output();
    this.lastValue = value;
    setAttr(this, 'value', value);

    this.renderAll();

    if (animate && !prefersReducedMotion()) {
      const vars = colorPickerJumpVars();
      gsap.fromTo(
        this.reticle,
        { scale: 1.4 },
        { scale: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
      );
    }

    this.emit('fx-input');
    if (commit) this.emit('fx-change');
  }

  private guard(): boolean {
    return this.flag('disabled');
  }

  private svFromPointer(event: PointerEvent): Hsv {
    const rect = this.svArea.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const y = clamp((event.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    return { ...this.active(), s: x * 100, v: (1 - y) * 100 };
  }

  private onSvPointerDown = (event: PointerEvent): void => {
    if (this.guard() || event.button !== 0) return;
    this.dragging = 'sv';
    this.activePointer = event.pointerId;
    this.svArea.setPointerCapture(event.pointerId);
    if (!prefersReducedMotion()) {
      gsap.to(this.reticle, {
        scale: COLOR_PICKER_MOTION.dragScale,
        duration: duration('tabPress'),
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    this.apply(this.svFromPointer(event), false, false);
    event.preventDefault();
  };

  private onSvPointerMove = (event: PointerEvent): void => {
    if (this.dragging !== 'sv' || event.pointerId !== this.activePointer) return;
    this.apply(this.svFromPointer(event), false, false);
  };

  private hueFromPointer(event: PointerEvent): number {
    const rect = this.hueBar.getBoundingClientRect();
    return clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1) * 360;
  }

  private onHuePointerDown = (event: PointerEvent): void => {
    if (this.guard() || event.button !== 0) return;
    this.dragging = 'hue';
    this.activePointer = event.pointerId;
    this.hueBar.setPointerCapture(event.pointerId);
    this.apply({ ...this.active(), h: this.hueFromPointer(event) }, false, false);
    event.preventDefault();
  };

  private onHuePointerMove = (event: PointerEvent): void => {
    if (this.dragging !== 'hue' || event.pointerId !== this.activePointer) return;
    this.apply({ ...this.active(), h: this.hueFromPointer(event) }, false, false);
  };

  private alphaFromPointer(event: PointerEvent): number {
    const rect = this.alphaBar.getBoundingClientRect();
    return clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
  }

  private onAlphaPointerDown = (event: PointerEvent): void => {
    if (this.guard() || event.button !== 0) return;
    this.dragging = 'alpha';
    this.activePointer = event.pointerId;
    this.alphaBar.setPointerCapture(event.pointerId);
    this.apply({ ...this.active(), a: this.alphaFromPointer(event) }, false, false);
    event.preventDefault();
  };

  private onAlphaPointerMove = (event: PointerEvent): void => {
    if (this.dragging !== 'alpha' || event.pointerId !== this.activePointer) return;
    this.apply({ ...this.active(), a: this.alphaFromPointer(event) }, false, false);
  };

  private onPointerUp = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.activePointer) return;
    const target =
      this.dragging === 'sv' ? this.svArea : this.dragging === 'hue' ? this.hueBar : this.alphaBar;

    this.dragging = null;
    this.activePointer = null;
    if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId);

    if (!prefersReducedMotion()) {
      gsap.to(this.reticle, {
        scale: 1,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    playTick();
    this.emit('fx-change');
  };

  private onSvKeyDown = (event: KeyboardEvent): void => {
    if (this.guard()) return;
    const step = event.shiftKey ? 10 : 1;
    const hsv = this.active();

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        this.apply({ ...hsv, s: hsv.s - step }, true, true);
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.apply({ ...hsv, s: hsv.s + step }, true, true);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.apply({ ...hsv, v: hsv.v + step }, true, true);
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.apply({ ...hsv, v: hsv.v - step }, true, true);
        break;
      default:
        break;
    }
  };

  private onHueKeyDown = (event: KeyboardEvent): void => {
    if (this.guard()) return;
    const step = event.shiftKey ? 10 : 1;
    const hsv = this.active();

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        this.apply({ ...hsv, h: hsv.h - step }, true, true);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        this.apply({ ...hsv, h: hsv.h + step }, true, true);
        break;
      case 'Home':
        event.preventDefault();
        this.apply({ ...hsv, h: 0 }, true, true);
        break;
      case 'End':
        event.preventDefault();
        this.apply({ ...hsv, h: 360 }, true, true);
        break;
      default:
        break;
    }
  };

  private onAlphaKeyDown = (event: KeyboardEvent): void => {
    if (this.guard()) return;
    const step = (event.shiftKey ? 10 : 1) / 100;
    const hsv = this.active();

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        this.apply({ ...hsv, a: hsv.a - step }, true, true);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        this.apply({ ...hsv, a: hsv.a + step }, true, true);
        break;
      case 'Home':
        event.preventDefault();
        this.apply({ ...hsv, a: 0 }, true, true);
        break;
      case 'End':
        event.preventDefault();
        this.apply({ ...hsv, a: 1 }, true, true);
        break;
      default:
        break;
    }
  };

  private onTextKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.onTextCommit();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.valueInput.value = this.formatted();
      this.valueInput.blur();
    }
  };

  private onTextCommit = (): void => {
    if (this.guard()) return;
    const parsed = parseColor(this.valueInput.value);
    if (!parsed) {
      this.valueInput.value = this.formatted();
      return;
    }
    this.apply(parsed, true, true);
  };

  private onCopy = (): void => {
    const formatted = this.formatted();
    this.copyButton.setAttribute('value', formatted);
  };

  private onStopSelect = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    const index = Number(target?.dataset.index ?? '-1');
    if (index < 0 || index > 1) return;
    this.activeStop = index;
    playTick();
    this.renderAll();
  };

  private onAngleChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ value?: number }>).detail;
    if (typeof detail?.value !== 'number') return;
    this.angle = clamp(detail.value, 0, 360);
    const value = this.output();
    this.lastValue = value;
    setAttr(this, 'value', value);
    this.valueInput.value = this.formatted();
    this.copyButton.setAttribute('value', this.formatted());
    this.emit('fx-change');
  };

  disconnectedCallback(): void {
    gsap.killTweensOf([this.reticle, this.hueThumb, this.alphaThumb]);
  }
}

if (!customElements.get('fx-color-picker')) {
  customElements.define('fx-color-picker', FxColorPicker);
}
