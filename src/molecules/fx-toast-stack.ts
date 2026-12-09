import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playError, playSuccess, playTick } from '../tokens/audio';
import { MOTION, duration, prefersReducedMotion, springVars } from '../tokens/motion';

export type ToastPosition =
  | 'bottom-right'
  | 'top-right'
  | 'bottom-center'
  | 'top-center';
export type ToastVariant = 'info' | 'success' | 'warning' | 'danger';

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  /** Milliseconds. `0` or omitted on a danger toast means "manual dismiss". */
  duration?: number;
}

/** Returned by `toast.show()` so callers can close or query a toast. */
export interface ToastHandle {
  readonly id: string;
  readonly variant: ToastVariant;
  dismiss: () => void;
  readonly element: HTMLElement;
}

const DEFAULT_DURATION = 4500;
const EXIT_DURATION = 0.22;

const positions: readonly ToastPosition[] = [
  'bottom-right',
  'top-right',
  'bottom-center',
  'top-center',
];

const ICONS: Record<ToastVariant, string> = {
  info: `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.25"/><path d="M8 7.25v4"/><circle cx="8" cy="4.9" r="0.85" fill="currentColor" stroke="none"/></svg>`,
  success: `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.4 8.5 6.5 11.6 12.7 4.9"/></svg>`,
  warning: `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.4 14.2 13.2H1.8Z"/><path d="M8 6.4v3.1"/><circle cx="8" cy="11.4" r="0.7" fill="currentColor" stroke="none"/></svg>`,
  danger: `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6.25"/><path d="M5.9 5.9 10.1 10.1M10.1 5.9 5.9 10.1"/></svg>`,
};

const stackStyles = `
  :host {
    /* Public offsets applied to every anchored position. */
    --fx-toast-offset-top: calc(16px + env(safe-area-inset-top, 0px));
    --fx-toast-offset-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
    --fx-toast-offset-inline: 16px;

    position: fixed;
    z-index: 2147483000;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: min(360px, calc(100vw - 2 * var(--fx-toast-offset-inline)));
    max-width: calc(100vw - 2 * var(--fx-toast-offset-inline));
    pointer-events: none;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    color: var(--fx-ink, #f7f8f8);
  }

  :host([position="bottom-right"]),
  :host(:not([position])) {
    right: var(--fx-toast-offset-inline);
    bottom: var(--fx-toast-offset-bottom);
    align-items: stretch;
  }

  :host([position="top-right"]) {
    right: var(--fx-toast-offset-inline);
    top: var(--fx-toast-offset-top);
    align-items: stretch;
  }

  :host([position="bottom-center"]) {
    left: 50%;
    bottom: var(--fx-toast-offset-bottom);
    transform: translateX(-50%);
    align-items: stretch;
  }

  :host([position="top-center"]) {
    left: 50%;
    top: var(--fx-toast-offset-top);
    transform: translateX(-50%);
    align-items: stretch;
  }

  :host([position="top-right"]) .toast,
  :host([position="top-center"]) .toast {
    --_enter-offset: -16px;
  }

  .toast {
    --_enter-offset: 16px;
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 12px 12px 13px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.32));
    overflow: hidden;
    pointer-events: auto;
    will-change: transform, opacity;
    contain: layout style;
  }

  .toast::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--fx-sheen);
    opacity: 0.5;
    pointer-events: none;
  }

  .accent {
    position: absolute;
    left: 0;
    top: 10px;
    bottom: 10px;
    width: 2px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent, #5e6ad2);
  }

  .toast[data-variant="warning"] {
    background: color-mix(in srgb, var(--fx-warning, var(--fx-warning-text, #f59e0b)) 6%, var(--fx-surface-elevated, #121316));
  }

  .toast[data-variant="success"] .accent {
    background: var(--fx-success, #30a46c);
  }

  .toast[data-variant="warning"] .accent {
    background: var(--fx-warning-text, #fbbf24);
  }

  .toast[data-variant="danger"] .accent {
    background: var(--fx-danger, #e5484d);
  }

  .icon {
    position: relative;
    display: grid;
    place-items: center;
    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 1px;
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .toast[data-variant="success"] .icon {
    color: var(--fx-success, #30a46c);
  }

  .toast[data-variant="warning"] .icon {
    color: var(--fx-warning-text, #fbbf24);
  }

  .toast[data-variant="danger"] .icon {
    color: var(--fx-danger, #e5484d);
  }

  .icon svg {
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .body {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
    min-width: 0;
  }

  .title {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.3;
  }

  .description {
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.4;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .description:empty {
    display: none;
  }

  .close {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    margin: -2px -2px 0 0;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted, #8a8f98);
    background: transparent;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .close:hover {
    background: var(--fx-highlight, rgba(255, 255, 255, 0.06));
    color: var(--fx-ink, #f7f8f8);
  }

  .close:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .close svg {
    width: 10px;
    height: 10px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
  }

  /* Countdown hairline: the remaining-duration indicator. */
  .progress {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1px;
    background: var(--fx-border, rgba(255, 255, 255, 0.08));
    pointer-events: none;
    overflow: hidden;
  }

  .progress-bar {
    position: absolute;
    inset: 0;
    transform-origin: left center;
    background: var(--fx-accent, #5e6ad2);
    opacity: 0.55;
  }

  .toast[data-variant="success"] .progress-bar {
    background: var(--fx-success, #30a46c);
  }

  .toast[data-variant="warning"] .progress-bar {
    background: var(--fx-warning-text, #fbbf24);
  }

  .toast[data-variant="danger"] .progress-bar {
    background: var(--fx-danger, #e5484d);
  }

  :host([position="top-right"]) .progress,
  :host([position="top-center"]) .progress {
    top: 0;
    bottom: auto;
  }

  @media (prefers-reduced-motion: reduce) {
    .close {
      transition-duration: 0.001ms;
    }
  }
`;

