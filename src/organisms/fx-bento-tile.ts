import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { bentoLiftVars } from '../tokens/motion';
import { prefersReducedMotion } from '../tokens/motion';

type ColSpan = '1' | '2' | '3';
type RowSpan = '1' | '2';

const COL_SPANS: readonly ColSpan[] = ['1', '2', '3'];
const ROW_SPANS: readonly RowSpan[] = ['1', '2'];

const styles = `
  :host {
    --_bx: 50%;
    --_by: 50%;
    --_spot: 0;
    --_spot-r: 220px;

    position: relative;
    display: block;
    min-width: 0;
    grid-column: span 1;
    grid-row: span 1;
  }

  :host([hidden]) {
    display: none;
  }

  :host([col-span="2"]) { grid-column: span 2; }
  :host([col-span="3"]) { grid-column: span 3; }
  :host([row-span="2"]) { grid-row: span 2; }

  .tile {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    gap: 14px;
    height: 100%;
    padding: 20px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    overflow: hidden;
    will-change: transform;
    transition:
      border-color 200ms ease,
      background-color 200ms ease,
      box-shadow 200ms ease;
  }

  .tile::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 52%;
    background: var(--fx-sheen);
    opacity: 0.5;
    pointer-events: none;
    z-index: -1;
  }

  /* Cursor-proximity hairline spotlight. The mask keeps the gradient only on
     the 1px border ring, so neighbouring tiles glow cohesively. */
  .spotlight {
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    padding: 1px;
    background: radial-gradient(
      var(--_spot-r) circle at var(--_bx) var(--_by),
      color-mix(in srgb, var(--fx-accent) 78%, transparent),
      transparent 72%
    );
    -webkit-mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
    opacity: var(--_spot);
    pointer-events: none;
    transition: opacity 200ms ease;
    z-index: 1;
  }

  :host([interactive]) .tile {
    cursor: pointer;
  }

  :host([interactive]) .tile:hover {
    border-color: var(--fx-border-strong);
    box-shadow: var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.24));
  }

  .media {
    margin: -20px -20px 0;
    overflow: hidden;
    border-radius: var(--fx-radius-lg, 14px) var(--fx-radius-lg, 14px) 0 0;
  }

  .media[hidden] { display: none; }

  ::slotted([slot="media"]) {
    display: block;
    width: 100%;
  }

  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .header[hidden] { display: none; }

  .meta {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .eyebrow {
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .eyebrow:empty { display: none; }

  .title {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.35;
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .description {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.55;
    color: var(--fx-ink-muted);
  }

  .description:empty { display: none; }

  .header-slot {
    flex: none;
  }

  .header-slot[hidden] { display: none; }

  .body {
    flex: 1;
    min-height: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.55;
    color: var(--fx-ink-muted);
  }

  .footer {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .footer[hidden] { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .tile,
    .spotlight {
      transition: none;
    }

    .spotlight {
      display: none;
    }
  }
`;

const content = `
  <div class="tile" part="tile">
    <div class="media" part="media" hidden><slot name="media"></slot></div>
    <header class="header" part="header" hidden>
      <div class="meta">
        <span class="eyebrow" part="eyebrow"></span>
        <h3 class="title" part="title"></h3>
        <p class="description" part="description"></p>
      </div>
      <div class="header-slot" part="header-slot" hidden><slot name="header"></slot></div>
    </header>
    <div class="body" part="body"><slot></slot></div>
    <div class="footer" part="footer" hidden><slot name="footer"></slot></div>
    <span class="spotlight" part="spotlight" aria-hidden="true"></span>
  </div>
`;

const hasContent = (slot: HTMLSlotElement): boolean =>
  slot
    .assignedNodes({ flatten: true })
    .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);

