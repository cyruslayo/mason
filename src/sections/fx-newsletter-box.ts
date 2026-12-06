import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playError, playSuccess } from '../tokens/audio';
import { SPRINGS, prefersReducedMotion } from '../tokens/motion';
import { newsletterSuccessVars } from '../tokens/motion-5b';
import '../atoms/fx-button';
import '../atoms/fx-icon';
import '../atoms/fx-input';

type Layout = 'inline' | 'stacked';
type State = 'idle' | 'submitting' | 'success' | 'error';

const LAYOUTS: readonly Layout[] = ['inline', 'stacked'];
const STATES: readonly State[] = ['idle', 'submitting', 'success', 'error'];

// Pragmatic RFC-5322-ish local/domain check — good enough for UI validation.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

  .card {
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
    will-change: transform;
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

  .copy {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .eyebrow {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fx-accent);
  }

  .eyebrow:empty { display: none; }

  .title {
    margin: 0;
    font-size: clamp(1.15rem, 2.6vw, 1.5rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: -0.02em;
    line-height: 1.2;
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

  .form {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    width: 100%;
  }

  :host([layout="stacked"]) .form {
    flex-direction: column;
    align-items: stretch;
  }

  .form[hidden] { display: none !important; }

  .field {
    flex: 1;
    min-width: 0;
  }

  fx-input { width: 100%; }

  .submit {
    flex: none;
  }

  :host([layout="stacked"]) .submit {
    width: 100%;
  }

  :host([layout="stacked"]) .submit fx-button {
    width: 100%;
  }

  .foot {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.45;
    color: var(--fx-ink-muted);
  }

  .foot[hidden] { display: none !important; }

  /* Success confirmation panel. */
  .success {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 18px 18px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid color-mix(in srgb, var(--fx-success) 34%, transparent);
    background: color-mix(in srgb, var(--fx-success) 12%, transparent);
    will-change: transform, opacity;
  }

  .success[hidden] { display: none !important; }

  .success-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: var(--fx-radius-pill, 999px);
    background: color-mix(in srgb, var(--fx-success) 22%, transparent);
    color: var(--fx-success);
  }

  .success-copy {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .success-title {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink);
  }

  .success-email {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .spinner {
    width: 1em;
    height: 1em;
    border-radius: var(--fx-radius-pill, 999px);
    border: 2px solid currentColor;
    border-right-color: transparent;
    animation: fx-newsletter-spin 0.8s linear infinite;
  }

  @keyframes fx-newsletter-spin {
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .spinner { animation-duration: 1.6s; }
  }
`;

const content = `
  <section class="card" part="card">
    <div class="copy" part="copy">
      <p class="eyebrow" part="eyebrow"></p>
      <h3 class="title" part="title"></h3>
      <p class="description" part="description"></p>
    </div>
    <form class="form" part="form" novalidate>
      <div class="field">
        <fx-input class="email" type="email" autocomplete="email"></fx-input>
      </div>
      <div class="submit">
        <fx-button class="submit-button" variant="primary" size="md"></fx-button>
      </div>
    </form>
    <p class="foot" part="foot" hidden>
      <fx-icon name="lock" size="xs"></fx-icon>
      <span class="privacy"></span>
    </p>
    <div class="success" part="success" role="status" aria-live="polite" hidden>
      <span class="success-icon" aria-hidden="true">
        <fx-icon name="check" size="md"></fx-icon>
      </span>
      <div class="success-copy">
        <p class="success-title"></p>
        <span class="success-email"></span>
      </div>
    </div>
  </section>
`;

export class FxNewsletterBox extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'eyebrow',
      'title',
      'description',
      'placeholder',
      'button-label',
      'privacy-note',
      'layout',
      'state',
      'success-message',
    ];
  }

  private cardEl!: HTMLElement;
  private eyebrowEl!: HTMLParagraphElement;
  private titleEl!: HTMLHeadingElement;
  private descEl!: HTMLParagraphElement;
  private formEl!: HTMLFormElement;
  private inputEl!: HTMLElement & { value: string; triggerError?: (m?: string) => void; focusInput?: () => void };
  private submitButton!: HTMLElement;
  private footEl!: HTMLParagraphElement;
  private privacyEl!: HTMLSpanElement;
  private successEl!: HTMLDivElement;
  private successTitle!: HTMLParagraphElement;
  private successEmail!: HTMLSpanElement;

  private shakeTween: gsap.core.Tween | null = null;
  private lastEmail = '';
  private lastState: State = 'idle';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.cardEl = this.query<HTMLElement>('.card');
    this.eyebrowEl = this.query<HTMLParagraphElement>('.eyebrow');
    this.titleEl = this.query<HTMLHeadingElement>('.title');
    this.descEl = this.query<HTMLParagraphElement>('.description');
    this.formEl = this.query<HTMLFormElement>('.form');
    this.inputEl = this.query<HTMLElement & { value: string }>('.email');
    this.submitButton = this.query<HTMLElement>('.submit-button');
    this.footEl = this.query<HTMLParagraphElement>('.foot');
    this.privacyEl = this.query<HTMLSpanElement>('.privacy');
    this.successEl = this.query<HTMLDivElement>('.success');
    this.successTitle = this.query<HTMLParagraphElement>('.success-title');
    this.successEmail = this.query<HTMLSpanElement>('.success-email');

    this.formEl.addEventListener('submit', this.onSubmit);
    this.submitButton.addEventListener('click', this.onSubmit);
    this.inputEl.addEventListener('fx-change', this.onFieldChange);
  }

  private safeLayout(): Layout {
    const raw = this.getAttribute('layout');
    return LAYOUTS.includes(raw as Layout) ? (raw as Layout) : 'inline';
  }

  private safeState(): State {
    const raw = this.getAttribute('state');
    return STATES.includes(raw as State) ? (raw as State) : 'idle';
  }

  protected sync(): void {
    if (!this.formEl) return;

    setAttr(this, 'layout', this.safeLayout());
    setAttr(this, 'state', this.safeState());

    this.eyebrowEl.textContent = this.getAttribute('eyebrow') ?? '';
    this.titleEl.textContent = this.getAttribute('title') ?? 'Stay in the loop';
    this.descEl.textContent = this.getAttribute('description') ?? '';

    this.inputEl.setAttribute('placeholder', this.getAttribute('placeholder') ?? 'you@domain.com');
    this.submitButton.textContent = this.getAttribute('button-label') ?? 'Subscribe';

    const privacy = this.getAttribute('privacy-note') ?? '';
    this.privacyEl.textContent = privacy;
    this.footEl.hidden = privacy.length === 0;

    this.successTitle.textContent = this.getAttribute('success-message') ?? "You're on the list.";

    this.applyState(this.safeState());
  }

  private applyState(state: State): void {
    const success = state === 'success';
    const submitting = state === 'submitting';

    this.formEl.hidden = success;
    this.successEl.hidden = !success;

    setAttr(this.submitButton, 'loading', submitting ? '' : 'false');
    if (!submitting) this.submitButton.removeAttribute('loading');
    setAttr(this.inputEl, 'disabled', submitting || success ? '' : 'false');
    if (!submitting && !success) this.inputEl.removeAttribute('disabled');

    if (state !== 'error') this.clearFieldError();
    if (success && this.lastEmail) this.successEmail.textContent = this.lastEmail;
  }

  private setFieldError(message: string): void {
    setAttr(this.inputEl, 'error', message);
  }

  private clearFieldError(): void {
    if (this.inputEl.hasAttribute('error')) this.inputEl.removeAttribute('error');
  }

  private validate(email: string): string | null {
    if (email.length === 0) return 'Enter your email address';
    if (!EMAIL_RE.test(email)) return 'Enter a valid email address';
    return null;
  }

  private shake(): void {
    this.shakeTween?.kill();

    if (prefersReducedMotion()) {
      gsap.fromTo(
        this.cardEl,
        { x: 0 },
        {
          x: 8,
          duration: 0.08,
          yoyo: true,
          repeat: 1,
          ease: 'none',
          onComplete: () => gsap.set(this.cardEl, { x: 0 }),
        },
      );
      return;
    }

    const distance = 14;
    this.shakeTween = gsap.fromTo(
      this.cardEl,
      { x: 0 },
      {
        keyframes: [
          { x: distance, duration: 0.06, ease: 'power2.out' },
          { x: -distance * 0.78, duration: 0.07, ease: 'power2.inOut' },
          { x: distance * 0.55, duration: 0.075, ease: 'power2.inOut' },
          { x: -distance * 0.34, duration: 0.08, ease: 'power2.inOut' },
          { x: distance * 0.16, duration: 0.08, ease: 'power2.inOut' },
          { x: 0, duration: 0.1, ease: SPRINGS.shake.ease },
        ],
        onComplete: () => gsap.set(this.cardEl, { x: 0 }),
      },
    );
  }

  private popSuccess(): void {
    if (prefersReducedMotion()) return;
    const vars = newsletterSuccessVars();
    gsap.killTweensOf(this.successEl);
    gsap.fromTo(
      this.successEl,
      { opacity: 0, y: 6, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: vars.duration,
        ease: vars.ease,
        clearProps: 'opacity,transform',
      },
    );
  }

  private onSubmit = (event: Event): void => {
    event.preventDefault();
    if (this.safeState() === 'submitting') return;

    const email = (this.inputEl.value ?? '').trim();
    const error = this.validate(email);

    if (error) {
      this.setFieldError(error);
      this.shake();
      playError();
      setAttr(this, 'state', 'error');
      return;
    }

    this.lastEmail = email;
    this.clearFieldError();
    setAttr(this, 'state', 'submitting');

    this.dispatchEvent(
      new CustomEvent('fx-subscribe', {
        detail: { email },
        bubbles: true,
        composed: true,
      }),
    );

    // Let a host drive submitting → success by rewriting `state`. For the
    // standalone case, settle into the confirmation immediately.
    if (this.safeState() === 'submitting') {
      setAttr(this, 'state', 'success');
    }
  };

  // Watch the host transition state → success so the success reveal + chime
  // fire exactly once on entry, while an inline submit still works standalone.
  private onFieldChange = (): void => {
    if (this.safeState() === 'error') {
      this.clearFieldError();
      setAttr(this, 'state', 'idle');
    }
  };

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    super.attributeChangedCallback(name, oldValue, newValue);
    if (name !== 'state' || !this.successEl) return;
    const next = this.safeState();
    if (next === 'success' && this.lastState !== 'success') {
      this.popSuccess();
      playSuccess();
      if (this.lastEmail) this.successEmail.textContent = this.lastEmail;
    }
    this.lastState = next;
  }

  disconnectedCallback(): void {
    this.shakeTween?.kill();
    this.shakeTween = null;
    gsap.killTweensOf(this.successEl);
  }
}

if (!customElements.get('fx-newsletter-box')) {
  customElements.define('fx-newsletter-box', FxNewsletterBox);
}
