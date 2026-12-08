import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playError, playSuccess, playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  STEPPER_MOTION,
  stepperCheckVars,
  stepperConnectorVars,
} from '../tokens/motion';
import '../atoms/fx-icon';

type Orientation = 'horizontal' | 'vertical';
type StepStatus = 'complete' | 'current' | 'upcoming' | 'error';

interface StepItem {
  id: string;
  label: string;
  description?: string;
  status?: StepStatus;
  icon?: string;
}

const ORIENTATIONS: readonly Orientation[] = ['horizontal', 'vertical'];
const STATUSES: readonly StepStatus[] = ['complete', 'current', 'upcoming', 'error'];

const parseSteps = (raw: string | null): StepItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index): StepItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<StepItem> & { label?: unknown };
      const label =
        typeof candidate.label === 'string'
          ? candidate.label
          : typeof (entry as { title?: unknown }).title === 'string'
            ? ((entry as { title: string }).title)
            : '';
      const id = typeof candidate.id === 'string' && candidate.id ? candidate.id : `step-${index}`;
      return [
        {
          id,
          label,
          description: typeof candidate.description === 'string' ? candidate.description : undefined,
          status: STATUSES.includes(candidate.status as StepStatus)
            ? (candidate.status as StepStatus)
            : undefined,
          icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_marker: 30px;
    --_icon: 14px;
    --_gap: 10px;
    --_connector: 2px;
    --_tone: var(--fx-accent);
    --_rest: var(--fx-border-strong);

    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .steps {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 0;
    margin: 0;
    padding: 0;
    list-style: none;
    width: 100%;
  }

  :host([orientation="vertical"]) .steps {
    flex-direction: column;
  }

  .step {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--_gap);
  }

  :host([orientation="vertical"]) .step {
    flex: 0 0 auto;
    flex-direction: row;
    align-items: stretch;
    gap: var(--_gap);
  }

  .rail {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
  }

  :host([orientation="vertical"]) .rail {
    flex-direction: column;
    align-items: center;
    width: auto;
    flex: none;
  }

  .step:last-child .connector { visibility: hidden; }

  .connector {
    position: relative;
    flex: 1 1 auto;
    height: var(--_connector);
    margin: 0 8px;
    border-radius: var(--fx-radius-pill, 999px);
    background: color-mix(in srgb, var(--_rest) 55%, transparent);
    overflow: hidden;
  }

  :host([orientation="vertical"]) .connector {
    flex: 1 1 auto;
    width: var(--_connector);
    height: auto;
    min-height: 18px;
    margin: 8px 0;
  }

  .fill {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--_tone);
    transform-origin: left center;
    transform: scaleX(0);
  }

  :host([orientation="vertical"]) .fill {
    transform-origin: center top;
    transform: scaleY(0);
  }

  .marker-button {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--_marker);
    height: var(--_marker);
    border-radius: var(--fx-radius-pill, 999px);
    padding: 0;
    border: 1px solid var(--_rest);
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink-muted);
    font: inherit;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    line-height: 1;
    cursor: default;
    will-change: transform;
    transition:
      border-color 160ms ease,
      background-color 160ms ease,
      color 160ms ease,
      box-shadow 160ms ease;
  }

  :host([clickable]) .marker-button { cursor: pointer; }

  .marker-button:focus-visible {
    box-shadow: var(--fx-ring);
    outline: none;
  }

  .step[data-status="current"] .marker-button {
    border-color: var(--_tone);
    color: var(--_tone);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--_tone) 16%, transparent);
    background: color-mix(in srgb, var(--_tone) 8%, var(--fx-surface-elevated, #121316));
  }

  .step[data-status="current"] .marker-button:focus-visible {
    box-shadow: var(--fx-ring);
  }

  .step[data-status="complete"] .marker-button {
    border-color: var(--_tone);
    background: var(--_tone);
    color: var(--fx-on-accent, #fff);
  }

  .step[data-status="error"] .marker-button {
    border-color: var(--fx-danger);
    background: color-mix(in srgb, var(--fx-danger) 14%, var(--fx-surface-elevated, #121316));
    color: var(--fx-danger);
  }

  .marker-button[disabled] { cursor: default; opacity: 0.7; }

  .marker-num:empty { display: none; }

  .marker-icon,
  .marker-check,
  .marker-error {
    display: inline-flex;
    width: var(--_icon);
    height: var(--_icon);
  }

  .marker-check { transform-origin: center; will-change: transform; }

  [hidden] { display: none !important; }

  .body {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
    padding-bottom: 4px;
  }

  :host([orientation="vertical"]) .body {
    padding-top: 2px;
    padding-bottom: 22px;
  }

  .step:last-child .body { padding-bottom: 0; }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.35;
    color: var(--fx-ink);
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .step[data-status="upcoming"] .label { color: var(--fx-ink-muted); }

  .desc {
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.4;
    color: var(--fx-ink-muted);
  }

  .desc:empty { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .marker-button { transition: none; }
  }
`;

const content = `
  <ol class="steps" part="steps" role="list"></ol>
`;

export class FxStepper extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['steps', 'active', 'orientation', 'clickable', 'linear'];
  }

  private list!: HTMLOListElement;
  private renderedSteps: StepItem[] = [];
  private lastRenderKey = '';
  private entries: Array<{
    li: HTMLLIElement;
    marker: HTMLButtonElement | HTMLSpanElement;
    fill: HTMLSpanElement;
    num: HTMLSpanElement;
    icon: HTMLElement;
    check: HTMLElement;
    error: HTMLElement;
    button: HTMLButtonElement | null;
  }> = [];
  private prevStatuses: StepStatus[] = [];
  private prevActive = -1;
  private prepared = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.list = this.query<HTMLOListElement>('.steps');
    this.list.addEventListener('click', this.onClick);
    this.list.addEventListener('keydown', this.onKeyDown);
  }

  private safeOrientation(): Orientation {
    const raw = this.getAttribute('orientation');
    return ORIENTATIONS.includes(raw as Orientation) ? (raw as Orientation) : 'horizontal';
  }

  /** Resolve `active` (0-based index or step id) to an index. */
  private resolveActiveIndex(): number {
    const steps = this.renderedSteps;
    if (steps.length === 0) return -1;
    const raw = (this.getAttribute('active') ?? '').trim();
    if (raw === '') return 0;
    const asNumber = Number(raw);
    if (Number.isInteger(asNumber) && asNumber >= 0 && asNumber < steps.length) return asNumber;
    const byId = steps.findIndex((step) => step.id === raw);
    return byId >= 0 ? byId : 0;
  }

  /** Effective status per step (explicit status wins, otherwise derived). */
  private statuses(activeIndex: number): StepStatus[] {
    return this.renderedSteps.map((step, index) => {
      if (step.status) return step.status;
      if (index < activeIndex) return 'complete';
      if (index === activeIndex) return 'current';
      return 'upcoming';
    });
  }

  protected sync(): void {
    if (!this.list) return;

    const orientation = this.safeOrientation();
    if (this.getAttribute('orientation') !== orientation) setAttr(this, 'orientation', orientation);

    const steps = parseSteps(this.getAttribute('steps'));
    this.renderedSteps = steps;

    const isClickable = this.flag('clickable');
    const renderKey = `${isClickable ? 'c' : 's'}|${this.getAttribute('steps') ?? ''}`;
    if (renderKey !== this.lastRenderKey) {
      this.lastRenderKey = renderKey;
      this.build(steps, isClickable);
      this.prevStatuses = [];
      this.prevActive = -1;
    }

    this.paint();
  }

  private build(steps: StepItem[], clickable: boolean): void {
    this.list.replaceChildren();
    this.entries = [];

    const fragment = document.createDocumentFragment();

    steps.forEach((step, index) => {
      const li = document.createElement('li');
      li.className = 'step';
      li.setAttribute('role', 'listitem');
      li.setAttribute('part', 'step');
      li.dataset.index = String(index);

      const rail = document.createElement('div');
      rail.className = 'rail';
      rail.setAttribute('part', 'rail');

      let button: HTMLButtonElement | null = null;
      let marker: HTMLButtonElement | HTMLSpanElement;
      if (clickable) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'marker-button';
        button.setAttribute('data-index', String(index));
        marker = button;
      } else {
        marker = document.createElement('span');
        marker.className = 'marker-button';
      }
      marker.setAttribute('part', 'marker');

      const num = document.createElement('span');
      num.className = 'marker-num';
      num.textContent = `${index + 1}`;

      const icon = document.createElement('fx-icon');
      icon.className = 'marker-icon';
      icon.setAttribute('size', 'sm');
      icon.setAttribute('hidden', '');

      const check = document.createElement('fx-icon');
      check.className = 'marker-check';
      check.setAttribute('size', 'sm');
      check.setAttribute('name', 'check');
      check.setAttribute('hidden', '');

      const error = document.createElement('fx-icon');
      error.className = 'marker-error';
      error.setAttribute('size', 'sm');
      error.setAttribute('name', 'alert');
      error.setAttribute('hidden', '');

      marker.append(num, icon, check, error);

      const connector = document.createElement('span');
      connector.className = 'connector';
      connector.setAttribute('part', 'connector');
      connector.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span');
      fill.className = 'fill';
      connector.append(fill);

      rail.append(marker, connector);

      const body = document.createElement('div');
      body.className = 'body';
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = step.label;
      const desc = document.createElement('span');
      desc.className = 'desc';
      desc.textContent = step.description ?? '';
      body.append(label, desc);

      li.append(rail, body);
      fragment.append(li);

      this.entries.push({ li, marker, fill, num, icon, check, error, button });
    });

    this.list.append(fragment);
  }

  private paint(): void {
    const activeIndex = this.resolveActiveIndex();
    const statuses = this.statuses(activeIndex);
    const activeChanged = this.prepared && activeIndex !== this.prevActive;
    const axis = this.safeOrientation() === 'vertical' ? 'scaleY' : 'scaleX';

    let anyNewComplete = false;
    let anyNewError = false;

    this.entries.forEach((entry, index) => {
      const status = statuses[index];
      const step = this.renderedSteps[index];
      const prev = this.prevStatuses[index];

      entry.li.setAttribute('data-status', status);

      if (index === activeIndex) entry.li.setAttribute('aria-current', 'step');
      else entry.li.removeAttribute('aria-current');

      // Marker glyphs: check for complete, alert for error, custom icon, else number.
      const showCheck = status === 'complete';
      const showError = status === 'error';
      const showIcon = !showCheck && !showError && Boolean(step?.icon);
      entry.check.hidden = !showCheck;
      entry.error.hidden = !showError;
      entry.icon.hidden = !showIcon;
      entry.num.hidden = showCheck || showError || showIcon;
      if (showIcon && step?.icon) setAttr(entry.icon, 'name', step.icon);

      if (entry.button) {
        entry.button.tabIndex = index === activeIndex ? 0 : -1;
        entry.button.setAttribute('aria-current', index === activeIndex ? 'step' : 'false');
        entry.button.setAttribute('aria-label', `${index + 1}. ${step?.label ?? ''}`);
        const allowed = this.canJump(index, activeIndex, statuses);
        entry.button.disabled = !allowed && index !== activeIndex;
      }

      // Connector after a completed step fills. Only the connector adjacent to
      // an active-step move is animated; the rest settle to their target.
      const filled = status === 'complete';
      const animate = activeChanged && index === activeIndex;
      this.setConnector(entry.fill, filled, animate, axis);

      if (this.prepared) {
        if (showCheck && prev !== 'complete') {
          this.popCheck(entry.check);
          anyNewComplete = true;
        }
        if (showError && prev !== 'error') {
          this.shakeMarker(entry.marker);
          anyNewError = true;
        }
      }
    });

    this.prevStatuses = statuses;
    this.prevActive = activeIndex;

    if (this.prepared && activeChanged) {
      this.popMarker(this.entries[activeIndex]?.marker);
    }

    if (this.prepared && (activeChanged || anyNewComplete || anyNewError)) {
      if (statuses[activeIndex] === 'error' || anyNewError) playError();
      else if (anyNewComplete || statuses[activeIndex] === 'complete') playSuccess();
      else playTick();
    }

    this.prepared = true;
  }

  private setConnector(fill: HTMLSpanElement, filled: boolean, animate: boolean, axis: 'scaleX' | 'scaleY'): void {
    const target = filled ? 1 : 0;

    if (prefersReducedMotion() || !animate) {
      gsap.set(fill, { [axis]: target });
      return;
    }

    const vars = stepperConnectorVars();
    gsap.to(fill, { [axis]: target, duration: vars.duration, ease: vars.ease, overwrite: 'auto' });
  }

  private popCheck(node: HTMLElement): void {
    if (!node) return;
    if (prefersReducedMotion()) {
      gsap.set(node, { scale: 1, opacity: 1 });
      return;
    }
    const vars = stepperCheckVars();
    gsap.fromTo(
      node,
      { scale: STEPPER_MOTION.checkScaleFrom, opacity: 0 },
      { scale: 1, opacity: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );
  }

  private popMarker(node: HTMLElement | undefined): void {
    if (!node || prefersReducedMotion()) return;
    const vars = stepperConnectorVars();
    gsap.fromTo(
      node,
      { scale: STEPPER_MOTION.markerHoverScale - 0.03 },
      { scale: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );
  }

  private shakeMarker(node: HTMLElement | undefined): void {
    if (!node) return;
    if (prefersReducedMotion()) return;
    gsap.killTweensOf(node);
    gsap.fromTo(
      node,
      { x: STEPPER_MOTION.errorShakeDistance },
      {
        x: 0,
        duration: 0.45,
        ease: 'elastic.out(1, 0.28)',
        overwrite: 'auto',
        onComplete: () => gsap.set(node, { x: 0 }),
      },
    );
  }

  private canJump(index: number, activeIndex: number, statuses: StepStatus[]): boolean {
    if (!this.flag('clickable')) return false;
    if (index === activeIndex) return true;
    // Linear is the default; `linear="false"` opts out.
    const linear = this.getAttribute('linear') !== 'false';
    if (!linear) return true;
    // Linear: only completed / current / error steps are reachable.
    return statuses[index] !== 'upcoming';
  }

  private commit(index: number): void {
    const step = this.renderedSteps[index];
    if (!step) return;
    if (index === this.resolveActiveIndex()) return;

    setAttr(this, 'active', String(index));

    this.dispatchEvent(
      new CustomEvent('fx-step-change', {
        detail: { index, id: step.id, step },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onClick = (event: MouseEvent): void => {
    if (!this.flag('clickable')) return;
    const button = event
      .composedPath()
      .find(
        (node): node is HTMLButtonElement =>
          node instanceof HTMLButtonElement && node.classList.contains('marker-button'),
      );
    if (!button || button.disabled) return;
    const index = Number(button.dataset.index);
    if (Number.isInteger(index)) this.commit(index);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!this.flag('clickable')) return;

    const activeIndex = this.resolveActiveIndex();
    if (activeIndex < 0) return;
    const statuses = this.statuses(activeIndex);
    const forward = this.safeOrientation() === 'vertical' ? ['ArrowDown'] : ['ArrowRight'];
    const backward = this.safeOrientation() === 'vertical' ? ['ArrowUp'] : ['ArrowLeft'];
    const isForward = forward.includes(event.key);
    const isBackward = backward.includes(event.key);

    let target = -1;
    if (isForward) {
      for (let i = activeIndex + 1; i < this.renderedSteps.length; i += 1) {
        if (this.canJump(i, activeIndex, statuses)) {
          target = i;
          break;
        }
      }
    } else if (isBackward) {
      for (let i = activeIndex - 1; i >= 0; i -= 1) {
        if (this.canJump(i, activeIndex, statuses)) {
          target = i;
          break;
        }
      }
    } else if (event.key === 'Home') {
      target = 0;
    } else if (event.key === 'End') {
      for (let i = this.renderedSteps.length - 1; i >= 0; i -= 1) {
        if (this.canJump(i, activeIndex, statuses)) {
          target = i;
          break;
        }
      }
    } else {
      return;
    }

    if (target < 0 || !this.canJump(target, activeIndex, statuses)) return;

    event.preventDefault();
    this.commit(target);
    const button = this.entries[target]?.button;
    button?.focus({ preventScroll: true });
  };

  disconnectedCallback(): void {
    for (const entry of this.entries) gsap.killTweensOf([entry.fill, entry.check, entry.marker]);
  }
}

if (!customElements.get('fx-stepper')) {
  customElements.define('fx-stepper', FxStepper);
}