export class FxToastStack extends FxElement {
  static get observedAttributes(): string[] {
    return ['position'];
  }

  private live!: HTMLDivElement;
  private alert!: HTMLDivElement;
  private counter = 0;

  protected styles(): string {
    return stackStyles;
  }

  protected content(): string {
    // Two persistent live regions: polite for info/success, assertive for
    // danger. Re-assigning role per toast would re-announce the whole region.
    return `
      <div class="region" role="status" aria-live="polite" aria-atomic="false" part="region"></div>
      <div class="region" role="alert" aria-live="assertive" aria-atomic="false" part="alert-region"></div>
    `;
  }

  protected init(): void {
    const regions = this.root.querySelectorAll<HTMLDivElement>('.region');
    this.live = regions[0];
    this.alert = regions[1];
  }

  protected sync(): void {
    const position = this.getAttribute('position');
    if (!position || !positions.includes(position as ToastPosition)) {
      this.setAttribute('position', 'bottom-right');
    }
  }

  /** Top-anchored stacks slide down on enter and up on exit. */
  private isTopPosition(): boolean {
    return (this.getAttribute('position') ?? '').startsWith('top');
  }

  /** Programmatic entry point used by the module-level `toast` helper too. */
  public show(options: ToastOptions): ToastHandle {
    const variant: ToastVariant = options.variant ?? 'info';
    const id = `fx-toast-${(this.counter += 1)}`;

    const isDanger = variant === 'danger';
    const host = isDanger ? this.alert : this.live;

    /**
     * Danger has no default countdown: it stays until dismissed. It only gets a
     * timer when the caller explicitly passes one, so an error can never vanish
     * unattended.
     */
    const requested =
      typeof options.duration === 'number' && Number.isFinite(options.duration)
        ? Math.max(0, options.duration)
        : null;

    const durationMs = requested ?? (isDanger ? 0 : DEFAULT_DURATION);

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.dataset.variant = variant;
    toast.setAttribute('data-toast-id', id);
    toast.setAttribute('part', 'toast');

    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.innerHTML = ICONS[variant];

    const body = document.createElement('div');
    body.className = 'body';
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = options.title;
    const description = document.createElement('div');
    description.className = 'description';
    description.textContent = options.description ?? '';
    body.append(title, description);

    const close = document.createElement('button');
    close.className = 'close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2 2 8 8M8 2 2 8"/></svg>';

    const progress = document.createElement('div');
    progress.className = 'progress';
    const progressBar = document.createElement('div');
    progressBar.className = 'progress-bar';
    progress.append(progressBar);

    toast.append(icon, body, close, progress);

    // A single accent rail reads as depth without adding a fill.
    toast.insertAdjacentHTML('afterbegin', '<span class="accent" aria-hidden="true"></span>');

    // Snapshot existing toasts BEFORE the DOM changes, then FLIP them after so
    // the stack slides rather than snapping to its new layout.
    const previous = this.snapshot();

    host.append(toast);

    const handle = this.wireToast(toast, progressBar, id, variant, durationMs);
    this.animateEnter(toast);
    this.reflow(previous);

    if (variant === 'danger') playError();
    else if (variant === 'success') playSuccess();
    else playTick();

    return handle;
  }

