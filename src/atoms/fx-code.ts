import { gsap } from 'gsap';

import { playSuccess } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { FxElement } from './base';

type CodeVariant = 'default' | 'accent' | 'subtle';

const VARIANTS: readonly CodeVariant[] = ['default', 'accent', 'subtle'];

const styles = `
  :host {
    display: inline;
    vertical-align: baseline;
  }

  :host([hidden]) { display: none; }

  .code {
    position: relative;
    display: inline-flex;
    align-items: center;
    padding: 0.08em 0.4em;
    border: 1px solid var(--fx-border);
    border-radius: var(--fx-radius-sm, 6px);
    background-color: var(--fx-surface-elevated);
    color: var(--fx-ink);
    font-family: var(--fx-font-mono);
    font-size: 0.85em;
    line-height: 1.45;
    white-space: nowrap;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      color 160ms ease,
      box-shadow 160ms ease;
  }

  :host([variant="accent"]) .code {
    background-color: color-mix(
      in srgb,
      var(--fx-accent) 12%,
      var(--fx-surface-elevated)
    );
    border-color: color-mix(in srgb, var(--fx-accent) 38%, var(--fx-border));
    color: var(--fx-accent-text, var(--fx-accent));
  }

  :host([variant="subtle"]) .code {
    background-color: transparent;
    color: var(--fx-ink-muted);
  }

  :host([copyable]) .code {
    cursor: copy;
  }

  :host([copyable]) .code:hover {
    border-color: var(--fx-border-strong);
    background-color: var(--fx-surface-hover);
  }

  :host([copyable]:focus-visible) {
    outline: none;
  }

  :host([copyable]:focus-visible) .code {
    box-shadow: var(--fx-ring);
  }

  .ring {
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    box-shadow: 0 0 0 3px var(--fx-accent-glow);
    opacity: 0;
    pointer-events: none;
  }
`;

const content = `
  <span class="code" part="code">
    <slot></slot>
    <span class="ring" part="ring" aria-hidden="true"></span>
  </span>
`;

export class FxCode extends FxElement {
  static get observedAttributes(): string[] {
    return ['variant', 'copyable'];
  }

  private codeEl!: HTMLSpanElement;
  private ring!: HTMLSpanElement;
  private slotEl!: HTMLSlotElement;
  private resetTimer: number | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.codeEl = this.query<HTMLSpanElement>('.code');
    this.ring = this.query<HTMLSpanElement>('.ring');
    this.slotEl = this.query<HTMLSlotElement>('slot');

    this.slotEl.addEventListener('slotchange', this.syncCopyLabel);
    this.addEventListener('click', this.onClick);
    this.addEventListener('keydown', this.onKeyDown);
  }

  disconnectedCallback(): void {
    if (this.resetTimer !== null) {
      window.clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }

  private safeVariant(): CodeVariant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as CodeVariant) ? (raw as CodeVariant) : 'default';
  }

  protected sync(): void {
    if (!this.codeEl) return;

    const variant = this.safeVariant();
    if (this.getAttribute('variant') !== variant) {
      this.setAttribute('variant', variant);
    }

    if (this.flag('copyable')) {
      this.setAttribute('role', 'button');
      this.setAttribute('tabindex', '0');
    } else {
      this.removeAttribute('role');
      this.removeAttribute('tabindex');
      this.removeAttribute('aria-label');
    }

    this.syncCopyLabel();
  }

  private syncCopyLabel = (): void => {
    if (!this.flag('copyable')) return;
    const text = this.text();
    this.setAttribute('aria-label', text ? `Copy code: ${text}` : 'Copy code');
  };

  private text(): string {
    return (this.textContent ?? '').trim();
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!this.flag('copyable')) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (event.repeat) return;
    void this.copy();
  };

  private onClick = (): void => {
    if (!this.flag('copyable')) return;
    void this.copy();
  };

  private async writeClipboard(text: string): Promise<boolean> {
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

  private async copy(): Promise<void> {
    const text = this.text();
    if (!text) return;

    const ok = await this.writeClipboard(text);

    this.dispatchEvent(
      new CustomEvent('fx-copy', {
        detail: { value: text, copied: ok },
        bubbles: true,
        composed: true,
      }),
    );

    if (!ok) return;

    playSuccess();
    this.flash();
  }

  private flash(): void {
    if (this.resetTimer !== null) {
      window.clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }

    gsap.killTweensOf(this.ring);

    if (prefersReducedMotion()) {
      gsap.set(this.ring, { opacity: 0.8 });
      this.resetTimer = window.setTimeout(() => {
        gsap.set(this.ring, { opacity: 0 });
        this.resetTimer = null;
      }, 360);
      return;
    }

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(this.ring, { opacity: 0 });
        },
      })
      .fromTo(
        this.ring,
        { opacity: 0 },
        { opacity: 1, duration: 0.12, ease: 'power2.out' },
      )
      .to(this.ring, { opacity: 0, duration: 0.42, ease: 'power2.in' });
  }
}

if (!customElements.get('fx-code')) {
  customElements.define('fx-code', FxCode);
}
