import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { prefersReducedMotion } from '../tokens/motion';
import {
  PAYMENT_CARD_MOTION,
  paymentFlipVars,
  paymentLiftVars,
  paymentTiltVars,
} from '../tokens/motion-3z';

type Brand = 'auto' | 'visa' | 'mastercard' | 'amex' | 'generic';
type Variant = 'obsidian' | 'obsidian-accent' | 'glass';
type ResolvedBrand = Exclude<Brand, 'auto'>;

const BRANDS: readonly Brand[] = ['auto', 'visa', 'mastercard', 'amex', 'generic'];
const VARIANTS: readonly Variant[] = ['obsidian', 'obsidian-accent', 'glass'];

const digitsOnly = (value: string): string => value.replace(/\D+/g, '');

const groupNumber = (digits: string): string => {
  if (digits.length === 0) return '';
  // Amex uses 4-6-5 grouping; everything else groups in fours.
  if (/^3[47]/.test(digits)) {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
      .filter((part) => part.length > 0)
      .join(' ');
  }
  return digits.replace(/(.{4})/g, '$1 ').trim();
};

const maskNumber = (digits: string): string => {
  if (digits.length <= 4) return digits;
  const visible = digits.slice(-4);
  const masked = '•'.repeat(Math.max(0, digits.length - 4));
  return groupNumber(masked + visible);
};

const detectBrand = (digits: string): ResolvedBrand => {
  if (/^4/.test(digits)) return 'visa';
  if (/^3[47]/.test(digits)) return 'amex';
  const first2 = Number(digits.slice(0, 2));
  const first4 = Number(digits.slice(0, 4));
  if (
    (digits.length >= 2 && first2 >= 51 && first2 <= 55) ||
    (digits.length >= 4 && first4 >= 2221 && first4 <= 2720)
  ) {
    return 'mastercard';
  }
  return 'generic';
};

const BRAND_LABEL: Record<ResolvedBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  generic: 'Card',
};

