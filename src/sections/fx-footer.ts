import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { FOOTER_MOTION, footerSocialVars } from '../tokens/motion-5a';
import '../atoms/fx-divider';
import '../atoms/fx-icon';

type Variant = 'columns' | 'compact';
type SocialProvider = 'github' | 'x' | 'linkedin' | 'discord';

const VARIANTS: readonly Variant[] = ['columns', 'compact'];
const SOCIAL_PROVIDERS: readonly SocialProvider[] = ['github', 'x', 'linkedin', 'discord'];

interface FooterLink {
  label: string;
  href?: string;
  external?: boolean;
  badge?: string;
}

interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

interface FooterSocial {
  provider: SocialProvider;
  href?: string;
  label?: string;
}

const parseColumns = (raw: string | null): FooterColumn[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): FooterColumn[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<FooterColumn>;
      if (typeof candidate.heading !== 'string' || !Array.isArray(candidate.links)) return [];
      const links = candidate.links.flatMap((link): FooterLink[] => {
        if (link === null || typeof link !== 'object') return [];
        const l = link as Partial<FooterLink>;
        if (typeof l.label !== 'string') return [];
        return [
          {
            label: l.label,
            href: typeof l.href === 'string' ? l.href : undefined,
            external: l.external === true,
            badge: typeof l.badge === 'string' ? l.badge : undefined,
          },
        ];
      });
      return [{ heading: candidate.heading, links }];
    });
  } catch {
    return [];
  }
};

