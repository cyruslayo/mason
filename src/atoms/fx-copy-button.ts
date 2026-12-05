import { gsap } from 'gsap';

import { playSuccess, playTick } from '../tokens/audio';
import { duration, prefersReducedMotion, springVars } from '../tokens/motion';
import { FxElement } from './base';

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .button {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 34px;
    padding: 0 12px;
    border-radius: var(--fx-radius-sm, 6px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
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
      color 160ms ease;
  }

  .button::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--fx-sheen);
    opacity: 0.3;
    pointer-events: none;
    z-index: -1;
  }

  .button:hover:not(:disabled) {
    background: var(--fx-surface-hover);
  }

  .button:focus-visible {
    box-shadow: var(--fx-ring);
    outline: none;
  }

  .button[data-copied] {
    border-color: color-mix(in srgb, var(--fx-success) 45%, var(--fx-border-strong));
  }

  .icon {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    flex: none;
    color: currentColor;
  }

  .icon svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .icon[data-copied] {
    color: var(--fx-success);
  }

  .icon-check path {
    stroke-dasharray: 22;
    stroke-dashoffset: 22;
  }

  .label {
    display: inline-block;
  }

  .label:empty {
    display: none;
  }
`;

const content = `
  <button class="button" part="button" type="button">
    <span class="icon" part="icon" aria-hidden="true">
      <svg class="icon-copy" viewBox="0 0 16 16" focusable="false">
        <rect x="5.25" y="5.25" width="8.5" height="8.5" rx="1.5" />
        <path d="M10.75 5.25V3.9a1.4 1.4 0 0 0-1.4-1.4H3.9a1.4 1.4 0 0 0-1.4 1.4v5.45a1.4 1.4 0 0 0 1.4 1.4h1.35" />
      </svg>
      <svg class="icon-check" viewBox="0 0 16 16" focusable="false">
        <path d="M3.25 8.4 6.4 11.55 12.75 4.65" />
      </svg>
    </span>
    <span class="label" part="label"></span>
  </button>