  public dismissAll(): void {
    for (const toast of Array.from(this.root.querySelectorAll<HTMLElement>('.toast'))) {
      this.dismissElement(toast);
    }
  }

  private wireToast(
    toast: HTMLElement,
    progressBar: HTMLElement,
    id: string,
    variant: ToastVariant,
    durationMs: number,
  ): ToastHandle {
    const close = toast.querySelector<HTMLButtonElement>('.close');
    close?.addEventListener('click', () => this.dismissElement(toast));

    let timer: number | null = null;
    let remaining = durationMs;
    let startedAt = 0;
    let progressTween: gsap.core.Tween | null = null;
    let dismissed = false;

    const total = durationMs;

    const startProgress = (): void => {
      if (total <= 0) {
        gsap.set(progressBar, { scaleX: 0 });
        return;
      }
      progressTween?.kill();
      startedAt = performance.now();
      progressTween = gsap.fromTo(
        progressBar,
        { scaleX: remaining / total },
        {
          scaleX: 0,
          duration: remaining / 1000,
          ease: 'none',
          overwrite: 'auto',
        },
      );
    };

    const stopProgress = (): void => {
      progressTween?.kill();
      progressTween = null;
      if (total > 0) {
        const elapsed = performance.now() - startedAt;
        remaining = Math.max(0, remaining - elapsed);
      }
    };

    const arm = (): void => {
      if (dismissed || total <= 0) return;
      if (timer === null) {
        timer = window.setTimeout(() => {
          timer = null;
          this.dismissElement(toast);
        }, Math.max(0, remaining));
      }
      startProgress();
    };

    const pause = (): void => {
      if (timer === null) return;
      window.clearTimeout(timer);
      timer = null;
      stopProgress();
    };

    // Hover or keyboard focus holds the countdown; leaving resumes what's left.
    toast.addEventListener('pointerenter', pause);
    toast.addEventListener('pointerleave', arm);
    toast.addEventListener('focusin', pause);
    toast.addEventListener('focusout', (event) => {
      const next = (event as FocusEvent).relatedTarget as Node | null;
      if (!next || !toast.contains(next)) arm();
    });

    if (total > 0) {
      progressBar.style.transformOrigin = 'left center';
    } else {
      // No countdown to show: danger (or opted-out) toasts stay until dismissed.
      gsap.set(progressBar, { scaleX: 0 });
    }

    if (total > 0) arm();

    return {
      id,
      variant,
      element: toast,
      dismiss: () => {
        dismissed = true;
        if (timer !== null) window.clearTimeout(timer);
        timer = null;
        progressTween?.kill();
        this.dismissElement(toast);
      },
    };
  }

