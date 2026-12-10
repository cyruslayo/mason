/**
 * Internal helpers shared by the Batch 2D form atoms. Not part of the public
 * component surface.
 */

import { gsap } from 'gsap';

import { MOTION, SPRINGS, duration, prefersReducedMotion } from '../tokens/motion';

let uidCounter = 0;

export const nextUid = (prefix: string): string => {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
};

/** Write an attribute only when it actually changes (loop-free mirroring). */
export const setAttr = (element: Element, name: string, value: string): void => {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
};

/** Visually-hidden utility for the cross-shadow description mirror. */
export const screenReaderStyles = `
  .sr-only {
    position: absolute !important;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;

export interface AriaForwardingOptions {
  /**
   * Internal hint/error element IDs that must stay on the inner control even
   * when a host-authored `aria-describedby` is bridged through the mirror.
   */
  internalDescribedBy?: () => Array<string | null | undefined>;
}

/**
 * Forwards host-level ARIA state (`aria-required`, `aria-invalid`,
 * `aria-description`) onto a shadow-internal control and bridges
 * `aria-describedby` IDREFs that point at light-DOM siblings (backend-rendered
 * error captions) into a visually-hidden mirror inside this shadow root.
 *
 * The mirror exists because a raw IDREF cannot cross a shadow boundary. Each
 * referenced element is observed for text mutations so captions can populate
 * and clear live. Everything is `textContent` based and every observer and
 * listener is torn down by `disconnect()`.
 */
export class AriaForwarding {
  private readonly host: HTMLElement;
  private readonly control: HTMLElement;
  private readonly options: AriaForwardingOptions;
  private readonly mirror: HTMLSpanElement;
  private observer: MutationObserver | null = null;
  private observedNodes: Element[] = [];
  private lastDescribedBy: string | null = null;
  private invalid = false;

  constructor(
    host: HTMLElement,
    control: HTMLElement,
    root: ShadowRoot,
    options: AriaForwardingOptions = {},
  ) {
    this.host = host;
    this.control = control;
    this.options = options;

    this.mirror = document.createElement('span');
    this.mirror.className = 'sr-only';
    this.mirror.id = nextUid('fx-ext-desc');
    root.append(this.mirror);

    this.control.addEventListener('focus', this.onControlFocus);
    this.host.addEventListener('focusin', this.onHostFocusIn);
  }

  /** True when the effective invalid state is not explicitly `false`. */
  public get isInvalid(): boolean {
    return this.invalid;
  }

  /** Recompute all forwarded ARIA state and refresh the description mirror. */
  public sync(): void {
    this.syncStates();
    this.syncDescription();
    this.syncDescribedBy();
  }

  /** Disconnect the mutation observer and remove focus listeners. */
  public disconnect(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.observedNodes = [];
    this.lastDescribedBy = null;
    this.control.removeEventListener('focus', this.onControlFocus);
    this.host.removeEventListener('focusin', this.onHostFocusIn);
  }

  private syncStates(): void {
    const explicitRequired = this.host.getAttribute('aria-required');
    if (explicitRequired !== null && explicitRequired.trim() !== '') {
      setAttr(this.control, 'aria-required', explicitRequired);
    } else if (this.host.hasAttribute('required')) {
      setAttr(this.control, 'aria-required', 'true');
    } else {
      this.control.removeAttribute('aria-required');
    }

    const explicitInvalid = this.host.getAttribute('aria-invalid');
    const hasError = (this.host.getAttribute('error') ?? '').length > 0;
    let effectiveInvalid: string | null = null;
    if (explicitInvalid !== null && explicitInvalid.trim() !== '') {
      effectiveInvalid = explicitInvalid;
    } else if (this.host.hasAttribute('invalid') || hasError) {
      effectiveInvalid = 'true';
    }

    if (effectiveInvalid !== null) {
      setAttr(this.control, 'aria-invalid', effectiveInvalid);
    } else {
      this.control.removeAttribute('aria-invalid');
    }
    this.invalid = effectiveInvalid !== null && effectiveInvalid !== 'false';
  }

  private syncDescription(): void {
    const description = this.host.getAttribute('aria-description');
    if (description !== null && description.trim() !== '') {
      setAttr(this.control, 'aria-description', description);
    } else {
      this.control.removeAttribute('aria-description');
    }
  }

  private syncDescribedBy(): void {
    const raw = this.host.getAttribute('aria-describedby');
    if (raw !== this.lastDescribedBy) {
      // A changed or cleared ID list always tears down the previous observer.
      this.observer?.disconnect();
      this.observer = null;
      this.observedNodes = [];
      this.lastDescribedBy = raw;
    }

    const ids = (raw ?? '')
      .split(/\s+/)
      .map((id) => id.trim())
      .filter((id) => id.length > 0);

    const resolved: Element[] = [];
    const texts: string[] = [];
    for (const id of ids) {
      const element = this.resolve(id);
      if (!element) continue;
      resolved.push(element);
      const text = (element.textContent ?? '').trim();
      if (text.length > 0) texts.push(text);
    }

    this.mirror.textContent = texts.join(' ');

    const sameNodes =
      resolved.length === this.observedNodes.length &&
      resolved.every((node, index) => node === this.observedNodes[index]);
    if (!sameNodes) {
      this.observer?.disconnect();
      this.observer = null;
      this.observedNodes = resolved;
      if (resolved.length > 0) {
        this.observer = new MutationObserver(() => this.syncDescribedBy());
        for (const node of resolved) {
          this.observer.observe(node, {
            characterData: true,
            childList: true,
            subtree: true,
          });
        }
      }
    }

    const internal = (this.options.internalDescribedBy?.() ?? []).filter(
      (id): id is string => typeof id === 'string' && id.length > 0,
    );
    if (texts.length > 0) internal.push(this.mirror.id);
    const merged = [...new Set(internal)];
    if (merged.length > 0) {
      setAttr(this.control, 'aria-describedby', merged.join(' '));
    } else {
      this.control.removeAttribute('aria-describedby');
    }
  }

  private resolve(id: string): Element | null {
    const rootNode = this.host.getRootNode() as Document | ShadowRoot;
    let element: Element | null = null;
    if (typeof rootNode.getElementById === 'function') {
      element = rootNode.getElementById(id);
    }
    if (!element && rootNode !== document) {
      element = document.getElementById(id);
    }
    return element;
  }

  private onControlFocus = (): void => {
    // Late-rendered captions may not have existed when the host connected.
    this.syncDescribedBy();
  };

  private onHostFocusIn = (): void => {
    this.syncDescribedBy();
  };
}

export const countDecimals = (value: number): number => {
  const text = String(value);
  if (text.includes('e-')) return Number(text.split('e-')[1] ?? 0);
  return (text.split('.')[1] ?? '').length;
};

/** Snap to a step and strip floating-point dust (0.1 + 0.2 → 0.3). */
export const quantize = (value: number, min: number, step: number): number => {
  if (!Number.isFinite(step) || step <= 0) return value;
  const steps = Math.round((value - min) / step);
  return Number((min + steps * step).toFixed(countDecimals(step)));
};

/** Human file size with tabular-friendly fixed units. */
export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = value >= 10 ? value.toFixed(0) : value.toFixed(1);
  return `${rounded} ${units[unit]}`;
};

/**
 * Damped harmonic error shake. Sprint 1's `spring-shake.exode` supplies the
 * settle duration and overshoot; this restarts cleanly on repeated invalid
 * actions instead of queueing.
 */
export const shakeElement = (element: Element): gsap.core.Tween => {
  gsap.killTweensOf(element);

  if (prefersReducedMotion()) {
    return gsap.fromTo(
      element,
      { x: 0 },
      {
        x: MOTION.shakeDistance * 0.35,
        duration: duration('instant'),
        yoyo: true,
        repeat: 1,
        ease: 'none',
        onComplete: () => gsap.set(element, { x: 0 }),
      },
    );
  }

  return gsap.fromTo(
    element,
    { x: MOTION.shakeDistance },
    {
      x: 0,
      duration: SPRINGS.shake.duration,
      ease: SPRINGS.shake.ease,
      onComplete: () => gsap.set(element, { x: 0 }),
    },
  );
};

/** Shared field chrome; each atom appends only its control-specific CSS. */
export const fieldStyles = `
  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
    will-change: transform;
  }

  .label-row {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    transition: color 160ms ease;
  }

  .label:empty {
    display: none;
  }

  .req {
    color: var(--fx-accent-text, var(--fx-accent));
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 1;
  }

  .req[hidden] {
    display: none;
  }

  .control {
    position: relative;
    display: flex;
    align-items: center;
    min-height: 38px;
    padding: 0 12px;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
    border: 1px solid var(--fx-border-strong);
    transition:
      border-color 160ms ease,
      box-shadow 160ms ease,
      background-color 160ms ease;
  }

  .control[data-focused] {
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .control[data-error] {
    border-color: var(--fx-danger);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--fx-danger) 22%, transparent);
  }

  .control[data-error][data-focused] {
    box-shadow: var(--fx-ring);
  }

  .control[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  input,
  textarea {
    flex: 1;
    min-width: 0;
    width: 100%;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    caret-color: var(--fx-accent);
  }

  input::placeholder,
  textarea::placeholder {
    color: var(--fx-ink-muted);
    opacity: 0.8;
  }

  .helper {
    min-height: 1.1em;
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.35;
    letter-spacing: 0.01em;
    color: var(--fx-ink-muted);
    transition: color 160ms ease;
  }

  .helper:empty {
    display: none;
  }

  .helper[data-error] {
    color: var(--fx-danger);
  }
`;
