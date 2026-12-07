import { FxBatch2CElement } from './batch-2c-base';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type AvatarShape = 'circle' | 'squircle';

const SIZES: readonly AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const SHAPES: readonly AvatarShape[] = ['circle', 'squircle'];

/** Deterministic hue per name so a given person always gets the same tint. */
const hueFor = (seed: string): number => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 360;
};

const initialsFor = (name: string): string => {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
};

const styles = `
  :host {
    --_size: 36px;
    --_radius: var(--fx-radius-pill, 999px);
    --_font-size: calc(var(--_size) * 0.4);
    --_tint: 0;

    display: inline-block;
    position: relative;
    width: var(--_size);
    height: var(--_size);
    flex: none;
    vertical-align: middle;
  }

  :host([hidden]) { display: none; }

  :host([size="xs"]) { --_size: 24px; --_font-size: calc(var(--_size) * 0.42); }
  :host([size="sm"]) { --_size: 32px; }
  :host([size="md"]) { --_size: 40px; }
  :host([size="lg"]) { --_size: 52px; }
  :host([size="xl"]) { --_size: 72px; }

  :host([shape="squircle"]) { --_radius: 28%; }

  .frame {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    border-radius: var(--_radius);
    overflow: hidden;
    background: hsl(var(--_tint) 48% 34%);
    color: #fff;
    border: 1px solid color-mix(in srgb, #000 10%, transparent);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
    user-select: none;
  }

  @supports (color: oklch(0.42 0.13 0)) {
    .frame {
      background: oklch(0.42 0.13 var(--_tint));
    }
  }

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  img[hidden] { display: none; }

  .initials {
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--_font-size);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.01em;
    line-height: 1;
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.18);
  }

  .initials:empty { display: none; }

  .status {
    position: absolute;
    right: 0;
    bottom: 0;
    z-index: 2;
    display: flex;
    transform: translate(15%, 15%);
    pointer-events: none;
  }

  .status:empty { display: none; }
`;

const content = `
  <div class="frame" part="frame">
    <img part="image" alt="" hidden />
    <span class="initials" part="initials" aria-hidden="true"></span>
  </div>
  <span class="status" part="status"><slot name="status"></slot></span>
`;

export class FxAvatar extends FxBatch2CElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['src', 'alt', 'name', 'size', 'shape'];
  }

  private img!: HTMLImageElement;
  private initialsEl!: HTMLSpanElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.img = this.query<HTMLImageElement>('img');
    this.initialsEl = this.query<HTMLSpanElement>('.initials');
    this.img.addEventListener('error', this.onImageError);
    this.img.addEventListener('load', this.onImageLoad);
  }

  private safeSize(): AvatarSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as AvatarSize) ? (raw as AvatarSize) : 'md';
  }

  private safeShape(): AvatarShape {
    const raw = this.getAttribute('shape');
    return SHAPES.includes(raw as AvatarShape) ? (raw as AvatarShape) : 'circle';
  }

  private onImageError = (): void => {
    // Fall back to initials when the image fails to load.
    this.img.hidden = true;
    this.initialsEl.hidden = false;
  };

  private onImageLoad = (): void => {
    this.img.hidden = false;
    this.initialsEl.hidden = true;
  };

  protected sync(): void {
    if (!this.img) return;

    const size = this.safeSize();
    if (this.getAttribute('size') !== size) this.setAttribute('size', size);

    const shape = this.safeShape();
    if (this.getAttribute('shape') !== shape) this.setAttribute('shape', shape);

    const name = (this.getAttribute('name') ?? '').trim();
    const alt = this.getAttribute('alt') ?? name;
    const src = (this.getAttribute('src') ?? '').trim();

    // Tint derived from the name so the same person keeps the same colour.
    this.style.setProperty('--_tint', String(name ? hueFor(name) : 214));

    const initials = initialsFor(name);
    this.initialsEl.textContent = initials;
    this.initialsEl.hidden = false;

    const hasName = name.length > 0;
    if (hasName) this.setAttribute('aria-label', alt || name);
    else this.removeAttribute('aria-label');
    this.setAttribute('role', 'img');

    if (src) {
      this.img.alt = alt;
      if (this.img.getAttribute('src') !== src) {
        this.img.hidden = false;
        this.initialsEl.hidden = true;
        this.img.setAttribute('src', src);
      }
    } else {
      this.img.removeAttribute('src');
      this.img.hidden = true;
      this.initialsEl.hidden = initials.length === 0;
    }
  }
}

if (!customElements.get('fx-avatar')) {
  customElements.define('fx-avatar', FxAvatar);
}
