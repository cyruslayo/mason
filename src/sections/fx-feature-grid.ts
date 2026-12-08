import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { FEATURE_GRID_MOTION, featureGridHoverVars, prefersReducedMotion } from '../tokens/motion';
import '../molecules/fx-featured-icon';
import '../atoms/fx-badge';
import '../atoms/fx-icon';
import { parseItems } from './section-utils';

type Columns = '2' | '3' | '4';
type Variant = 'cards' | 'minimal' | 'bordered';

const COLUMNS: readonly Columns[] = ['2', '3', '4'];
const VARIANTS: readonly Variant[] = ['cards', 'minimal', 'bordered'];

interface FeatureItem {
  icon?: string;
  title?: string;
  description?: string;
  badge?: string;
  href?: string;
}

const styles = `
  [hidden] {
    display: none !important;
  }

  :host {
    --_cols: 3;
    --_gap: 20px;

    display: block;
    width: 100%;
    min-width: 0;
    container-type: inline-size;
  }

  :host([hidden]) { display: none; }

  .section {
    display: flex;
    flex-direction: column;
    gap: 32px;
    width: 100%;
  }

  .header {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 64ch;
  }

  .header[hidden] { display: none; }

  .eyebrow {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .eyebrow:empty { display: none; }

  .title {
    margin: 0;
    font-size: clamp(1.5rem, 3.4vw, 2.25rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.022em;
    line-height: 1.15;
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .description {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.6;
    color: var(--fx-ink-muted);
  }

  .description:empty { display: none; }

  .grid {
    display: grid;
    grid-template-columns: repeat(var(--_cols), minmax(0, 1fr));
    gap: var(--_gap);
    width: 100%;
  }

  .card {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 22px;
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

  .card::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 52%;
    background: var(--fx-sheen);
    opacity: 0.5;
    pointer-events: none;
    z-index: -1;
  }

  /* Pointer-tracked accent hairline (Precision Darkroom sheen). */
  .sheen {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    pointer-events: none;
    border-radius: var(--fx-radius-lg, 14px) var(--fx-radius-lg, 14px) 0 0;
    background: radial-gradient(
      circle ${FEATURE_GRID_MOTION.sheenRadius}px at var(--_sx, 50%) 0%,
      color-mix(in srgb, var(--fx-accent) 88%, transparent),
      transparent 72%
    );
    opacity: 0;
    will-change: opacity;
  }

  /* Minimal — no chrome, just icon + copy. */
  :host([variant="minimal"]) .card {
    padding: 4px 2px;
    border-color: transparent;
    background: transparent;
    border-radius: 0;
  }

  :host([variant="minimal"]) .card::before,
  :host([variant="minimal"]) .sheen {
    display: none;
  }

  /* Bordered — hairline frame, no fill or sheen. */
  :host([variant="bordered"]) .card {
    background: transparent;
    border-color: var(--fx-border-strong);
  }

  :host([variant="bordered"]) .card::before,
  :host([variant="bordered"]) .sheen {
    display: none;
  }

  .card[data-interactive] {
    cursor: pointer;
  }

  .card[data-interactive]:hover {
    border-color: var(--fx-border-strong);
    box-shadow: var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.24));
  }

  .card[data-interactive]:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring), var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.24));
  }

  .icon-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .icon-row[hidden] { display: none; }

  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }

  .name {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.35;
    color: var(--fx-ink);
  }

  .name:empty { display: none; }

  .copy {
    margin: 0;
    flex: 1;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.6;
    color: var(--fx-ink-muted);
  }

  .copy:empty { display: none; }

  .cta {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: 2px;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-accent-text, var(--fx-accent));
    opacity: 0;
    transform: translateX(-3px);
    transition: opacity 180ms ease, transform 180ms ease;
  }

  .cta[hidden] { display: none; }

  .card[data-interactive]:hover .cta,
  .card[data-interactive]:focus-visible .cta {
    opacity: 1;
    transform: translateX(0);
  }

  @container (max-width: 720px) {
    .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container (max-width: 460px) {
    .grid { grid-template-columns: minmax(0, 1fr); }
  }

  @media (prefers-reduced-motion: reduce) {
    .card,
    .cta { transition: none; }
    .sheen { display: none; }
  }
`;

const content = `
  <section class="section" part="section">
    <header class="header" part="header" hidden>
      <p class="eyebrow" part="eyebrow"></p>
      <h2 class="title" part="title"></h2>
      <p class="description" part="description"></p>
    </header>
    <div class="grid" part="grid"></div>
  </section>
`;