const styles = `
  :host {
    display: inline-block;
    perspective: 1200px;
    max-width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) { display: none; }

  .scene {
    position: relative;
    width: 360px;
    max-width: 100%;
    aspect-ratio: 1.586 / 1;
    transform-style: preserve-3d;
    will-change: transform;
  }

  .face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 20px 22px;
    border-radius: var(--fx-radius-lg, 18px);
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow:
      0 18px 44px rgba(0, 0, 0, 0.46),
      inset 0 1px 0 rgba(255, 255, 255, 0.18);
    color: #f7f8f8;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  .front {
    transform: rotateY(0deg);
  }

  .back {
    transform: rotateY(180deg);
    justify-content: flex-start;
    gap: 14px;
  }

  /* -- Front face chrome ---------------------------------------------- */
  .topline {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    position: relative;
    z-index: 2;
  }

  .chip {
    width: 44px;
    height: 34px;
    border-radius: 7px;
    background:
      linear-gradient(135deg, #d8c99a, #b39a5e 46%, #e6d9ab 62%, #a98f52);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.4);
    position: relative;
  }

  .chip::before,
  .chip::after {
    content: "";
    position: absolute;
    background: rgba(0, 0, 0, 0.16);
  }

  .chip::before {
    inset: 0;
    border-radius: inherit;
    background:
      linear-gradient(90deg, transparent 46%, rgba(0, 0, 0, 0.22) 47%, rgba(0, 0, 0, 0.22) 53%, transparent 54%),
      linear-gradient(0deg, transparent 46%, rgba(0, 0, 0, 0.22) 47%, rgba(0, 0, 0, 0.22) 53%, transparent 54%);
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8125rem;
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.02em;
    text-transform: uppercase;
    color: rgba(247, 248, 248, 0.92);
  }

  .brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 22px;
  }

  .brand-mark svg { height: 22px; width: auto; display: block; }

  .brand-visa {
    display: inline-block;
    font-style: italic;
    font-weight: 800;
    font-size: 1.05rem;
    letter-spacing: 0.06em;
    line-height: 1;
    color: #f7f8f8;
    transform: skewX(-6deg);
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
  }

  .brand-amex {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 20px;
    padding: 0 7px;
    border-radius: 3px;
    background: #2e77bc;
    color: #fff;
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    line-height: 1;
  }

  .number {
    position: relative;
    z-index: 2;
    font-family: var(--fx-font-mono);
    font-size: 1.28rem;
    letter-spacing: 0.12em;
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .number:empty::before {
    content: "•••• •••• •••• ••••";
    color: rgba(247, 248, 248, 0.5);
  }

  .meta {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
  }

  .field-label {
    font-size: 0.5625rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(247, 248, 248, 0.55);
    margin-bottom: 3px;
  }

  .field-value {
    font-size: 0.8125rem;
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: 0.05em;
    color: rgba(247, 248, 248, 0.95);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 220px;
  }

  .expiry { text-align: right; }

  .expiry .field-value {
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  /* -- Back face ------------------------------------------------------ */
  .stripe {
    height: 42px;
    margin: 4px -22px 0;
    background: linear-gradient(90deg, #0b0b0c, #1c1d21 50%, #0b0b0c);
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    border-bottom: 1px solid rgba(0, 0, 0, 0.4);
  }

  .signature {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: 38px;
    padding: 0 12px;
    border-radius: 4px;
    background: repeating-linear-gradient(
      -45deg,
      #e8e8ea,
      #e8e8ea 6px,
      #f4f4f5 6px,
      #f4f4f5 12px
    );
    color: #111214;
  }

  .cvc {
    font-family: var(--fx-font-mono);
    font-size: 0.9375rem;
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.16em;
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  .back-note {
    font-size: 0.625rem;
    line-height: 1.5;
    color: rgba(247, 248, 248, 0.5);
    letter-spacing: 0.01em;
  }

  /* -- Variants ------------------------------------------------------- */
  :host([variant="obsidian"]) .face,
  :host(:not([variant])) .face {
    background:
      radial-gradient(120% 120% at 8% 0%, #232634 0%, transparent 46%),
      linear-gradient(150deg, #14161c 0%, #0b0c10 60%, #07080a 100%);
  }

  :host([variant="obsidian-accent"]) .face {
    background:
      radial-gradient(130% 130% at 100% 0%, rgba(94, 106, 210, 0.55) 0%, transparent 48%),
      radial-gradient(120% 120% at 0% 100%, rgba(255, 122, 69, 0.28) 0%, transparent 50%),
      linear-gradient(150deg, #191b26 0%, #101119 58%, #07080a 100%);
  }

  :host([variant="glass"]) .face {
    background:
      linear-gradient(150deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04)),
      rgba(20, 22, 30, 0.55);
    backdrop-filter: blur(16px) saturate(150%);
    -webkit-backdrop-filter: blur(16px) saturate(150%);
    border-color: rgba(255, 255, 255, 0.24);
  }

  .sheen {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    border-radius: inherit;
    opacity: 0;
    background: radial-gradient(
      circle ${PAYMENT_CARD_MOTION.sheenRadius}px at var(--_sx, 50%) var(--_sy, 0%),
      rgba(255, 255, 255, 0.42),
      rgba(120, 200, 255, 0.16) 34%,
      transparent 68%
    );
    mix-blend-mode: screen;
    will-change: opacity;
  }

  .holo {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    border-radius: inherit;
    opacity: 0;
    background: linear-gradient(
      calc(var(--_angle, 120deg)),
      transparent 30%,
      rgba(120, 200, 255, 0.22) 44%,
      rgba(255, 140, 200, 0.22) 52%,
      rgba(140, 255, 210, 0.2) 60%,
      transparent 72%
    );
    mix-blend-mode: screen;
    will-change: opacity;
  }

  @media (prefers-reduced-motion: reduce) {
    .scene { transform: none !important; }
    .sheen, .holo { display: none; }
  }
`;

const VISA_MARK = `<span class="brand-word brand-visa">VISA</span>`;

