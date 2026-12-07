import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { PRICING_MOTION, prefersReducedMotion } from '../tokens/motion';
import '../atoms/fx-number-flow';
import '../atoms/fx-toggle';
import '../atoms/fx-badge';
import '../atoms/fx-button';
import '../atoms/fx-icon';
import { parseItems } from './batch-5b-utils';

type Billing = 'monthly' | 'annual';

const BILLINGS: readonly Billing[] = ['monthly', 'annual'];

interface TierFeature {
  text?: string;
  included?: boolean;
}

interface TierItem {
  id?: string;
  name?: string;
  description?: string;
  monthlyPrice?: number | null;
  annualPrice?: number | null;
  customPriceLabel?: string;
  badge?: string;
  highlighted?: boolean;
  ctaLabel?: string;
  features?: Array<string | TierFeature>;
}

interface TierView {
  item: TierItem;
  flow: HTMLElement | null;
  customLabel: HTMLElement | null;
  period: HTMLElement | null;
}

const styles = `
  [hidden] {
    display: none !important;
  }

  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .section {
    display: flex;
    flex-direction: column;
    gap: 30px;
    width: 100%;
  }

  .header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
    max-width: 60ch;
    margin: 0 auto;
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

  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 24px;
  }

  .toggle-row[hidden] { display: none; }

  .toggle-label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted);
    user-select: none;
  }

  .toggle-label[data-active] { color: var(--fx-ink); }

  .save-badge[hidden] { display: none; }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 18px;
    align-items: stretch;
  }

  .tier {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 26px 24px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    overflow: hidden;
    transition:
      border-color 200ms ease,
      box-shadow 200ms ease;
  }

  .tier::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 46%;
    background: var(--fx-sheen);
    opacity: 0.5;
    pointer-events: none;
    z-index: -1;
  }

  /* Highlighted tier — accent hairline ring + subtle top sheen. */
  .tier[data-highlighted] {
    border-color: color-mix(in srgb, var(--fx-accent) 55%, var(--fx-border-strong));
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--fx-accent-glow) 60%, transparent);
  }

  .tier[data-highlighted]::before {
    background:
      radial-gradient(
        120% 90% at 50% 0%,
        color-mix(in srgb, var(--fx-accent) 22%, transparent) 0%,
        transparent 62%
      ),
      var(--fx-sheen);
    opacity: 0.9;
  }

  .tier-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }

  .tier-meta {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }

  .tier-name {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .tier-desc {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.55;
    color: var(--fx-ink-muted);
  }

  .tier-desc:empty { display: none; }

  .price {
    display: flex;
    align-items: baseline;
    gap: 4px;
    min-height: 46px;
    font-variant-numeric: tabular-nums;
  }

  .price-period {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted);
  }

  .price-period:empty { display: none; }

  .custom-price {
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: 1.75rem;
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.02em;
    color: var(--fx-ink);
  }

  .custom-price[hidden] { display: none !important; }

  .price fx-number-flow {
    font-size: 2.25rem;
    letter-spacing: -0.03em;
  }

  .features {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 0;
    margin: 0;
    list-style: none;
    flex: 1;
  }

  .feature {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.5;
    color: var(--fx-ink);
  }

  .feature[data-muted] { color: var(--fx-ink-muted); }

  .feature fx-icon {
    flex: none;
    margin-top: 1px;
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .feature[data-muted] fx-icon { color: var(--fx-ink-muted); }

  .cta {
    width: 100%;
    margin-top: auto;
  }

  .cta fx-button { width: 100%; }

  @media (prefers-reduced-motion: reduce) {
    .tier { transition: none; }
  }
`;

