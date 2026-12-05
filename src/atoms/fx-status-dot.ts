import { gsap } from 'gsap';

import { prefersReducedMotion } from '../tokens/motion';
import { FxElement } from './base';

const styles = `
  :host {
    --_size: 10px;
    --_color: var(--fx-ink-muted);

    display: inline-flex;
    vertical-align: middle;
  }

  :host([size="sm"]) { --_size: 8px; }
  :host([size="md"]) { --_size: 10px; }
  :host([size="lg"]) { --_size: 14px; }

  :host([hidden]) { display: none; }

  :host([status="online"]) { --_color: var(--fx-success); }
  :host([status="busy"]) { --_color: color-mix(in srgb, #ef7a3d 72%, var(--fx-ink)); }
  :host([status="warning"]) { --_color: color-mix(in srgb, #f5a623 80%, var(--fx-ink)); }
  :host([status="alert"]) { --_color: var(--fx-danger); }
  :host([status="offline"]) { --_color: var(--fx-ink-muted); }

  .wrap {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: var(--_size);
    height: var(--_size);
  }

  .halo {
    position: absolute;
    inset: 0;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--_color);
    opacity: 0;
    will-change: transform, opacity;
  }

  .dot {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--_color);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--_color) 30%, transparent);
  }
`;

const content = `
  <span class="wrap" part="wrap">
    <span class="halo" part="halo" aria-hidden="true"></span>
    <span class="dot" part="dot" aria-hidden="true"></span>
  </span>
`;

export class FxStatusDot extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['status', 'pulse', 'size', 'label'];
  }

  private halo!: HTMLSpanElement;
  private pulseTween: ReturnType<typeof gsap.to> | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.halo = this.query<HTMLSpanElement>('.halo');
  }

  protected sync(): void {
    if (!this.halo) return;

    const label = this.getAttribute('label') ?? '';

    if (label) {
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', label);
      this.removeAttribute('aria-hidden');
    } else {
      this.removeAttribute('role');
      this.removeAttribute('aria-label');
      this.setAttribute('aria-hidden', 'true');
    }

    if (this.flag('pulse') && !prefersReducedMotion()) this.startPulse();
    else this.stopPulse();
  }

  private startPulse(): void {
    if (this.pulseTween) return;
    gsap.set(this.halo, { scale: 1, opacity: 0.5 });
    this.pulseTween = gsap.to(this.halo, {
      scale: 2.6,
      opacity: 0,
      duration: 1.5,
      ease: 'power1.out',
      repeat: -1,
      repeatDelay: 0.15,
    });
  }

  private stopPulse(): void {
    if (!this.pulseTween) return;
    this.pulseTween.kill();
    this.pulseTween = null;
    gsap.set(this.halo, { scale: 1, opacity: 0 });
  }

  disconnectedCallback(): void {
    this.stopPulse();
  }
}

if (!customElements.get('fx-status-dot')) {
  customElements.define('fx-status-dot', FxStatusDot);
}