const MASTERCARD_MARK = `<svg viewBox="0 0 36 22" aria-hidden="true"><circle cx="13" cy="11" r="10" fill="#eb001b"/><circle cx="23" cy="11" r="10" fill="#f79e1b" fill-opacity="0.9"/></svg>`;

const AMEX_MARK = `<span class="brand-amex">AMEX</span>`;

const brandMarkup = (brand: ResolvedBrand): string => {
  switch (brand) {
    case 'visa':
      return VISA_MARK;
    case 'mastercard':
      return MASTERCARD_MARK;
    case 'amex':
      return AMEX_MARK;
    default:
      return `<svg viewBox="0 0 24 16" aria-hidden="true"><rect x="0.5" y="0.5" width="23" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-opacity="0.7"/><path d="M0.5 5h23" stroke="currentColor" stroke-opacity="0.7"/></svg>`;
  }
};

const content = `
  <div class="scene" part="scene">
    <div class="face front" part="front">
      <span class="sheen" aria-hidden="true"></span>
      <span class="holo" aria-hidden="true"></span>
      <div class="topline">
        <span class="chip" aria-hidden="true"></span>
        <span class="brand"><span class="brand-mark"></span></span>
      </div>
      <div class="number" part="number"></div>
      <div class="meta">
        <div class="holder">
          <div class="field-label">Card holder</div>
          <div class="field-value holder-value">CARD HOLDER</div>
        </div>
        <div class="expiry">
          <div class="field-label">Expires</div>
          <div class="field-value expiry-value">MM/YY</div>
        </div>
      </div>
    </div>
    <div class="face back" part="back">
      <div class="stripe" aria-hidden="true"></div>
      <div class="signature"><span class="cvc">•••</span></div>
      <div class="back-note">This card is fictitious. CVC is a demo value — never enter real payment data.</div>
    </div>
  </div>
`;