const content = `
  <section class="section" part="section">
    <header class="header" part="header" hidden>
      <p class="eyebrow" part="eyebrow"></p>
      <h2 class="title" part="title"></h2>
      <p class="description" part="description"></p>
    </header>
    <div class="toggle-row" part="toggle-row" hidden>
      <span class="toggle-label toggle-monthly" part="toggle-monthly">Monthly</span>
      <fx-toggle part="toggle" aria-label="Toggle annual billing"></fx-toggle>
      <span class="toggle-label toggle-annual" part="toggle-annual">Annual</span>
      <fx-badge class="save-badge" part="save-badge" variant="success" size="sm" hidden></fx-badge>
    </div>
    <div class="grid" part="grid"></div>
  </section>
`;

export class FxPricingTable extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'eyebrow',
      'title',
      'description',
      'billing',
      'show-toggle',
      'annual-badge',
      'currency',
      'tiers',
    ];
  }

  private headerEl!: HTMLElement;
  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private descEl!: HTMLParagraphElement;
  private toggleRow!: HTMLDivElement;
  private toggleEl!: HTMLElement;
  private monthlyLabel!: HTMLSpanElement;
  private annualLabel!: HTMLSpanElement;
  private saveBadge!: HTMLElement;
  private gridEl!: HTMLDivElement;

  private views: TierView[] = [];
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
    this.toggleRow = this.query<HTMLDivElement>('.toggle-row');
    this.toggleEl = this.query<HTMLElement>('fx-toggle');
    this.monthlyLabel = this.query<HTMLSpanElement>('.toggle-monthly');
    this.annualLabel = this.query<HTMLSpanElement>('.toggle-annual');
    this.saveBadge = this.query<HTMLElement>('.save-badge');
    this.gridEl = this.query<HTMLDivElement>('.grid');

    this.toggleEl.addEventListener('fx-change', this.onToggleChange);
  }

  private safeBilling(): Billing {
    const raw = this.getAttribute('billing');
    return BILLINGS.includes(raw as Billing) ? (raw as Billing) : 'monthly';
  }

  private currency(): string {
    return this.getAttribute('currency') ?? '$';
  }

  protected sync(): void {
    if (!this.gridEl) return;

    // Normalise billing without re-entering: attributeChangedCallback guard
    // stops a same-value write, so this only fires on a real change.
    const billing = this.safeBilling();
    setAttr(this, 'billing', billing);

    const eyebrow = this.getAttribute('eyebrow') ?? '';
    const title = this.getAttribute('title') ?? '';
    const description = this.getAttribute('description') ?? '';
    this.eyebrowEl.textContent = eyebrow;
    this.titleEl.textContent = title;
    this.descEl.textContent = description;
    this.headerEl.hidden = !eyebrow && !title && !description;

    const showToggle = this.getAttribute('show-toggle') !== 'false';
    this.toggleRow.hidden = !showToggle;

    const annualBadge = this.getAttribute('annual-badge') ?? 'Save 20%';
    this.saveBadge.textContent = annualBadge;
    this.saveBadge.hidden = !showToggle || annualBadge.length === 0 || billing !== 'annual';

    this.monthlyLabel.toggleAttribute('data-active', billing === 'monthly');
    this.annualLabel.toggleAttribute('data-active', billing === 'annual');

    // Reflect state onto the toggle without rebuild — focus stays put.
    if (billing === 'annual') this.toggleEl.setAttribute('checked', '');
    else this.toggleEl.removeAttribute('checked');

    const raw = this.getAttribute('tiers') ?? '';
    if (raw !== this.renderedKey) {
      this.renderedKey = raw;
      this.renderTiers(parseItems<TierItem>(raw));
    }

    this.applyBilling(billing);
  }

  private renderTiers(items: TierItem[]): void {
    this.gridEl.replaceChildren();
    this.views = [];

    for (const item of items) {
      const tier = document.createElement('article');
      tier.className = 'tier';
      tier.part.add('tier');
      if (item.highlighted) tier.dataset.highlighted = '';

      const top = document.createElement('div');
      top.className = 'tier-top';

      const meta = document.createElement('div');
      meta.className = 'tier-meta';

      const name = document.createElement('h3');
      name.className = 'tier-name';
      name.textContent = item.name ?? '';
      meta.append(name);

      if (item.description) {
        const desc = document.createElement('p');
        desc.className = 'tier-desc';
        desc.textContent = item.description;
        meta.append(desc);
      }
      top.append(meta);

      if (item.badge) {
        const badge = document.createElement('fx-badge');
        badge.setAttribute('variant', item.highlighted ? 'accent' : 'default');
        badge.setAttribute('size', 'sm');
        badge.textContent = item.badge;
        top.append(badge);
      }

      const price = document.createElement('div');
      price.className = 'price';
      price.part.add('price');

      let flow: HTMLElement | null = null;
      let customLabel: HTMLElement | null = null;
      const period = document.createElement('span');
      period.className = 'price-period';
      period.part.add('period');

      const hasCustom =
        typeof item.monthlyPrice !== 'number' && typeof item.annualPrice !== 'number';

      if (hasCustom) {
        customLabel = document.createElement('span');
        customLabel.className = 'custom-price';
        customLabel.textContent = item.customPriceLabel ?? 'Custom';
        price.append(customLabel, period);
      } else {
        flow = document.createElement('fx-number-flow');
        flow.setAttribute('duration', String(prefersReducedMotion() ? 0 : PRICING_MOTION.priceRoll));
        price.append(flow, period);
      }

      const features = document.createElement('ul');
      features.className = 'features';
      features.part.add('features');
      for (const feature of item.features ?? []) {
        const view: TierFeature =
          typeof feature === 'string' ? { text: feature, included: true } : feature;
        const row = document.createElement('li');
        row.className = 'feature';
        if (view.included === false) row.dataset.muted = '';

        const icon = document.createElement('fx-icon');
        icon.setAttribute('name', view.included === false ? 'close' : 'check');
        icon.setAttribute('size', 'xs');
        const text = document.createElement('span');
        text.textContent = view.text ?? '';
        row.append(icon, text);
        features.append(row);
      }

      const cta = document.createElement('div');
      cta.className = 'cta';
      cta.part.add('cta');
      const button = document.createElement('fx-button');
      button.setAttribute('variant', item.highlighted ? 'primary' : 'secondary');
      button.setAttribute('size', 'md');
      button.textContent = item.ctaLabel ?? 'Choose plan';
      button.addEventListener('click', () => this.selectTier(item));
      cta.append(button);

      tier.append(top, price, features, cta);
      this.gridEl.append(tier);

      this.views.push({ item, flow, customLabel, period });
    }
  }

  private applyBilling(billing: Billing): void {
    const currency = this.currency();
    const annual = billing === 'annual';

    for (const view of this.views) {
      if (!view.flow) continue;
      const raw = annual ? view.item.annualPrice : view.item.monthlyPrice;
      const value = typeof raw === 'number' ? raw : 0;
      const decimals = Number.isInteger(value) ? 0 : 2;

      setAttr(view.flow, 'prefix', currency);
      setAttr(view.flow, 'suffix', '');
      setAttr(view.flow, 'decimals', String(decimals));
      setAttr(view.flow, 'value', String(value));

      if (view.period) view.period.textContent = annual ? '/mo · billed yearly' : '/mo';
    }
  }

  private onToggleChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ checked: boolean }>).detail;
    const next: Billing = detail?.checked ? 'annual' : 'monthly';
    if (next === this.safeBilling()) return;

    playTick();
    setAttr(this, 'billing', next);

    this.dispatchEvent(
      new CustomEvent('fx-billing-change', {
        detail: { billing: next },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private selectTier(item: TierItem): void {
    this.dispatchEvent(
      new CustomEvent('fx-select-tier', {
        detail: { id: item.id ?? '', tier: item, billing: this.safeBilling() },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get('fx-pricing-table')) {
  customElements.define('fx-pricing-table', FxPricingTable);
}