  private animateEnter(toast: HTMLElement): void {
    if (prefersReducedMotion()) {
      gsap.set(toast, { opacity: 1, y: 0, scale: 1 });
      return;
    }

    const spring = springVars('toast');
    const upward = this.isTopPosition();
    const offset = MOTION.toastTravel * (upward ? -1 : 1);

    // Toast.exode: opacity 0 → 1 by 0.16s, y 66 → 48 over 0.46s, scale
    // 0.92 → 1 on the same spring. The 18px delta is the travel here.
    gsap.fromTo(
      toast,
      { opacity: 0, y: offset, scale: MOTION.toastScaleFrom },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: spring.duration,
        ease: spring.ease,
        overwrite: 'auto',
      },
    );
  }

  /** Record every live toast's box before a layout-changing mutation. */
  private snapshot(): Map<HTMLElement, DOMRect> {
    const map = new Map<HTMLElement, DOMRect>();
    for (const toast of this.root.querySelectorAll<HTMLElement>('.toast:not([data-dismissing])')) {
      map.set(toast, toast.getBoundingClientRect());
    }
    return map;
  }

  /**
   * FLIP reflow: apply the inverse of each surviving toast's movement, then
   * release it on an ease. New toasts have no snapshot, so they keep whatever
   * enter animation they were given.
   */
  private reflow(previous: Map<HTMLElement, DOMRect>): void {
    if (prefersReducedMotion() || previous.size === 0) return;

    for (const [toast, before] of previous) {
      if (!toast.isConnected || toast.dataset.dismissing === 'true') continue;

      const after = toast.getBoundingClientRect();
      const deltaY = before.top - after.top;
      if (Math.abs(deltaY) < 1) continue;

      gsap.killTweensOf(toast);
      gsap.fromTo(
        toast,
        { y: deltaY },
        {
          y: 0,
          duration: duration('fast'),
          ease: 'power3.out',
          overwrite: 'auto',
        },
      );
    }
  }

  private dismissElement(toast: HTMLElement): void {
    if (toast.dataset.dismissing === 'true') return;
    toast.dataset.dismissing = 'true';

    const previous = this.snapshot();

    const finish = (): void => {
      toast.remove();
      this.reflow(previous);
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const upward = this.isTopPosition();
    const offset = MOTION.toastTravel * (upward ? -1 : 1);

    gsap.killTweensOf(toast);
    gsap.to(toast, {
      opacity: 0,
      y: offset * 0.6,
      scale: MOTION.toastScaleExit,
      duration: EXIT_DURATION,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: finish,
    });
  }
}

if (!customElements.get('fx-toast-stack')) {
  customElements.define('fx-toast-stack', FxToastStack);
}

/**
 * Imperative helper. Attaches a single lazily-created stack to `<body>` (or
 * `scope`) so callers never have to place the element themselves.
 */
class ToastHelper {
  private scope: HTMLElement | Document = document;
  private stack: FxToastStack | null = null;

  /** Mount the implicit stack on a different root, if the page needs to. */
  public attach(scope: HTMLElement | Document): void {
    this.scope = scope;
    this.stack = null;
  }

  private ensureStack(): FxToastStack {
    if (this.stack?.isConnected) return this.stack;

    const existing = this.scope.querySelector?.('fx-toast-stack[data-implicit]');
    if (existing instanceof FxToastStack) {
      this.stack = existing;
      return existing;
    }

    const stack = document.createElement('fx-toast-stack') as FxToastStack;
    stack.setAttribute('data-implicit', '');
    stack.setAttribute('position', 'bottom-right');

    const parent = this.scope instanceof Document ? document.body : this.scope;
    parent.append(stack);

    this.stack = stack;
    return stack;
  }

  public show(options: ToastOptions | string): ToastHandle {
    const normalized: ToastOptions =
      typeof options === 'string' ? { title: options } : options;
    return this.ensureStack().show(normalized);
  }

  public dismissAll(): void {
    this.stack?.dismissAll();
  }
}

export const toast = new ToastHelper();
