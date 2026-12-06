import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { GALLERY_MOTION, galleryPolaroidAngle } from '../tokens/motion-5c';
import '../atoms/fx-badge';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';
import '../atoms/fx-image';
import '../molecules/fx-dialog';
import '../molecules/fx-pagination';

type GalleryLayout = 'masonry' | 'polaroid' | 'carousel';
type GalleryColumn = '2' | '3' | '4';
type GalleryAspect = 'landscape' | 'portrait' | 'square';

interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  tag?: string;
  aspect?: GalleryAspect;
}

interface DialogElement extends HTMLElement {
  hide?: (reason?: string) => void;
  isOpen?: boolean;
}

const LAYOUTS: readonly GalleryLayout[] = ['masonry', 'polaroid', 'carousel'];
const COLUMNS: readonly GalleryColumn[] = ['2', '3', '4'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
};

const aspectRatio = (aspect: GalleryAspect | undefined): string => {
  if (aspect === 'portrait') return '3 / 4';
  if (aspect === 'square') return '1 / 1';
  return '4 / 3';
};

const parseItems = (raw: string | null): GalleryItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index): GalleryItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<GalleryItem>;
      if (typeof candidate.src !== 'string' || !candidate.src) return [];
      const aspect =
        candidate.aspect === 'portrait' || candidate.aspect === 'square'
          ? candidate.aspect
          : 'landscape';
      return [
        {
          id:
            typeof candidate.id === 'string' && candidate.id
              ? candidate.id
              : `item-${index}`,
          src: candidate.src,
          alt: typeof candidate.alt === 'string' ? candidate.alt : `Image ${index + 1}`,
          caption: typeof candidate.caption === 'string' ? candidate.caption : undefined,
          tag: typeof candidate.tag === 'string' ? candidate.tag : undefined,
          aspect,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_cols: 3;
    --_gap: 16px;

    display: block;
    width: 100%;
    min-width: 0;
  }

  [hidden] { display: none !important; }

  .item {
    position: relative;
    display: block;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    text-align: left;
    cursor: zoom-in;
    -webkit-tap-highlight-color: transparent;
    border-radius: var(--fx-radius-md, 10px);
  }

  .item:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .print {
    position: relative;
    display: block;
    overflow: hidden;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
  }

  .media {
    display: block;
    will-change: transform;
    transition: transform ${GALLERY_MOTION.hoverDuration}s ${GALLERY_MOTION.hoverEaseCss};
  }

  .media fx-image { display: block; }

  .tag {
    position: absolute;
    top: 10px;
    left: 10px;
    z-index: 2;
  }

  .caption {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    margin: 0;
    padding: 28px 14px 12px;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.4;
    color: #fff;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0));
    opacity: 0;
    transform: translateY(${GALLERY_MOTION.captionLift}px);
    transition:
      opacity ${GALLERY_MOTION.hoverDuration}s ${GALLERY_MOTION.hoverEaseCss},
      transform ${GALLERY_MOTION.hoverDuration}s ${GALLERY_MOTION.hoverEaseCss};
    pointer-events: none;
  }

  .caption:empty { display: none; }

  /* ---- masonry ------------------------------------------------------ */

  .gallery[data-layout="masonry"] .track {
    columns: var(--_cols);
    column-gap: var(--_gap);
  }

  .gallery[data-layout="masonry"] .item {
    width: 100%;
    margin: 0 0 var(--_gap);
    break-inside: avoid;
    -webkit-column-break-inside: avoid;
  }

  .gallery[data-layout="masonry"] .item:hover .media,
  .gallery[data-layout="masonry"] .item:focus-visible .media {
    transform: scale(${GALLERY_MOTION.zoom});
  }

  .gallery[data-layout="masonry"] .item:hover .caption,
  .gallery[data-layout="masonry"] .item:focus-visible .caption {
    opacity: 1;
    transform: translateY(0);
  }

  /* ---- polaroid ---------------------------------------------------- */

  .gallery[data-layout="polaroid"] .track {
    display: grid;
    grid-template-columns: repeat(var(--_cols), minmax(0, 1fr));
    gap: calc(var(--_gap) + 8px);
  }

  .gallery[data-layout="polaroid"] .print {
    display: flex;
    flex-direction: column;
    padding: 10px 10px 14px;
    border-radius: 4px;
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    box-shadow: var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.24));
    transform: rotate(var(--_angle, 0deg));
    transition: transform ${GALLERY_MOTION.hoverDuration}s ${GALLERY_MOTION.hoverEaseCss};
    will-change: transform;
  }

  .gallery[data-layout="polaroid"] .media {
    border-radius: 2px;
    overflow: hidden;
  }

  .gallery[data-layout="polaroid"] .item:hover .print,
  .gallery[data-layout="polaroid"] .item:focus-visible .print {
    transform: translateY(${GALLERY_MOTION.polaroidLift}px) rotate(0deg);
  }

  .gallery[data-layout="polaroid"] .tag {
    position: static;
    align-self: center;
    margin-top: 10px;
  }

  .gallery[data-layout="polaroid"] .caption {
    position: static;
    padding: 12px 4px 0;
    background: none;
    color: var(--fx-ink-muted);
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: 0.02em;
    text-align: center;
    opacity: 1;
    transform: none;
  }

  /* ---- carousel ---------------------------------------------------- */

  .gallery[data-layout="carousel"] .track {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    padding: 6px 2px 14px;
    scrollbar-width: thin;
  }

  .gallery[data-layout="carousel"] .item {
    flex: 0 0 min(78%, 560px);
    scroll-snap-align: center;
  }

  .gallery[data-layout="carousel"] .print {
    border-radius: var(--fx-radius-lg, 14px);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18));
  }

  .gallery[data-layout="carousel"] .item:hover .caption,
  .gallery[data-layout="carousel"] .item:focus-visible .caption {
    opacity: 1;
    transform: translateY(0);
  }

  .controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    margin-top: 14px;
  }

  /* ---- lightbox ---------------------------------------------------- */

  .lb {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .lb-stage {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .lb-image {
    flex: 1;
    min-width: 0;
  }

  .lb-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .lb-caption {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.45;
    color: var(--fx-ink-muted);
  }

  .lb-caption:empty { display: none; }

  .lb-readout {
    flex: none;
    margin-left: auto;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: 0.06em;
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    color: var(--fx-ink);
  }

  @media (max-width: 820px) {
    .gallery[data-layout="polaroid"] .track { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gallery[data-layout="masonry"] .track { columns: 2; }
  }

  @media (max-width: 560px) {
    .gallery[data-layout="polaroid"] .track { grid-template-columns: minmax(0, 1fr); }
    .gallery[data-layout="masonry"] .track { columns: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .media,
    .caption,
    .gallery[data-layout="polaroid"] .print { transition: none; }

    .gallery[data-layout="polaroid"] .print { transform: none; }
    .gallery[data-layout="polaroid"] .item:hover .print,
    .gallery[data-layout="polaroid"] .item:focus-visible .print {
      transform: translateY(0) rotate(0deg);
    }
  }
`;

const content = `
  <div class="gallery" part="gallery" data-layout="masonry">
    <div class="track" part="track"></div>
  </div>
  <div class="controls" part="controls" hidden>
    <fx-icon-button class="nav prev" part="prev" label="Previous image" variant="secondary" shape="circle">
      <fx-icon name="chevron-left" size="sm"></fx-icon>
    </fx-icon-button>
    <fx-pagination class="dots" variant="dots"></fx-pagination>
    <fx-icon-button class="nav next" part="next" label="Next image" variant="secondary" shape="circle">
      <fx-icon name="chevron-right" size="sm"></fx-icon>
    </fx-icon-button>
  </div>
  <fx-dialog class="lightbox" size="lg">
    <div class="lb">
      <div class="lb-stage">
        <fx-icon-button class="lb-prev" label="Previous image" variant="secondary" shape="circle">
          <fx-icon name="chevron-left" size="sm"></fx-icon>
        </fx-icon-button>
        <fx-image class="lb-image" fit="contain" aspect="4 / 3" radius="md"></fx-image>
        <fx-icon-button class="lb-next" label="Next image" variant="secondary" shape="circle">
          <fx-icon name="chevron-right" size="sm"></fx-icon>
        </fx-icon-button>
      </div>
      <div class="lb-bar">
        <p class="lb-caption"></p>
        <span class="lb-readout" aria-live="polite"></span>
      </div>
    </div>
  </fx-dialog>
`;

export class FxGallery extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['items', 'layout', 'columns', 'lightbox', 'active-index'];
  }

  private galleryEl!: HTMLDivElement;
  private trackEl!: HTMLDivElement;
  private controlsEl!: HTMLDivElement;
  private prevBtn!: HTMLElement;
  private nextBtn!: HTMLElement;
  private paginationEl!: HTMLElement;
  private lightboxEl!: DialogElement;
  private lightboxImage!: HTMLElement;
  private lightboxCaption!: HTMLParagraphElement;
  private lightboxReadout!: HTMLSpanElement;
  private lightboxPrev!: HTMLElement;
  private lightboxNext!: HTMLElement;

  private items: GalleryItem[] = [];
  private itemsRaw: string | null = null;
  private itemEls: HTMLButtonElement[] = [];
  private activeIndex = 0;
  private lastActive = -1;
  private lastLayout: GalleryLayout | null = null;
  private lightboxOpen = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.galleryEl = this.query<HTMLDivElement>('.gallery');
    this.trackEl = this.query<HTMLDivElement>('.track');
    this.controlsEl = this.query<HTMLDivElement>('.controls');
    this.prevBtn = this.query<HTMLElement>('.nav.prev');
    this.nextBtn = this.query<HTMLElement>('.nav.next');
    this.paginationEl = this.query<HTMLElement>('fx-pagination');
    this.lightboxEl = this.query<DialogElement>('.lightbox');
    this.lightboxImage = this.query<HTMLElement>('.lb-image');
    this.lightboxCaption = this.query<HTMLParagraphElement>('.lb-caption');
    this.lightboxReadout = this.query<HTMLSpanElement>('.lb-readout');
    this.lightboxPrev = this.query<HTMLElement>('.lb-prev');
    this.lightboxNext = this.query<HTMLElement>('.lb-next');

    this.trackEl.addEventListener('click', this.onTrackClick);
    this.prevBtn.addEventListener('click', this.onPrev);
    this.nextBtn.addEventListener('click', this.onNext);
    this.paginationEl.addEventListener('fx-change', this.onDots);
    this.lightboxPrev.addEventListener('click', this.onLightboxPrev);
    this.lightboxNext.addEventListener('click', this.onLightboxNext);
    this.lightboxEl.addEventListener('fx-close', this.onLightboxClose);
  }

  private safeLayout(): GalleryLayout {
    const raw = this.getAttribute('layout');
    return LAYOUTS.includes(raw as GalleryLayout) ? (raw as GalleryLayout) : 'masonry';
  }

  private safeColumns(): GalleryColumn {
    const raw = this.getAttribute('columns');
    return COLUMNS.includes(raw as GalleryColumn) ? (raw as GalleryColumn) : '3';
  }

  private lightboxEnabled(): boolean {
    return this.getAttribute('lightbox') !== 'false';
  }

  protected sync(): void {
    if (!this.galleryEl) return;

    const layout = this.safeLayout();
    if (this.getAttribute('layout') !== layout) setAttr(this, 'layout', layout);
    const columns = this.safeColumns();
    if (this.getAttribute('columns') !== columns) setAttr(this, 'columns', columns);
    this.style.setProperty('--_cols', columns);
    this.galleryEl.dataset.layout = layout;

    const raw = this.getAttribute('items');
    const itemsChanged = raw !== this.itemsRaw;
    if (itemsChanged) {
      this.itemsRaw = raw;
      this.items = parseItems(raw);
      this.activeIndex = clamp(this.activeIndex, 0, Math.max(0, this.items.length - 1));
      this.renderItems();
    }

    const rawIndex = Number.parseInt(this.getAttribute('active-index') ?? '', 10);
    const nextIndex = clamp(
      Number.isFinite(rawIndex) ? rawIndex : 0,
      0,
      Math.max(0, this.items.length - 1),
    );
    if (this.getAttribute('active-index') !== String(nextIndex)) {
      setAttr(this, 'active-index', String(nextIndex));
    }
    this.activeIndex = nextIndex;

    const layoutChanged = layout !== this.lastLayout;
    this.lastLayout = layout;

    const showControls = layout === 'carousel' && this.items.length > 1;
    this.controlsEl.hidden = !showControls;
    if (showControls) {
      if (this.paginationEl.getAttribute('total') !== String(this.items.length)) {
        setAttr(this.paginationEl, 'total', String(this.items.length));
      }
      if (this.paginationEl.getAttribute('page') !== String(this.activeIndex + 1)) {
        setAttr(this.paginationEl, 'page', String(this.activeIndex + 1));
      }
      this.prevBtn.toggleAttribute('disabled', this.activeIndex <= 0);
      this.nextBtn.toggleAttribute('disabled', this.activeIndex >= this.items.length - 1);
    }

    const shouldScroll =
      itemsChanged || layoutChanged || this.activeIndex !== this.lastActive;
    this.lastActive = this.activeIndex;
    if (shouldScroll && layout === 'carousel') this.scrollToActive();

    if (this.lightboxOpen) {
      this.populateLightbox();
      this.emitLightboxChange(true);
    }
  }

  private renderItems(): void {
    const fragment = document.createDocumentFragment();
    this.itemEls = [];

    this.items.forEach((item, index) => {
      const button = el('button', 'item');
      button.type = 'button';
      button.setAttribute('part', 'item');
      button.dataset.index = String(index);
      button.setAttribute('aria-label', `Open image ${index + 1}: ${item.alt}`);
      button.style.setProperty('--_angle', `${galleryPolaroidAngle(index)}deg`);

      const print = el('span', 'print');

      const media = el('span', 'media');
      const image = document.createElement('fx-image');
      image.setAttribute('src', item.src);
      image.setAttribute('alt', item.alt);
      image.setAttribute('aspect', aspectRatio(item.aspect));
      image.setAttribute('radius', 'none');
      image.setAttribute('lazy', 'false');
      media.append(image);

      if (item.tag) {
        const tag = document.createElement('fx-badge');
        tag.className = 'tag';
        tag.setAttribute('variant', 'accent');
        tag.setAttribute('size', 'sm');
        tag.textContent = item.tag;
        print.append(media, tag);
      } else {
        print.append(media);
      }

      const caption = el('span', 'caption');
      caption.textContent = item.caption ?? '';
      print.append(caption);

      button.append(print);
      fragment.append(button);
      this.itemEls.push(button);
    });

    this.trackEl.replaceChildren(fragment);
    this.lastActive = -1;
  }

  private scrollToActive(): void {
    const item = this.itemEls[this.activeIndex];
    if (!item) return;
    const left =
      item.offsetLeft - Math.max(0, (this.trackEl.clientWidth - item.clientWidth) / 2);
    this.trackEl.scrollTo({
      left: Math.max(0, left),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }

  private itemAt(index: number): GalleryItem | undefined {
    return this.items[index];
  }

  private applyIndex(index: number): void {
    const clamped = clamp(index, 0, Math.max(0, this.items.length - 1));
    if (clamped === this.activeIndex && this.getAttribute('active-index') === String(clamped)) {
      return;
    }
    this.activeIndex = clamped;
    setAttr(this, 'active-index', String(clamped));
  }

  private selectItem(index: number): void {
    const item = this.itemAt(index);
    if (!item) return;
    this.applyIndex(index);
    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { index, item },
        bubbles: true,
        composed: true,
      }),
    );

    if (this.lightboxEnabled()) this.openLightbox(index);
  }

  private openLightbox(index: number): void {
    this.applyIndex(index);
    this.populateLightbox();
    this.lightboxOpen = true;

    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', this.onKeyDown);
    }
    this.lightboxEl.setAttribute('open', '');
    this.emitLightboxChange(true);
  }

  private populateLightbox(): void {
    const item = this.itemAt(this.activeIndex);
    if (!item) {
      this.lightboxImage.removeAttribute('src');
      this.lightboxImage.setAttribute('alt', '');
      this.lightboxCaption.textContent = '';
      this.lightboxReadout.textContent = '';
      return;
    }

    this.lightboxImage.setAttribute('src', item.src);
    this.lightboxImage.setAttribute('alt', item.alt);
    this.lightboxImage.setAttribute('aspect', aspectRatio(item.aspect));
    this.lightboxCaption.textContent = item.caption ?? '';
    this.lightboxReadout.textContent = `${this.activeIndex + 1} / ${this.items.length}`;
    this.lightboxPrev.toggleAttribute('disabled', this.activeIndex <= 0);
    this.lightboxNext.toggleAttribute(
      'disabled',
      this.activeIndex >= this.items.length - 1,
    );
  }

  private emitLightboxChange(open: boolean): void {
    const item = this.itemAt(this.activeIndex);
    this.dispatchEvent(
      new CustomEvent('fx-lightbox-change', {
        detail: { open, index: this.activeIndex, item },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private stepLightbox(delta: number): void {
    const next = clamp(this.activeIndex + delta, 0, this.items.length - 1);
    if (next === this.activeIndex) return;
    // `sync()` repopulates the lightbox and emits `fx-lightbox-change`.
    this.applyIndex(next);
    playTick();
  }

  private closeLightbox(): void {
    this.lightboxEl.hide?.('escape');
  }

  private onTrackClick = (event: MouseEvent): void => {
    const path = event
      .composedPath()
      .filter((node): node is Node => node instanceof Node);
    const item = path.find(
      (node): node is HTMLButtonElement =>
        node instanceof HTMLButtonElement && node.classList.contains('item'),
    );
    if (!item) return;
    const index = Number.parseInt(item.dataset.index ?? '', 10);
    if (Number.isFinite(index)) this.selectItem(index);
  };

  private onPrev = (): void => {
    if (this.activeIndex <= 0) return;
    this.applyIndex(this.activeIndex - 1);
    playTick();
    this.emitSelectForActive();
  };

  private onNext = (): void => {
    if (this.activeIndex >= this.items.length - 1) return;
    this.applyIndex(this.activeIndex + 1);
    playTick();
    this.emitSelectForActive();
  };

  private emitSelectForActive(): void {
    const item = this.itemAt(this.activeIndex);
    if (!item) return;
    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { index: this.activeIndex, item },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onDots = (event: Event): void => {
    const page = Number((event as CustomEvent<{ page?: number }>).detail?.page);
    if (!Number.isFinite(page)) return;
    this.applyIndex(page - 1);
  };

  private onLightboxPrev = (): void => {
    this.stepLightbox(-1);
  };

  private onLightboxNext = (): void => {
    this.stepLightbox(1);
  };

  private onLightboxClose = (): void => {
    this.lightboxOpen = false;
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.onKeyDown);
    }
    this.emitLightboxChange(false);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!this.lightboxOpen) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.stepLightbox(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.stepLightbox(1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.closeLightbox();
    }
  };

  disconnectedCallback(): void {
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.onKeyDown);
    }
    this.lightboxOpen = false;
  }
}

if (!customElements.get('fx-gallery')) {
  customElements.define('fx-gallery', FxGallery);
}
