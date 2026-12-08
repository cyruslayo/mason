import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-icon';
import { playTick } from '../tokens/audio';
import { SOCIAL_BUTTON_MOTION, duration, prefersReducedMotion, socialButtonPressVars } from '../tokens/motion';

type Provider = 'google' | 'github' | 'apple' | 'x' | 'discord' | 'linkedin';
type Theme = 'darkroom' | 'brand';

const PROVIDERS: readonly Provider[] = ['google', 'github', 'apple', 'x', 'discord', 'linkedin'];

const LABELS: Record<Provider, string> = {
  google: 'Google',
  github: 'GitHub',
  apple: 'Apple',
  x: 'X',
  discord: 'Discord',
  linkedin: 'LinkedIn',
};

/** Official provider fill / contrast, used by `theme="brand"`. */
const BRAND_FILL: Record<Provider, { bg: string; fg: string }> = {
  google: { bg: '#ffffff', fg: '#1f1f1f' },
  github: { bg: '#181717', fg: '#ffffff' },
  apple: { bg: '#000000', fg: '#ffffff' },
  x: { bg: '#000000', fg: '#ffffff' },
  discord: { bg: '#5865f2', fg: '#ffffff' },
  linkedin: { bg: '#0a66c2', fg: '#ffffff' },
};

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
    --_bg: var(--fx-surface-elevated);
    --_fg: var(--fx-ink);
    --_bd: var(--fx-border-strong);
    --_height: 40px;
    --_radius: var(--fx-radius-md, 10px);

    max-width: 100%;
  }

  :host([hidden]) { display: none; }

  :host([full-width]) {
    display: flex;
    width: 100%;
  }

  .button {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    box-sizing: border-box;
    width: 100%;
    height: var(--_height);
    padding: 0 18px;
    border-radius: var(--_radius);
    border: 1px solid var(--_bd);
    background: var(--_bg);
    color: var(--_fg);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1;
    white-space: nowrap;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    will-change: transform;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      color 160ms ease,
      box-shadow 160ms ease;
  }

  /* Darkroom — Precision Darkroom elevated surface with a 1px hairline. */
  :host([theme="darkroom"]) .button,
  :host(:not([theme])) .button {
    background: var(--_bg);
    border-color: var(--_bd);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.06),
      var(--fx-shadow-sm);
  }

  :host([theme="darkroom"]) .button::before,
  :host(:not([theme])) .button::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--fx-sheen);
    opacity: 0.4;
    pointer-events: none;
    z-index: -1;
  }

  :host([theme="darkroom"]) .button:hover:not(:disabled),
  :host(:not([theme])) .button:hover:not(:disabled) {
    background: var(--fx-surface-hover);
    border-color: var(--fx-border-strong);
  }

  :host([theme="brand"]) .button {
    background: var(--_bg);
    color: var(--_fg);
    border-color: color-mix(in srgb, var(--_fg) 18%, transparent);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), var(--fx-shadow-sm);
  }

  :host([theme="brand"]) .button::before {
    display: none;
  }

  :host([theme="brand"]) .button:hover:not(:disabled) {
    filter: brightness(1.06);
  }

  :host(:not([theme])) .button:focus-visible,
  :host([theme]) .button:focus-visible,
  .button:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring), var(--fx-shadow-sm);
  }

  :host([icon-only]) .button {
    width: var(--_height);
    padding: 0;
  }

  .glyph {
    flex: none;
    color: currentColor;
  }

  .label {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host([icon-only]) .label {
    display: none;
  }

  .spinner {
    position: absolute;
    width: 16px;
    height: 16px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 2px solid currentColor;
    border-right-color: transparent;
    animation: fx-social-spin 0.8s linear infinite;
  }

  .spinner[hidden] { display: none; }

  :host([loading]) .glyph,
  :host([loading]) .label {
    opacity: 0.35;
  }

  :host([loading]) .button {
    cursor: progress;
  }

  :host([disabled]) .button {
    cursor: not-allowed;
    opacity: 0.45;
    box-shadow: none;
    background: var(--fx-surface-hover);
    color: var(--fx-ink-muted);
    border-color: var(--fx-border);
  }

  @keyframes fx-social-spin {
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .button { transition-duration: 0.001ms; }
    .spinner { animation-duration: 1.6s; }
  }
`;

const content = `
  <button class="button" part="button" type="button">
    <span class="spinner" part="spinner" aria-hidden="true" hidden></span>
    <fx-icon class="glyph" part="glyph" size="md"></fx-icon>
    <span class="label" part="label"></span>
  </button>
`;

export class FxSocialButton extends FxElement {
  static get observedAttributes(): string[] {
    return ['provider', 'theme', 'label', 'icon-only', 'full-width', 'loading', 'disabled'];
  }

  private button!: HTMLButtonElement;
  private glyph!: HTMLElement;
  private labelEl!: HTMLSpanElement;
  private spinner!: HTMLSpanElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.button = this.query<HTMLButtonElement>('.button');
    this.glyph = this.query<HTMLElement>('.glyph');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.spinner = this.query<HTMLSpanElement>('.spinner');

    this.button.addEventListener('pointerdown', this.onPointerDown);
    this.button.addEventListener('keydown', this.onKeyDown);
    this.button.addEventListener('click', this.onClick);
    this.button.addEventListener('blur', this.onBlur);
  }

  private safeProvider(): Provider {
    const raw = this.getAttribute('provider');
    return PROVIDERS.includes(raw as Provider) ? (raw as Provider) : 'github';
  }

  private safeTheme(): Theme {
    const raw = this.getAttribute('theme');
    return raw === 'brand' ? 'brand' : 'darkroom';
  }

  protected sync(): void {
    if (!this.button) return;

    const provider = this.safeProvider();
    if (this.getAttribute('provider') !== provider) setAttr(this, 'provider', provider);
    const theme = this.safeTheme();
    if (this.getAttribute('theme') !== theme) setAttr(this, 'theme', theme);

    const disabled = this.flag('disabled');
    const loading = this.flag('loading');
    const inert = disabled || loading;
    const iconOnly = this.flag('icon-only');

    this.button.disabled = disabled;
    this.button.setAttribute('aria-busy', String(loading));
    this.button.setAttribute('aria-disabled', String(inert));

    const official = BRAND_FILL[provider];
    if (theme === 'brand') {
      this.style.setProperty('--_bg', official.bg);
      this.style.setProperty('--_fg', official.fg);
    } else {
      this.style.removeProperty('--_bg');
      this.style.removeProperty('--_fg');
    }

    setAttr(this.glyph, 'name', `brand:${provider}`);

    const label = this.getAttribute('label') ?? `Continue with ${LABELS[provider]}`;
    this.labelEl.textContent = label;
    if (iconOnly) this.button.setAttribute('aria-label', label);
    else this.button.removeAttribute('aria-label');

    this.spinner.hidden = !loading;

    if (inert) {
      gsap.to(this.button, {
        scale: 1,
        duration: duration('fast'),
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }

  private isInert(): boolean {
    return this.flag('disabled') || this.flag('loading');
  }

  private onPointerDown = (): void => {
    if (this.isInert()) return;
    this.press();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.isInert() || event.repeat) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // Native <button> still emits `click`; never preventDefault here.
    this.press();
  };

  private onClick = (): void => {
    if (this.isInert()) return;
    playTick();
  };

  private onBlur = (): void => {
    gsap.to(this.button, {
      scale: 1,
      duration: duration('fast'),
      overwrite: 'auto',
    });
  };

  /** Sprint 1 self-rebounding press: 1 → 0.95 @ 0.08s → 1 @ 0.34s. */
  private press(): void {
    if (prefersReducedMotion()) {
      gsap.to(this.button, {
        scale: SOCIAL_BUTTON_MOTION.pressScale,
        duration: duration('instant'),
        yoyo: true,
        repeat: 1,
        ease: 'none',
        overwrite: 'auto',
        onComplete: () => gsap.set(this.button, { scale: 1 }),
      });
      return;
    }
    const vars = socialButtonPressVars();
    gsap
      .timeline({ defaults: { overwrite: 'auto' } })
      .to(this.button, {
        scale: SOCIAL_BUTTON_MOTION.pressScale,
        duration: SOCIAL_BUTTON_MOTION.pressDip,
        ease: 'power2.out',
      })
      .to(this.button, { scale: 1, duration: vars.duration, ease: vars.ease });
  }

  disconnectedCallback(): void {
    gsap.killTweensOf(this.button);
  }
}

if (!customElements.get('fx-social-button')) {
  customElements.define('fx-social-button', FxSocialButton);
}
