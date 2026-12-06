/**
 * Tier 0 compositor primitive — a safe wrapper over the native View
 * Transitions API.
 *
 * Agent streams update the DOM many times per second. A raw
 * `document.startViewTransition()` call in that environment throws
 * "skipped transition" rejections on `ready` / `finished` when a new update
 * arrives mid-flight, which surfaces as an unhandled promise rejection. This
 * helper wraps the whole lifecycle so rapid programmatic mutations stay silent,
 * and degrades to a plain synchronous mutation when the API or the user's
 * reduced-motion preference says "no animation".
 */

import { prefersReducedMotion } from './motion';

export interface FxTransitionOptions {
  /** View-transition types, for `::view-transition-group(*.type)` styling. */
  types?: string[];
  /** Bypass the transition entirely (still runs `mutate`). */
  skip?: boolean;
  /** Document to transition. Defaults to the global `document`. */
  root?: Document;
}

interface ViewTransitionLike {
  readonly ready: Promise<void>;
  readonly finished: Promise<void>;
}

interface ViewTransitionOptions {
  update: () => void | Promise<void>;
  types?: string[];
}

interface ViewTransitionDocument {
  startViewTransition(
    callbackOrOptions: (() => void | Promise<void>) | ViewTransitionOptions,
  ): ViewTransitionLike;
}

const asViewTransitionDocument = (doc: Document): ViewTransitionDocument | null => {
  const candidate = doc as unknown as Partial<ViewTransitionDocument>;
  return typeof candidate.startViewTransition === 'function'
    ? (doc as unknown as ViewTransitionDocument)
    : null;
};

/** True when the current document supports the View Transitions API. */
export const supportsViewTransitions = (): boolean =>
  typeof document !== 'undefined' && asViewTransitionDocument(document) !== null;

/**
 * Run a DOM mutation inside a native view transition when possible.
 *
 * - `skip`, reduced motion, or a missing API → `await mutate()` directly.
 * - Otherwise the transition runs `mutate` in its update callback, and the
 *   returned promise settles when the transition finishes (or is skipped).
 *   Skipped / aborted transitions never escape as unhandled rejections.
 */
export const fxTransition = async (
  mutate: () => void | Promise<void>,
  options: FxTransitionOptions = {},
): Promise<void> => {
  const root = options.root ?? (typeof document !== 'undefined' ? document : undefined);
  const doc = root ? asViewTransitionDocument(root) : null;

  if (options.skip || prefersReducedMotion() || !doc) {
    await mutate();
    return;
  }

  const types = options.types;

  const launch = (): ViewTransitionLike => {
    if (types && types.length > 0) {
      try {
        return doc.startViewTransition({ update: mutate, types });
      } catch {
        // Older engines only accept the callback form.
        return doc.startViewTransition(mutate);
      }
    }
    return doc.startViewTransition(mutate);
  };

  let transition: ViewTransitionLike;
  try {
    transition = launch();
  } catch {
    // A startViewTransition() that throws synchronously (e.g. document not
    // fully active) still owes the caller a completed mutation.
    await mutate();
    return;
  }

  // Both branches reject when a newer transition supersedes this one; swallow
  // them so a fast stream never produces an unhandled rejection.
  transition.ready.catch(() => {});
  try {
    await transition.finished;
  } catch {
    /* skipped / aborted — the DOM mutation itself still ran */
  }
};

/**
 * Set (or clear) an element's `view-transition-name`. Passing `null` clears the
 * name so the element drops out of the next transition's snapshot set, and no
 * stale duplicate name is left behind.
 */
export const setViewTransitionName = (
  el: HTMLElement,
  name: string | null,
): void => {
  if (name) el.style.viewTransitionName = name;
  else el.style.removeProperty('view-transition-name');
};

/**
 * CSS for the root cross-fade and a reusable `.fx-vt-morph` helper. Calibrated
 * to the Precision Darkroom settle (`260ms`,
 * `cubic-bezier(0.22, 1, 0.36, 1)`) and flattened under reduced motion.
 */
export const viewTransitionStyles = `
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 260ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
  animation-fill-mode: both;
}

::view-transition-old(root) {
  animation-name: fx-vt-fade-out;
}

::view-transition-new(root) {
  animation-name: fx-vt-fade-in;
}

.fx-vt-morph {
  view-transition-name: fx-vt-morph;
  animation-duration: 260ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

::view-transition-group(fx-vt-morph) {
  animation-duration: 260ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes fx-vt-fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

@keyframes fx-vt-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(root),
  ::view-transition-new(root),
  ::view-transition-group(fx-vt-morph),
  .fx-vt-morph {
    animation-duration: 0.001ms;
    animation-timing-function: linear;
  }
}
`;
