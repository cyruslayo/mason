import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { prefersReducedMotion } from '../tokens/motion';
import '../atoms/fx-number-flow';
import '../atoms/fx-icon';
import { parseItems, toNumber } from './batch-5b-utils';

type Variant = 'band' | 'cards' | 'divided';

const VARIANTS: readonly Variant[] = ['band', 'cards', 'divided'];

interface MetricItem {
  label?: string;
  value?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  delta?: string;
  detail?: string;
}

interface MetricView {
  flow: HTMLElement;
  value: number;
  decimals: number;
}

const styles = `
  [hidden] {
    display: none !important;
  }

  :host {
    display: block;
    width: 100%;
    min-width: 0;
    container-type: inline-size;
  }

  :host([hidden]) { display: none; }

  .section {
    display: flex;
    flex-direction: column;
    gap: 24px;
    width: 100%;
  }

  .header {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 60ch;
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
    font-size: clamp(1.25rem, 3vw, 1.9rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.02em;
    line-height: 1.18;
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .band {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 0;
    width: 100%;
    border-radius: var(--fx-radius-lg, 14px);
  }

  .metric {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 26px 24px;
    min-width: 0;
    text-align: left;
  }

  /* Divided — hairline separators between cells, no fill. */
  :host([variant="divided"]) .metric + .metric {
    border-left: 1px solid var(--fx-border);
  }

  /* Band — an elevated surface strip wrapping all cells. */
  :host([variant="band"]) .band {
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    overflow: hidden;
  }

  :host([variant="band"]) .metric::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 46%;
    background: var(--fx-sheen);
    opacity: 0.5;
    pointer-events: none;
    z-index: -1;
  }

  :host([variant="band"]) .metric + .metric {
    border-left: 1px solid var(--fx-border);
  }

  /* Cards — each cell becomes its own framed card. */
  :host([variant="cards"]) .band {
    gap: 14px;
  }

  :host([variant="cards"]) .metric {
    border: 1px solid var(--fx-border);
    border-radius: var(--fx-radius-lg, 14px);
    background: var(--fx-surface-elevated);
    overflow: hidden;
  }

  :host([variant="cards"]) .metric::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 46%;
    background: var(--fx-sheen);
    opacity: 0.5;
    pointer-events: none;
    z-index: -1;
  }

  .value-row {
    display: flex;
    align-items: baseline;
    gap: 8px;
  }

  .value {
    font-size: clamp(1.75rem, 4vw, 2.5rem);
    line-height: 1;
    letter-spacing: -0.03em;
    color: var(--fx-ink);
  }

  .delta {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.01em;
    color: var(--fx-success);
    white-space: nowrap;
  }

  .delta[hidden] { display: none; }

  .delta[data-negative] { color: var(--fx-danger); }

  .label {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .label:empty { display: none; }

  .detail {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.45;
    color: var(--fx-ink-muted);
  }

  .detail:empty { display: none; }

  @container (max-width: 560px) {
    :host([variant="divided"]) .metric + .metric {
      border-left: 0;
      border-top: 1px solid var(--fx-border);
    }

    :host([variant="band"]) .metric + .metric {
      border-left: 0;
      border-top: 1px solid var(--fx-border);
    }
  }
`;

const content = `
  <section class="section" part="section">
    <header class="header" part="header" hidden>
      <p class="eyebrow" part="eyebrow"></p>
      <h2 class="title" part="title"></h2>
    </header>
    <div class="band" part="band"></div>
  </section>
`;

export class FxMetricsBand extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['eyebrow', 'title', 'variant', 'items'];
  }

  private headerEl!: HTMLElement;
  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private bandEl!: HTMLDivElement;

  private views: MetricView[] = [];
  private renderedKey = '';
  private observer: IntersectionObserver | null = null;
  private played = false;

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
    this.bandEl = this.query<HTMLDivElement>('.band');

    if (typeof IntersectionObserver === 'function') {
      this.observer = new IntersectionObserver(this.onIntersect, { threshold: 0.35 });
    }
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'divided';
  }

  protected sync(): void {
    if (!this.bandEl) return;

    setAttr(this, 'variant', this.safeVariant());

    const eyebrow = this.getAttribute('eyebrow') ?? '';
    const title = this.getAttribute('title') ?? '';
    this.eyebrowEl.textContent = eyebrow;
    this.titleEl.textContent = title;
    this.headerEl.hidden = !eyebrow && !title;

    const raw = this.getAttribute('items') ?? '';
    if (raw !== this.renderedKey) {
      this.renderedKey = raw;
      this.played = false;
      this.renderItems(parseItems<MetricItem>(raw));
    }

    // Reduced motion (or an already-played band) shows the final numbers now.
    if (prefersReducedMotion() || this.played) this.settle();
  }

  private renderItems(items: MetricItem[]): void {
    this.observer?.disconnect();
    this.bandEl.replaceChildren();
    this.views = [];

    for (const item of items) {
      const metric = document.createElement('div');
      metric.className = 'metric';
      metric.part.add('metric');

      const valueRow = document.createElement('div');
      valueRow.className = 'value-row';

      const id = item.label ?? '';
      const value = toNumber(item.value, 0);
      const decimals =
        typeof item.decimals === 'number'
          ? Math.max(0, Math.min(4, Math.floor(item.decimals)))
          : Number.isInteger(value)
            ? 0
            : 1;

      const flow = document.createElement('fx-number-flow');
      flow.className = 'value';
      flow.setAttribute('prefix', item.prefix ?? '');
      flow.setAttribute('suffix', item.suffix ?? '');
      flow.setAttribute('decimals', String(decimals));
      // Start at zero so an in-view scroll reads as a count-up.
      flow.setAttribute('value', '0');
      flow.setAttribute('duration', '0.9');
      if (id) flow.setAttribute('aria-label', `${id} ${item.prefix ?? ''}${value}${item.suffix ?? ''}`);

      valueRow.append(flow);

      if (item.delta) {
        const delta = document.createElement('span');
        delta.className = 'delta';
        delta.part.add('delta');
        const negative = item.delta.trim().startsWith('-');
        if (negative) delta.dataset.negative = '';
        const icon = document.createElement('fx-icon');
        icon.setAttribute('name', negative ? 'arrow-down' : 'arrow-up');
        icon.setAttribute('size', 'xs');
        const text = document.createElement('span');
        text.textContent = item.delta;
        delta.append(icon, text);
        valueRow.append(delta);
      }

      const label = document.createElement('p');
      label.className = 'label';
      label.textContent = item.label ?? '';

      const detail = document.createElement('p');
      detail.className = 'detail';
      detail.textContent = item.detail ?? '';

      metric.append(valueRow, label, detail);
      this.bandEl.append(metric);
      this.views.push({ flow, value, decimals });
    }

    if (this.observer && !prefersReducedMotion()) {
      this.observer.observe(this.bandEl);
    } else {
      this.played = true;
      this.settle();
    }
  }

  private settle(): void {
    for (const view of this.views) {
      setAttr(view.flow, 'value', String(view.value));
    }
  }

  private onIntersect = (entries: IntersectionObserverEntry[]): void => {
    const visible = entries.some((entry) => entry.isIntersecting);
    if (!visible || this.played) return;
    this.played = true;
    this.observer?.disconnect();

    if (prefersReducedMotion()) {
      this.settle();
      return;
    }

    this.views.forEach((view) => {
      setAttr(view.flow, 'value', String(view.value));
    });
  };

  disconnectedCallback(): void {
    this.observer?.disconnect();
  }
}

if (!customElements.get('fx-metrics-band')) {
  customElements.define('fx-metrics-band', FxMetricsBand);
}