export class FxPaymentCard extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['number', 'holder', 'expiry', 'cvc', 'brand', 'flipped', 'variant', 'masked', 'interactive'];
  }

  private scene!: HTMLDivElement;
  private numberEl!: HTMLDivElement;
  private holderEl!: HTMLDivElement;
  private expiryEl!: HTMLDivElement;
  private markEl!: HTMLSpanElement;
  private cvcEl!: HTMLSpanElement;
  private sheen!: HTMLSpanElement;
  private holo!: HTMLSpanElement;

  private hovered = false;
  private flippedState = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.scene = this.query<HTMLDivElement>('.scene');
    this.numberEl = this.query<HTMLDivElement>('.number');
    this.holderEl = this.query<HTMLDivElement>('.holder-value');
    this.expiryEl = this.query<HTMLDivElement>('.expiry-value');
    this.markEl = this.query<HTMLSpanElement>('.brand-mark');
    this.cvcEl = this.query<HTMLSpanElement>('.cvc');
    this.sheen = this.query<HTMLSpanElement>('.sheen');
    this.holo = this.query<HTMLSpanElement>('.holo');

    this.addEventListener('pointerenter', this.onPointerEnter);
    this.addEventListener('pointerleave', this.onPointerLeave);
    this.addEventListener('pointermove', this.onPointerMove);
  }

  private safeBrand(): Brand {
    const raw = this.getAttribute('brand');
    return BRANDS.includes(raw as Brand) ? (raw as Brand) : 'auto';
  }

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'obsidian';
  }

  private interactiveFlag(): boolean {
    return this.getAttribute('interactive') !== 'false';
  }

  private resolvedBrand(): ResolvedBrand {
    const requested = this.safeBrand();
    const digits = digitsOnly(this.getAttribute('number') ?? '');
    if (requested === 'auto') return detectBrand(digits);
    return requested;
  }

  protected sync(): void {
    if (!this.scene) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) this.setAttribute('variant', variant);

    const digits = digitsOnly(this.getAttribute('number') ?? '');
    const brand = this.resolvedBrand();

    const masked = this.flag('masked');
    this.numberEl.textContent = masked ? maskNumber(digits) : groupNumber(digits);
    this.numberEl.setAttribute(
      'aria-label',
      digits
        ? `${BRAND_LABEL[brand]} ending ${digits.slice(-4)}`
        : 'Card number',
    );

    this.holderEl.textContent = (this.getAttribute('holder') ?? 'CARD HOLDER').toUpperCase() || 'CARD HOLDER';
    this.expiryEl.textContent = this.getAttribute('expiry') ?? 'MM/YY';
    this.cvcEl.textContent = this.getAttribute('cvc') || '•••';

    const markup = brandMarkup(brand);
    if (this.markEl.dataset.brand !== brand) {
      this.markEl.dataset.brand = brand;
      this.markEl.innerHTML = markup;
      this.markEl.setAttribute('aria-label', BRAND_LABEL[brand]);
      this.markEl.setAttribute('role', 'img');
    }

    const flipped = this.flag('flipped');
    if (flipped !== this.flippedState) {
      this.flippedState = flipped;
      this.applyFlip(flipped);
    }

    if (!this.interactiveFlag()) {
      gsap.set(this.scene, { rotateX: 0, rotateY: this.flippedState ? 180 : 0, y: 0 });
      this.sheen.style.opacity = '0';
      this.holo.style.opacity = '0';
    }
  }

  private baseRotationY(): number {
    return this.flippedState ? 180 : 0;
  }

  private applyFlip(flipped: boolean): void {
    const targetY = flipped ? 180 : 0;

    if (prefersReducedMotion()) {
      gsap.set(this.scene, { rotateY: targetY, rotateX: 0 });
      return;
    }

    const vars = paymentFlipVars();
    gsap.to(this.scene, {
      rotateY: targetY,
      rotateX: 0,
      y: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  private animateLift(enter: boolean): void {
    if (prefersReducedMotion()) return;
    const vars = paymentLiftVars();
    gsap.to(this.scene, {
      y: enter ? PAYMENT_CARD_MOTION.lift : 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  private onPointerEnter = (): void => {
    if (!this.interactiveFlag()) return;
    this.hovered = true;
    this.animateLift(true);
    if (prefersReducedMotion()) return;
    gsap.to([this.sheen, this.holo], {
      opacity: PAYMENT_CARD_MOTION.sheenOpacity,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  private onPointerLeave = (): void => {
    this.hovered = false;
    if (prefersReducedMotion()) {
      gsap.set(this.scene, { rotateX: 0, rotateY: this.baseRotationY(), y: 0 });
      this.sheen.style.opacity = '0';
      this.holo.style.opacity = '0';
      return;
    }
    const vars = paymentTiltVars();
    gsap.to(this.scene, {
      rotateX: 0,
      rotateY: this.baseRotationY(),
      y: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
    gsap.to([this.sheen, this.holo], {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.interactiveFlag() || !this.hovered || prefersReducedMotion()) return;

    const rect = this.scene.getBoundingClientRect();
    if (rect.width === 0) return;

    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));

    const max = PAYMENT_CARD_MOTION.tiltMax;
    const rotateY = (px - 0.5) * 2 * max;
    const rotateX = -(py - 0.5) * 2 * max;

    const vars = paymentTiltVars();
    gsap.to(this.scene, {
      rotateX,
      rotateY: this.baseRotationY() + rotateY,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });

    this.sheen.style.setProperty('--_sx', `${(px * 100).toFixed(1)}%`);
    this.sheen.style.setProperty('--_sy', `${(py * 100).toFixed(1)}%`);
    this.holo.style.setProperty('--_angle', `${(110 + px * 120).toFixed(0)}deg`);
  };

  public get brand(): ResolvedBrand {
    return this.resolvedBrand();
  }

  public get isFlipped(): boolean {
    return this.flippedState;
  }

  disconnectedCallback(): void {
    gsap.killTweensOf([this.scene, this.sheen, this.holo]);
  }
}

if (!customElements.get('fx-payment-card')) {
  customElements.define('fx-payment-card', FxPaymentCard);
}