const parseSocials = (raw: string | null): FooterSocial[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): FooterSocial[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<FooterSocial>;
      if (
        typeof candidate.provider !== 'string' ||
        !SOCIAL_PROVIDERS.includes(candidate.provider as SocialProvider)
      ) {
        return [];
      }
      return [
        {
          provider: candidate.provider as SocialProvider,
          href: typeof candidate.href === 'string' ? candidate.href : undefined,
          label: typeof candidate.label === 'string' ? candidate.label : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const PROVIDER_LABELS: Record<SocialProvider, string> = {
  github: 'GitHub',
  x: 'X',
  linkedin: 'LinkedIn',
  discord: 'Discord',
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .footer {
    width: 100%;
    background: var(--fx-surface);
    color: var(--fx-ink);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  :host([bordered]) .footer,
  :host(:not([bordered="false"])) .footer {
    border-top: 1px solid var(--fx-border);
  }

  .inner {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: clamp(34px, 5vw, 64px) clamp(18px, 4vw, 48px) clamp(22px, 3vw, 30px);
  }

  .top {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 2fr);
    gap: clamp(28px, 5vw, 64px);
    align-items: start;
  }

  :host([variant="compact"]) .top {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }

  .brand-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .brand:empty {
    display: none;
  }

  .brand-mark {
    display: inline-flex;
    width: 26px;
    height: 26px;
    align-items: center;
    justify-content: center;
    border-radius: var(--fx-radius-sm, 6px);
    background: var(--fx-accent);
    color: var(--fx-on-accent);
    font-size: 0.75rem;
    font-weight: var(--fx-weight-semibold, 600);
  }

  .tagline {
    margin: 0;
    max-width: 34ch;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.55;
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .tagline:empty {
    display: none;
  }

  .newsletter {
    width: 100%;
    max-width: 360px;
    margin-top: 2px;
  }

  .newsletter[hidden] {
    display: none !important;
  }

  .socials {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 4px;
  }

  .socials[hidden] {
    display: none !important;
  }

  .social {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border);
    background: transparent;
    color: var(--fx-ink-muted);
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      color 160ms ease,
      border-color 160ms ease,
      background-color 160ms ease;
    will-change: transform;
  }

  .social:hover {
    color: var(--fx-ink);
    border-color: var(--fx-border-strong);
    background: var(--fx-surface-hover);
  }

  .social:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .columns {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: clamp(20px, 3vw, 40px);
    min-width: 0;
  }

  :host([variant="compact"]) .columns {
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  }

  .columns[hidden] {
    display: none !important;
  }

  .column {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .heading {
    margin: 0;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--fx-ink-muted);
  }

  .heading:empty {
    display: none;
  }

  .links {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .link {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    width: fit-content;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--fx-ink-muted);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.4;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    text-decoration: none;
    text-align: left;
    cursor: pointer;
    transition: color 140ms ease;
  }

  .link:hover {
    color: var(--fx-ink);
  }

  .link:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
    border-radius: 3px;
  }

  .link-badge {
    padding: 1px 7px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid color-mix(in srgb, var(--fx-accent) 32%, var(--fx-border));
    background: color-mix(in srgb, var(--fx-accent) 12%, transparent);
    color: var(--fx-accent);
    font-size: 0.625rem;
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.02em;
  }

  .link-badge:empty {
    display: none;
  }

  .divider {
    margin: clamp(22px, 3vw, 34px) 0 clamp(16px, 2vw, 22px);
  }

  .bottom {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 20px;
  }

  .copyright {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .copyright:empty {
    display: none;
  }

  .legal {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 18px;
  }

  .legal[hidden] {
    display: none !important;
  }

  ::slotted([slot="legal"]) {
    display: inline-flex;
    align-items: center;
    gap: 18px;
  }

  @media (max-width: 860px) {
    .top {
      grid-template-columns: minmax(0, 1fr);
      gap: 30px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .social {
      will-change: auto;
    }
  }
`;

const content = `
  <footer class="footer" part="footer">
    <div class="inner" part="inner">
      <div class="top" part="top">
        <div class="brand-col" part="brand-col">
          <span class="brand" part="brand"><span class="brand-attr" part="brand-attr"></span><slot name="brand"></slot></span>
          <p class="tagline" part="tagline"></p>
          <div class="newsletter" part="newsletter" hidden><slot name="newsletter"></slot></div>
          <div class="socials" part="socials" hidden></div>
        </div>
        <div class="columns" part="columns"></div>
      </div>
      <fx-divider class="divider" part="divider"></fx-divider>
      <div class="bottom" part="bottom">
        <span class="copyright" part="copyright"></span>
        <div class="legal" part="legal" hidden><slot name="legal"></slot></div>
      </div>
    </div>
  </footer>
`;

export class FxFooter extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'brand',
      'tagline',
      'copyright',
      'columns',
      'socials',
      'variant',
      'bordered',
    ];
  }

  private footerEl!: HTMLElement;
  private brandAttrEl!: HTMLSpanElement;
  private brandSlot!: HTMLSlotElement;
  private taglineEl!: HTMLParagraphElement;
  private newsletterEl!: HTMLDivElement;
  private newsletterSlot!: HTMLSlotElement;
  private socialsEl!: HTMLDivElement;
  private columnsEl!: HTMLDivElement;
  private copyrightEl!: HTMLSpanElement;
  private legalEl!: HTMLDivElement;
  private legalSlot!: HTMLSlotElement;

  private columns: FooterColumn[] = [];
  private lastColumnsRaw: string | null = null;
  private socials: FooterSocial[] = [];
  private lastSocialsRaw: string | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.footerEl = this.query<HTMLElement>('.footer');
    this.brandAttrEl = this.query<HTMLSpanElement>('.brand-attr');
    this.brandSlot = this.query<HTMLSlotElement>('slot[name="brand"]');
    this.taglineEl = this.query<HTMLParagraphElement>('.tagline');
    this.newsletterEl = this.query<HTMLDivElement>('.newsletter');
    this.newsletterSlot = this.query<HTMLSlotElement>('slot[name="newsletter"]');
    this.socialsEl = this.query<HTMLDivElement>('.socials');
    this.columnsEl = this.query<HTMLDivElement>('.columns');
    this.copyrightEl = this.query<HTMLSpanElement>('.copyright');
    this.legalEl = this.query<HTMLDivElement>('.legal');
    this.legalSlot = this.query<HTMLSlotElement>('slot[name="legal"]');

    this.columnsEl.addEventListener('click', this.onColumnsClick as EventListener);
    this.newsletterSlot.addEventListener('slotchange', this.refreshNewsletter);
    this.legalSlot.addEventListener('slotchange', this.refreshLegal);
    this.brandSlot.addEventListener('slotchange', () => this.sync());
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'columns';
  }

  protected sync(): void {
    if (!this.footerEl) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) setAttr(this, 'variant', variant);

    // Brand: a slotted logo wins; otherwise `brand` renders a mark + wordmark.
    const brand = this.getAttribute('brand') ?? '';
    const hasBrandSlot = this.brandSlot
      .assignedNodes()
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);

    if (hasBrandSlot) {
      this.brandAttrEl.textContent = '';
    } else if (brand.trim()) {
      this.brandAttrEl.textContent = '';
      const mark = document.createElement('span');
      mark.className = 'brand-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = brand.trim().slice(0, 1).toUpperCase();
      const text = document.createElement('span');
      text.textContent = brand;
      this.brandAttrEl.append(mark, text);
    } else {
      this.brandAttrEl.textContent = '';
    }

    this.taglineEl.textContent = this.getAttribute('tagline') ?? '';
    this.copyrightEl.textContent = this.getAttribute('copyright') ?? '';

    const raw = this.getAttribute('columns');
    if (raw !== this.lastColumnsRaw) {
      this.lastColumnsRaw = raw;
      this.columns = parseColumns(raw);
      this.renderColumns();
    }

    const rawSocials = this.getAttribute('socials');
    if (rawSocials !== this.lastSocialsRaw) {
      this.lastSocialsRaw = rawSocials;
      this.socials = parseSocials(rawSocials);
      this.renderSocials();
    }

    this.refreshNewsletter();
    this.refreshLegal();
  }

  private renderColumns(): void {
    this.columnsEl.replaceChildren();
    for (const column of this.columns) {
      const col = document.createElement('div');
      col.className = 'column';

      const heading = document.createElement('p');
      heading.className = 'heading';
      heading.textContent = column.heading;

      const links = document.createElement('div');
      links.className = 'links';

      for (const link of column.links) {
        const node = document.createElement(link.href ? 'a' : 'button');
        node.className = 'link';
        node.dataset.label = link.label;
        if (link.href) {
          (node as HTMLAnchorElement).href = link.href;
          if (link.external) {
            (node as HTMLAnchorElement).target = '_blank';
            (node as HTMLAnchorElement).rel = 'noopener noreferrer';
          }
        } else {
          (node as HTMLButtonElement).type = 'button';
        }

        node.append(document.createTextNode(link.label));

        if (link.badge) {
          const badge = document.createElement('span');
          badge.className = 'link-badge';
          badge.textContent = link.badge;
          node.append(badge);
        }

        links.append(node);
      }

      col.append(heading, links);
      this.columnsEl.append(col);
    }
  }

  private renderSocials(): void {
    this.socialsEl.replaceChildren();
    for (const social of this.socials) {
      const node = document.createElement('a');
      node.className = 'social';
      node.href = social.href ?? '#';
      if (social.href) {
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
      }
      const label = social.label ?? PROVIDER_LABELS[social.provider];
      node.setAttribute('aria-label', label);
      node.dataset.provider = social.provider;

      const icon = document.createElement('fx-icon');
      icon.setAttribute('name', `brand:${social.provider}`);
      icon.setAttribute('size', 'sm');
      icon.setAttribute('aria-hidden', 'true');
      node.append(icon);

      node.addEventListener('pointerenter', this.onSocialEnter);
      node.addEventListener('pointerleave', this.onSocialLeave);
      node.addEventListener('focus', this.onSocialEnter);
      node.addEventListener('blur', this.onSocialLeave);

      this.socialsEl.append(node);
    }
    this.socialsEl.hidden = this.socials.length === 0;
  }

  private refreshNewsletter = (): void => {
    const has = this.newsletterSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.newsletterEl.hidden = !has;
  };

  private refreshLegal = (): void => {
    const has = this.legalSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.legalEl.hidden = !has;
  };

  /* ---------------------------------------------------------------- *
   * Events
   * ---------------------------------------------------------------- */

  private onColumnsClick = (event: MouseEvent): void => {
    const node = event
      .composedPath()
      .find(
        (target): target is HTMLElement =>
          target instanceof HTMLElement && target.classList.contains('link'),
      );
    if (!node) return;
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-navigate', {
        detail: { label: node.dataset.label ?? '' },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onSocialEnter = (event: Event): void => {
    if (prefersReducedMotion()) return;
    const node = event.currentTarget as HTMLElement;
    const vars = footerSocialVars();
    gsap.to(node, {
      y: FOOTER_MOTION.socialLift,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onSocialLeave = (event: Event): void => {
    const node = event.currentTarget as HTMLElement;
    gsap.to(node, {
      y: 0,
      duration: 0.2,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.socialsEl.querySelectorAll('.social'));
  }
}

if (!customElements.get('fx-footer')) {
  customElements.define('fx-footer', FxFooter);
}
