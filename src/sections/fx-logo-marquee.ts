import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { MARQUEE_MOTION } from '../tokens/motion-5b';
import '../atoms/fx-icon';
import { parseItems } from './batch-5b-utils';

type Direction = 'left' | 'right';
type Variant = 'marquee' | 'grid';

const DIRECTIONS: readonly Direction[] = ['left', 'right'];
const VARIANTS: readonly Variant[] = ['marquee', 'grid'];

interface LogoItem {
  name?: string;
  icon?: string;
  href?: string;
}

const styles = `
  [hidden] {
    display: none !important;
  }

  :host {
    --_gap: 48px;
    --_speed: 28s;

    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .wrap {
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
  }

  .label {
    margin: 0;
    text-align: center;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fx-ink-muted);
  }

  .label:empty { display: none; }

  .viewport {
    position: relative;
    width: 100%;
    overflow: hidden;
    /* Edge fade via mask so logos dissolve rather than clip. */
    -webkit-mask-image: linear-gradient(
      90deg,
      transparent 0,
      #000 8%,
      #000 92%,
      transparent 100%
    );
    mask-image: linear-gradient(
      90deg,
      transparent 0,
      #000 8%,
      #000 92%,
      transparent 100%
    );
  }

  /* Grid variant never masks or animates. */
  :host([variant="grid"]) .viewport {
    -webkit-mask-image: none;
    mask-image: none;
    overflow: visible;
  }

  .track {
    display: flex;
    align-items: center;
    width: max-content;
    will-change: transform;
    animation: fx-marquee var(--_speed) linear infinite;
  }

  :host([direction="right"]) .track {
    animation-direction: reverse;
  }

  :host([pause-on-hover]) .viewport:hover .track,
  :host([pause-on-hover]) .viewport:focus-within .track {
    animation-play-state: paused;
  }

  :host([variant="grid"]) .track {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 22px 32px;
    width: 100%;
    animation: none;
    justify-items: center;
  }

  .item {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    flex: none;
    /* A per-item right margin keeps one clone-set exactly half the track, so
       the -50% translate loops seamlessly (a flex gap would not). */
    margin-right: var(--_gap);
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.012em;
    color: var(--fx-ink-muted);
    text-decoration: none;
    white-space: nowrap;
    transition: color 180ms ease, opacity 180ms ease;
    opacity: 0.82;
  }

  :host([variant="grid"]) .item {
    margin-right: 0;
  }

  a.item:hover,
  a.item:focus-visible {
    color: var(--fx-ink);
    opacity: 1;
    outline: none;
  }

  a.item:focus-visible {
    box-shadow: var(--fx-ring);
    border-radius: var(--fx-radius-sm, 6px);
  }

  .item fx-icon {
    color: inherit;
  }

  .wordmark {
    display: inline-flex;
    align-items: baseline;
  }

  @keyframes fx-marquee {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }

  /* Reduced motion — static, centered, non-animated row. */
  @media (prefers-reduced-motion: reduce) {
    .viewport {
      -webkit-mask-image: none;
      mask-image: none;
    }

    .track {
      animation: none;
      transform: none;
      flex-wrap: wrap;
      justify-content: center;
      width: 100%;
      gap: 22px 36px;
    }

    .track .item {
      margin-right: 0;
    }

    /* Hide the duplicated decorative echo — the static row needs one copy. */
    .track .item[aria-hidden="true"] {
      display: none;
    }
  }
`;

const content = `
  <div class="wrap" part="wrap">
    <p class="label" part="label"></p>
    <div class="viewport" part="viewport">
      <div class="track" part="track" data-primary></div>
    </div>
  </div>
`;

export class FxLogoMarquee extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['label', 'items', 'speed', 'direction', 'pause-on-hover', 'variant'];
  }

  private labelEl!: HTMLParagraphElement;
  private track!: HTMLDivElement;
  private renderedKey = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.labelEl = this.query<HTMLParagraphElement>('.label');
    this.track = this.query<HTMLDivElement>('.track');
  }

  private safeDirection(): Direction {
    const raw = this.getAttribute('direction');
    return DIRECTIONS.includes(raw as Direction) ? (raw as Direction) : 'left';
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'marquee';
  }

  private speedSeconds(): number {
    const raw = Number(this.getAttribute('speed'));
    if (!Number.isFinite(raw) || raw <= 0) return MARQUEE_MOTION.defaultSpeed;
    return Math.max(MARQUEE_MOTION.minSpeed, raw);
  }

  protected sync(): void {
    if (!this.track) return;

    setAttr(this, 'direction', this.safeDirection());
    setAttr(this, 'variant', this.safeVariant());
    if (this.getAttribute('pause-on-hover') === null) {
      this.setAttribute('pause-on-hover', '');
    }

    this.style.setProperty('--_speed', `${this.speedSeconds()}s`);
    this.labelEl.textContent = this.getAttribute('label') ?? '';

    const raw = this.getAttribute('items') ?? '';
    const key = `${this.safeVariant()}|${raw}`;
    if (key === this.renderedKey) return;
    this.renderedKey = key;
    this.render(parseItems<LogoItem>(raw));
  }

  private render(items: LogoItem[]): void {
    this.track.replaceChildren();

    for (const item of items) {
      this.track.append(this.buildItem(item, false));
    }

    if (this.safeVariant() === 'grid' || items.length === 0) return;

    // Duplicate the item set inside the same track so the -50% translate is
    // seamless. The clone set is a decorative echo, hidden from assistive tech.
    for (const item of items) {
      this.track.append(this.buildItem(item, true));
    }
  }

  private buildItem(item: LogoItem, isClone: boolean): HTMLElement {
    const node = document.createElement(item.href ? 'a' : 'span');
    node.className = 'item';
    node.part.add('item');

    if (item.href) {
      (node as HTMLAnchorElement).href = item.href;
    }

    // The duplicated set is a decorative echo: hide it from assistive tech and
    // the tab order regardless of whether the original is a link or a label.
    if (isClone) {
      node.setAttribute('aria-hidden', 'true');
      node.setAttribute('tabindex', '-1');
    }

    if (item.icon) {
      const icon = document.createElement('fx-icon');
      icon.setAttribute('name', item.icon);
      icon.setAttribute('size', 'lg');
      node.append(icon);
    }

    const wordmark = document.createElement('span');
    wordmark.className = 'wordmark';
    wordmark.textContent = item.name ?? '';
    node.append(wordmark);

    return node;
  }
}

if (!customElements.get('fx-logo-marquee')) {
  customElements.define('fx-logo-marquee', FxLogoMarquee);
}