`;

const CHECK_PATH_LENGTH = 22;

export class FxCopyButton extends FxElement {
  static get observedAttributes(): string[] {
    return ['value', 'label', 'timeout', 'disabled'];
  }

  private button!: HTMLButtonElement;
  private icon!: HTMLSpanElement;
  private iconCopy!: SVGElement;
  private iconCheck!: SVGElement;
  private checkPath!: SVGPathElement;
  private labelEl!: HTMLSpanElement;
  private resetTimer: number | null = null;
  private copied = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.button = this.query<HTMLButtonElement>('.button');
    this.icon = this.query<HTMLSpanElement>('.icon');
    this.iconCopy = this.query<SVGElement>('.icon-copy');
    this.iconCheck = this.query<SVGElement>('.icon-check');
    this.checkPath = this.query<SVGPathElement>('.icon-check path');
    this.labelEl = this.query<HTMLSpanElement>('.label');

    gsap.set(this.iconCheck, { opacity: 0, scale: 0.6 });
    gsap.set(this.checkPath, { strokeDasharray: CHECK_PATH_LENGTH, strokeDashoffset: CHECK_PATH_LENGTH });

    this.button.addEventListener('click', this.onClick);
  }

  disconnectedCallback(): void {
    this.clearTimer();
  }

  protected sync(): void {
    if (!this.button) return;

    const label = this.getAttribute('label') ?? '';
    const disabled = this.flag('disabled');

    this.button.disabled = disabled;
    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    const idleLabel = label || 'Copy to clipboard';
    if (this.copied) {
      this.button.setAttribute('aria-label', 'Copied');
    } else {
      this.button.setAttribute('aria-label', idleLabel);
    }
  }

  private get timeoutMs(): number {
    const raw = Number(this.getAttribute('timeout'));
    return Number.isFinite(raw) && raw > 0 ? raw : 1800;
  }

  private async copyToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fall through to the legacy path
    }

    try {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.top = '-9999px';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(helper);
      return ok;
    } catch {
      return false;
    }
  }

  private playConfirm(): void {
    const spring = springVars('snappy', { duration: 0.34 });
    this.copied = true;
    this.clearTimer();

    this.dispatchEvent(
      new CustomEvent('fx-copy', {
        detail: { value: this.getAttribute('value') ?? '', copied: true },
        bubbles: true,
        composed: true,
      }),
    );

    this.button.setAttribute('data-copied', '');
    this.button.setAttribute('aria-label', 'Copied');
    this.icon.setAttribute('data-copied', '');

    gsap.killTweensOf([this.iconCopy, this.iconCheck, this.button]);

    if (prefersReducedMotion()) {
      gsap.set(this.iconCopy, { opacity: 0, scale: 0.6 });
      gsap.set(this.iconCheck, { opacity: 1, scale: 1 });
      gsap.set(this.checkPath, { strokeDashoffset: 0 });
    } else {
      gsap
        .timeline()
        .to(this.iconCopy, { opacity: 0, scale: 0.6, duration: 0.1, ease: 'power2.in' }, 0)
        .to(this.iconCheck, { opacity: 1, scale: 0.6, duration: 0.08, ease: 'none' }, 0.08)
        .to(this.iconCheck, { scale: 1, duration: spring.duration, ease: spring.ease }, 0.1)
        .to(this.checkPath, { strokeDashoffset: 0, duration: 0.28, ease: 'power4.out' }, 0.08)
        .to(
          this.button,
          {
            boxShadow: '0 0 0 3px color-mix(in srgb, var(--fx-success) 24%, transparent)',
            duration: 0.2,
            ease: 'power2.out',
          },
          0,
        )
        .to(
          this.button,
          { boxShadow: '0 0 0 0 transparent', duration: 0.5, ease: 'power2.inOut' },
          0.2,
        );
    }

    playSuccess();

    this.resetTimer = window.setTimeout(() => this.reset(), this.timeoutMs);
  }

  private reset(): void {
    if (!this.copied) return;
    this.copied = false;
    this.clearTimer();

    const label = this.getAttribute('label') ?? '';
    this.button.removeAttribute('data-copied');
    this.button.setAttribute('aria-label', label || 'Copy to clipboard');
    this.icon.removeAttribute('data-copied');

    gsap.killTweensOf([this.iconCopy, this.iconCheck, this.checkPath]);

    if (prefersReducedMotion()) {
      gsap.set(this.iconCopy, { opacity: 1, scale: 1 });
      gsap.set(this.iconCheck, { opacity: 0, scale: 0.6 });
      gsap.set(this.checkPath, { strokeDashoffset: CHECK_PATH_LENGTH });
      return;
    }

    gsap
      .timeline()
      .to(this.iconCheck, { opacity: 0, scale: 0.7, duration: 0.12, ease: 'power2.in' }, 0)
      .to(this.iconCopy, { opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(2)' }, 0.06)
      .set(this.checkPath, { strokeDashoffset: CHECK_PATH_LENGTH }, 0.12);
  }

  private clearTimer(): void {
    if (this.resetTimer !== null) {
      window.clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }

  private onClick = (): void => {
    if (this.flag('disabled')) return;

    const value = this.getAttribute('value') ?? '';
    playTick();

    if (!this.copied) {
      gsap.fromTo(
        this.button,
        { scale: 0.96 },
        {
          scale: 1,
          duration: duration('normal'),
          ease: 'elastic.out(1, 0.55)',
          overwrite: 'auto',
        },
      );
    }

    void this.copyToClipboard(value).then((ok) => {
      if (ok) {
        this.playConfirm();
      } else {
        this.dispatchEvent(
          new CustomEvent('fx-copy', {
            detail: { value, copied: false },
            bubbles: true,
            composed: true,
          }),
        );
      }
    });
  };
}

if (!customElements.get('fx-copy-button')) {
  customElements.define('fx-copy-button', FxCopyButton);
}
