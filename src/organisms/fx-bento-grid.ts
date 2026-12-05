import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { BENTO_MOTION } from '../tokens/motion-4b';
import { prefersReducedMotion } from '../tokens/motion';
import './fx-bento-tile';

const COLUMNS = ['1', '2', '3', '4'];

const styles = `
  :host {
    --_gap: 16px;
    --_cols: 3;

    position: relative;
    display: block;
    width: 100%;
    container-type: inline-size;
  }

  :host([hidden]) {
    display: none;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(var(--_cols), minmax(0, 1fr));
    gap: var(--_gap);
    width: 100%;
  }

  /* Auto-collapse on narrow containers so tiles never crush. */
  @container (max-width: 640px) {
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    ::slotted(fx-bento-tile[col-span="3"]) {
      grid-column: span 2;
    }
  }

  @container (max-width: 420px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }

    ::slotted(fx-bento-tile[col-span="2"]),
    ::slotted(fx-bento-tile[col-span="3"]) {
      grid-column: span 1;
    }
  }
`;

const content = `
  <div class="grid" part="grid"><slot></slot></div>
`;

export class FxBentoGrid extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['columns', 'gap', 'spotlight'];
  }

  private grid!: HTMLDivElement;
  private tiles: Array<InstanceType<typeof HTMLElement>> = [];
  private spotlight = true;
  private raf = 0;
  private pending: { x: number; y: number } | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.grid = this.query<HTMLDivElement>('.grid');

    this.grid.addEventListener('pointermove', this.onPointerMove);
    this.grid.addEventListener('pointerleave', this.onPointerLeave);

    this.query<HTMLSlotElement>('slot').addEventListener('slotchange', this.collectTiles);

    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      query.addEventListener?.('change', this.onMotionPreferenceChange);
    }
  }

  protected sync(): void {
    if (!this.grid) return;

    const raw = this.getAttribute('columns');
    const columns = COLUMNS.includes(raw ?? '') ? (raw as string) : '3';
    setAttr(this, 'columns', columns);
    this.style.setProperty('--_cols', columns);

    const gap = this.getAttribute('gap') ?? '16px';
    this.style.setProperty('--_gap', gap);

    this.spotlight = !this.hasAttribute('spotlight') || this.getAttribute('spotlight') !== 'false';
    if (prefersReducedMotion()) this.clearSpotlight();

    this.collectTiles();
  }

  private collectTiles = (): void => {
    const slot = this.query<HTMLSlotElement>('slot');
    this.tiles = slot
      .assignedElements({ flatten: true })
      .filter((node): node is HTMLElement => node instanceof HTMLElement)
      .filter((node) => node.tagName.toLowerCase() === 'fx-bento-tile');
  };

  private clearSpotlight(): void {
    for (const tile of this.tiles) {
      const setter = (tile as unknown as { setSpotlight?: (x: number, y: number, a: boolean) => void }).setSpotlight;
      if (typeof setter === 'function') setter.call(tile, 50, 50, false);
    }
  }

  private onMotionPreferenceChange = (): void => {
    if (prefersReducedMotion()) this.clearSpotlight();
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.spotlight || prefersReducedMotion()) return;
    this.pending = { x: event.clientX, y: event.clientY };

    if (this.raf) return;
    this.raf = window.requestAnimationFrame(this.flush);
  };

  private flush = (): void => {
    this.raf = 0;
    if (!this.pending) return;
    const { x, y } = this.pending;
    this.pending = null;

    for (const tile of this.tiles) {
      const setter = (tile as unknown as { setSpotlight?: (px: number, py: number, a: boolean) => void }).setSpotlight;
      if (typeof setter !== 'function') continue;

      const rect = tile.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      const px = ((x - rect.left) / rect.width) * 100;
      const py = ((y - rect.top) / rect.height) * 100;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const distance = Math.hypot(x - cx, y - cy);
      const reach = Math.max(rect.width, rect.height) / 2 + BENTO_MOTION.spotlightRadius;
      const proximity = Math.max(0, 1 - distance / reach);

      setter.call(tile, clampPercent(px), clampPercent(py), proximity > 0.001);
      tile.style.setProperty('--_spot', String(proximity * BENTO_MOTION.spotlightOpacity));
    }
  };

  private onPointerLeave = (): void => {
    if (this.raf) {
      window.cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    this.pending = null;
    this.clearSpotlight();
  };

  disconnectedCallback(): void {
    if (this.raf) {
      window.cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      window
        .matchMedia('(prefers-reduced-motion: reduce)')
        .removeEventListener?.('change', this.onMotionPreferenceChange);
    }
  }
}

const clampPercent = (value: number): number => Math.max(-10, Math.min(110, value));

if (!customElements.get('fx-bento-grid')) {
  customElements.define('fx-bento-grid', FxBentoGrid);
}