export class FxFeatureGrid extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['eyebrow', 'title', 'description', 'columns', 'variant', 'items'];
  }

  private headerEl!: HTMLElement;
  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private descEl!: HTMLParagraphElement;
  private gridEl!: HTMLDivElement;
  private renderedKey = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.headerEl = this.query<HTMLElement>('.header');
    this.eyebrowEl = this.query<HTMLParagraphElement>('.eyebrow');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.descEl = this.query<HTMLParagraphElement>('.description');
    this.gridEl = this.query<HTMLDivElement>('.grid');
  }

  private safeColumns(): Columns {
    const raw = this.getAttribute('columns');
    return COLUMNS.includes(raw as Columns) ? (raw as Columns) : '3';
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'cards';
  }

  protected sync(): void {
    if (!this.gridEl) return;

    setAttr(this, 'columns', this.safeColumns());
    setAttr(this, 'variant', this.safeVariant());
    this.style.setProperty('--_cols', this.safeColumns());

    const eyebrow = this.getAttribute('eyebrow') ?? '';
    const title = this.getAttribute('title') ?? '';
    const description = this.getAttribute('description') ?? '';

    this.eyebrowEl.textContent = eyebrow;
    this.titleEl.textContent = title;
    this.descEl.textContent = description;
    this.headerEl.hidden = !eyebrow && !title && !description;

    const raw = this.getAttribute('items') ?? '';
    const key = `${this.safeVariant()}|${raw}`;
    if (key === this.renderedKey) return;
    this.renderedKey = key;
    this.renderItems(parseItems<FeatureItem>(raw));
  }

  private renderItems(items: FeatureItem[]): void {
    gsap.killTweensOf(this.gridEl.querySelectorAll('.card'));
    this.gridEl.replaceChildren();

    for (const item of items) {
      const card = document.createElement('article');
      card.className = 'card';
      card.part.add('card');

      const iconRow = document.createElement('div');
      iconRow.className = 'icon-row';

      if (item.icon) {
        const icon = document.createElement('fx-featured-icon');
        icon.setAttribute('variant', 'modern');
        icon.setAttribute('size', 'md');
        icon.setAttribute('name', item.icon);
        iconRow.append(icon);
      }

      const head = document.createElement('div');
      head.className = 'head';

      const name = document.createElement('h3');
      name.className = 'name';
      name.textContent = item.title ?? '';
      head.append(name);

      if (item.badge) {
        const badge = document.createElement('fx-badge');
        badge.setAttribute('variant', 'accent');
        badge.setAttribute('size', 'sm');
        badge.textContent = item.badge;
        head.append(badge);
      }

      const copy = document.createElement('p');
      copy.className = 'copy';
      copy.textContent = item.description ?? '';

      card.append(iconRow, head, copy);

      if (item.href) {
        card.dataset.interactive = '';
        card.tabIndex = 0;
        card.setAttribute('role', 'link');

        const cta = document.createElement('span');
        cta.className = 'cta';
        const label = document.createElement('span');
        label.textContent = 'Learn more';
        const arrow = document.createElement('fx-icon');
        arrow.setAttribute('name', 'arrow-right');
        arrow.setAttribute('size', 'xs');
        cta.append(label, arrow);
        card.append(cta);

        card.addEventListener('click', () => this.activate(item));
        card.addEventListener('keydown', this.onCardKeyDown(item));
        this.wireSheen(card);
      }

      this.gridEl.append(card);
    }
  }

  private onCardKeyDown(item: FeatureItem) {
    return (event: KeyboardEvent): void => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      this.activate(item);
    };
  }

  private activate(item: FeatureItem): void {
    this.dispatchEvent(
      new CustomEvent('fx-feature-click', {
        detail: { href: item.href, title: item.title ?? '', item },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private wireSheen(card: HTMLElement): void {
    if (this.safeVariant() !== 'cards') return;

    const sheen = document.createElement('span');
    sheen.className = 'sheen';
    sheen.setAttribute('aria-hidden', 'true');
    card.append(sheen);

    card.addEventListener('pointerenter', () => {
      if (prefersReducedMotion()) return;
      const vars = featureGridHoverVars();
      gsap.to(card, {
        y: FEATURE_GRID_MOTION.lift,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      });
      gsap.to(sheen, {
        opacity: FEATURE_GRID_MOTION.sheenOpacity,
        duration: FEATURE_GRID_MOTION.sheenFade,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });

    card.addEventListener('pointermove', (event) => {
      if (prefersReducedMotion()) return;
      const rect = card.getBoundingClientRect();
      if (rect.width === 0) return;
      const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
      sheen.style.setProperty('--_sx', `${x.toFixed(1)}px`);
    });

    card.addEventListener('pointerleave', () => {
      const vars = featureGridHoverVars();
      gsap.to(card, {
        y: 0,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      });
      gsap.to(sheen, {
        opacity: 0,
        duration: FEATURE_GRID_MOTION.sheenFade,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  }

  disconnectedCallback(): void {
    if (this.gridEl) gsap.killTweensOf(this.gridEl.querySelectorAll('.card'));
  }
}

if (!customElements.get('fx-feature-grid')) {
  customElements.define('fx-feature-grid', FxFeatureGrid);
}
