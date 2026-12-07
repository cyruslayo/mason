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
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--fx-danger) 30%, transparent);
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
