import { FxBatch2CElement } from './progress-base';

type SkeletonVariant = 'text' | 'rect' | 'circle';

const VARIANTS: readonly SkeletonVariant[] = ['text', 'rect', 'circle'];

const styles = `
  :host {
    --_radius: var(--fx-radius-sm, 6px);
    --_w: 100%;
    --_h: auto;

    display: block;
    width: var(--_w);
    line-height: 0;
  }

  :host([hidden]) { display: none; }

  .lines {
    display: flex;
    flex-direction: column;
    gap: 0.6em;
    width: 100%;
  }

  .skeleton {
    position: relative;
    overflow: hidden;
    isolation: isolate;
    width: 100%;
    border-radius: var(--_radius);
    background: var(--fx-surface-hover, #1a1c20);
    /* Zero-CLS: the element reserves a real box; layout never shifts on reveal. */
  }

  /* Diagonal shimmer band. */
  .skeleton::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(
      105deg,
      transparent 30%,
      color-mix(in srgb, var(--fx-ink) 9%, transparent) 50%,
      transparent 70%
    );
    background-size: 220% 100%;
    background-position: 180% 0;
    pointer-events: none;
    opacity: 0;
  }

  :host([animated]:not([animated="false"])) .skeleton::after {
    opacity: 1;
    animation: fx-skeleton-shimmer 1.5s ease-in-out infinite;
  }

  :host([variant="text"]) .skeleton,
  :host(:not([variant])) .skeleton {
    height: var(--_h, 0.85em);
    min-height: 10px;
  }

  :host([variant="rect"]) .skeleton {
    height: var(--_h, 96px);
  }

  :host([variant="circle"]) {
    width: var(--_w, 44px);
  }

  :host([variant="circle"]) .lines {
    display: block;
    width: var(--_w, 44px);
  }

  :host([variant="circle"]) .skeleton {
    width: var(--_w, 44px);
    height: var(--_h, 44px);
    border-radius: 50%;
  }

  @keyframes fx-skeleton-shimmer {
    0% { background-position: 180% 0; }
    100% { background-position: -80% 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    :host([animated]:not([animated="false"])) .skeleton::after {
      animation: none;
      opacity: 0;
    }
  }
`;

const content = `
  <div class="lines" part="lines"></div>
`;

export class FxSkeleton extends FxBatch2CElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['variant', 'width', 'height', 'lines', 'animated'];
  }

  private linesEl!: HTMLDivElement;
  private shapes: HTMLDivElement[] = [];

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.linesEl = this.query<HTMLDivElement>('.lines');
  }

  private safeVariant(): SkeletonVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as SkeletonVariant) ? (raw as SkeletonVariant) : 'text';
  }

  private lineCount(): number {
    const raw = Number(this.getAttribute('lines'));
    return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
  }

  protected sync(): void {
    if (!this.linesEl) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) this.setAttribute('variant', variant);

    const width = this.getAttribute('width');
    const height = this.getAttribute('height');
    if (width) this.style.setProperty('--_w', width);
    else this.style.removeProperty('--_w');
    if (height) this.style.setProperty('--_h', height);
    else this.style.removeProperty('--_h');

    const count = variant === 'text' ? this.lineCount() : 1;
    const shapes = this.shapeCount(count);
    shapes.forEach((shape, index) => {
      const short = variant === 'text' && count > 1 && index === count - 1 && !width;
      shape.style.width = short ? '62%' : '';
    });

    this.linesEl.setAttribute('aria-hidden', 'true');
  }

  private shapeCount(count: number): HTMLDivElement[] {
    while (this.shapes.length < count) {
      const shape = document.createElement('div');
      shape.className = 'skeleton';
      shape.setAttribute('part', 'skeleton');
      this.shapes.push(shape);
      this.linesEl.append(shape);
    }
    while (this.shapes.length > count) {
      this.shapes.pop()?.remove();
    }
    return this.shapes;
  }
}

if (!customElements.get('fx-skeleton')) {
  customElements.define('fx-skeleton', FxSkeleton);
}