export class FxBentoTile extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['col-span', 'row-span', 'eyebrow', 'title', 'description', 'interactive'];
  }

  private tile!: HTMLDivElement;
  private media!: HTMLDivElement;
  private header!: HTMLElement;
  private eyebrowEl!: HTMLSpanElement;
  private titleEl!: HTMLHeadingElement;
  private descriptionEl!: HTMLParagraphElement;
  private headerSlotWrap!: HTMLDivElement;
  private footer!: HTMLDivElement;

  private hoverTween: gsap.core.Tween | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.tile = this.query<HTMLDivElement>('.tile');
    this.media = this.query<HTMLDivElement>('.media');
    this.header = this.query<HTMLElement>('.header');
    this.eyebrowEl = this.query<HTMLSpanElement>('.eyebrow');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.descriptionEl = this.query<HTMLParagraphElement>('.description');
    this.headerSlotWrap = this.query<HTMLDivElement>('.header-slot');
    this.footer = this.query<HTMLDivElement>('.footer');

    this.query<HTMLSlotElement>('slot[name="media"]').addEventListener(
      'slotchange',
      this.refreshSlots,
    );
    this.query<HTMLSlotElement>('slot[name="header"]').addEventListener(
      'slotchange',
      this.refreshSlots,
    );
    this.query<HTMLSlotElement>('slot[name="footer"]').addEventListener(
      'slotchange',
      this.refreshSlots,
    );

    this.tile.addEventListener('pointerenter', this.onPointerEnter);
    this.tile.addEventListener('pointerleave', this.onPointerLeave);
  }

  protected sync(): void {
    if (!this.tile) return;

    setAttr(this, 'col-span', this.safeColSpan());
    setAttr(this, 'row-span', this.safeRowSpan());

    this.eyebrowEl.textContent = this.getAttribute('eyebrow') ?? '';
    this.titleEl.textContent = this.getAttribute('title') ?? '';
    this.descriptionEl.textContent = this.getAttribute('description') ?? '';

    this.refreshSlots();
  }

  private safeColSpan(): ColSpan {
    const raw = this.getAttribute('col-span');
    return COL_SPANS.includes(raw as ColSpan) ? (raw as ColSpan) : '1';
  }

  private safeRowSpan(): RowSpan {
    const raw = this.getAttribute('row-span');
    return ROW_SPANS.includes(raw as RowSpan) ? (raw as RowSpan) : '1';
  }

  private refreshSlots = (): void => {
    const mediaSlot = this.query<HTMLSlotElement>('slot[name="media"]');
    const headerSlot = this.query<HTMLSlotElement>('slot[name="header"]');
    const footerSlot = this.query<HTMLSlotElement>('slot[name="footer"]');

    this.media.hidden = !hasContent(mediaSlot);
    this.headerSlotWrap.hidden = !hasContent(headerSlot);
    this.footer.hidden = !hasContent(footerSlot);

    const hasMeta = Boolean(
      this.eyebrowEl.textContent ||
        this.titleEl.textContent ||
        this.descriptionEl.textContent,
    );
    this.header.hidden = !hasMeta && this.headerSlotWrap.hidden;
  };

  /** Called by the parent grid to position the shared spotlight. */
  public setSpotlight(x: number, y: number, active: boolean): void {
    this.style.setProperty('--_bx', `${x}%`);
    this.style.setProperty('--_by', `${y}%`);
    this.style.setProperty('--_spot', active ? '1' : '0');
  }

  private onPointerEnter = (): void => {
    if (!this.flag('interactive') || prefersReducedMotion()) return;
    const vars = bentoLiftVars();
    this.hoverTween?.kill();
    this.hoverTween = gsap.to(this.tile, {
      y: -2,
      scale: 1.006,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onPointerLeave = (): void => {
    if (!this.flag('interactive')) return;
    const vars = bentoLiftVars();
    this.hoverTween?.kill();
    this.hoverTween = gsap.to(this.tile, {
      y: 0,
      scale: 1,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  disconnectedCallback(): void {
    this.hoverTween?.kill();
    this.hoverTween = null;
  }
}

if (!customElements.get('fx-bento-tile')) {
  customElements.define('fx-bento-tile', FxBentoTile);
}
