import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid, setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { SPATIAL_SPRING, spatialVars } from '../tokens/motion-3b';

const styles = `
  :host {
    --_acc-pad-x: 2px;

    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .heading-row {
    margin: 0;
    font: inherit;
  }

  .header {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 14px var(--_acc-pad-x);
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.35;
    text-align: left;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .header:hover:not(:disabled) {
    background: var(--fx-highlight);
  }

  .header:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .header:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .heading {
    flex: 1;
    min-width: 0;
  }

  .meta {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex: none;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-regular, 400);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
  }

  .meta[hidden] {
    display: none;
  }

  .chevron {
    flex: none;
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    color: var(--fx-ink-muted);
    transition: transform 240ms cubic-bezier(0.2, 0.9, 0.3, 1);
  }

  .header[aria-expanded="true"] .chevron {
    transform: rotate(180deg);
    color: var(--fx-ink);
  }

  .panel {
    height: 0;
    overflow: hidden;
    will-change: height;
  }

  .panel[hidden] {
    display: none;
  }

  .panel-inner {
    padding: 0 var(--_acc-pad-x) 14px;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.55;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <h3 class="heading-row" part="heading-row">
    <button class="header" part="header" type="button" aria-expanded="false">
      <span class="heading" part="heading"></span>
      <span class="meta" part="meta" hidden><slot name="meta"></slot></span>
      <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  </h3>
  <div class="panel" part="panel" role="region">
    <div class="panel-inner"><slot></slot></div>
  </div>
`;

export class FxAccordionItem extends FxElement {
  static get observedAttributes(): string[] {
    return ['heading', 'open', 'disabled'];
  }

  private header!: HTMLButtonElement;
  private headingEl!: HTMLSpanElement;
  private meta!: HTMLSpanElement;
  private metaSlot!: HTMLSlotElement;
  private panel!: HTMLDivElement;
  private inner!: HTMLDivElement;

  private readonly uid = nextUid('fx-accordion-item');
  private openState = false;
  private initialized = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.header = this.query<HTMLButtonElement>('.header');
    this.headingEl = this.query<HTMLSpanElement>('.heading');
    this.meta = this.query<HTMLSpanElement>('.meta');
    this.metaSlot = this.query<HTMLSlotElement>('slot[name="meta"]');
    this.panel = this.query<HTMLDivElement>('.panel');
    this.inner = this.query<HTMLDivElement>('.panel-inner');

    const panelId = `${this.uid}-panel`;
    const headerId = `${this.uid}-header`;
    this.panel.id = panelId;
    this.header.id = headerId;
    setAttr(this.header, 'aria-controls', panelId);
    setAttr(this.panel, 'aria-labelledby', headerId);

    this.panel.hidden = true;
    this.panel.style.height = '0px';

    this.header.addEventListener('click', this.onHeaderClick);
    this.metaSlot.addEventListener('slotchange', this.updateMeta);
  }

  public get open(): boolean {
    return this.hasAttribute('open');
  }

  public set open(value: boolean) {
    this.toggleAttribute('open', value);
  }

  public get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  public set heading(value: string) {
    this.setAttribute('heading', value);
  }

  protected sync(): void {
    if (!this.header) return;

    this.headingEl.textContent = this.heading;
    this.header.disabled = this.flag('disabled');

    const want = this.open;
    if (!this.initialized) {
      this.initialized = true;
      this.openState = want;
      this.applyOpen(want, false);
      this.updateMeta();
      return;
    }

    if (want !== this.openState) {
      this.openState = want;
      this.applyOpen(want, true);
    }
  }

  private updateMeta = (): void => {
    this.meta.hidden = this.metaSlot.assignedNodes({ flatten: true }).length === 0;
  };

  private applyOpen(open: boolean, animate: boolean): void {
    setAttr(this.header, 'aria-expanded', String(open));

    if (open) this.panel.removeAttribute('inert');
    else this.panel.setAttribute('inert', '');

    gsap.killTweensOf(this.panel);

    if (!animate || prefersReducedMotion()) {
      if (open) {
        this.panel.hidden = false;
        this.panel.style.height = 'auto';
      } else {
        this.panel.style.height = '0px';
        this.panel.hidden = true;
      }
      return;
    }

    if (open) {
      this.panel.hidden = false;
      this.panel.style.height = '0px';
      const target = this.inner.offsetHeight;
      const vars = spatialVars();
      gsap.fromTo(
        this.panel,
        { height: 0 },
        {
          height: target,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
          onComplete: () => {
            this.panel.style.height = 'auto';
          },
        },
      );
    } else {
      const start = this.inner.offsetHeight;
      this.panel.style.height = `${start}px`;
      gsap.to(this.panel, {
        height: 0,
        duration: SPATIAL_SPRING.collapseDuration,
        ease: SPATIAL_SPRING.collapseEase,
        overwrite: 'auto',
        onComplete: () => {
          this.panel.style.height = '0px';
          this.panel.hidden = true;
        },
      });
    }
  }

  private onHeaderClick = (): void => {
    if (this.flag('disabled')) return;

    const next = !this.openState;
    this.toggleAttribute('open', next);
    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-toggle', {
        detail: { open: next, heading: this.heading },
        bubbles: true,
        composed: true,
      }),
    );
  };
}

if (!customElements.get('fx-accordion-item')) {
  customElements.define('fx-accordion-item', FxAccordionItem);
}
