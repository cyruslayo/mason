import { gsap } from 'gsap';

import { FxElement } from './base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { FAB_MOTION, fabPressVars, fabSpeedDialItemVars } from '../tokens/motion';
import './fx-icon';

export interface FabAction {
  id: string;
  label: string;
  icon: string;
  variant?: 'accent' | 'surface' | 'danger';
}

type FabVariant = 'accent' | 'surface' | 'danger';
type FabSize = 'md' | 'lg';
type FabPosition = 'static' | 'bottom-right' | 'bottom-left' | 'bottom-center';

const VARIANTS: readonly FabVariant[] = ['accent', 'surface', 'danger'];
const SIZES: readonly FabSize[] = ['md', 'lg'];
const POSITIONS: readonly FabPosition[] = [
  'static',
  'bottom-right',
  'bottom-left',
  'bottom-center',
];

const parseActions = (raw: string | null): FabAction[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): FabAction[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<FabAction>;
      if (
        typeof candidate.id !== 'string' ||
        typeof candidate.label !== 'string' ||
        typeof candidate.icon !== 'string'
      ) {
        return [];
      }
      const variant = VARIANTS.includes(candidate.variant as FabVariant)
        ? (candidate.variant as FabVariant)
        : undefined;
      return [
        {
          id: candidate.id,
          label: candidate.label,
          icon: candidate.icon,
          variant,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --fx-fab-nav-offset: 0px;

    display: inline-flex;
    position: relative;
    z-index: 60;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  :host([nav-offset]) {
    --fx-fab-nav-offset: 76px;
  }

  :host([position="bottom-right"]) {
    position: fixed;
    right: 20px;
    bottom: calc(20px + var(--fx-fab-nav-offset) + env(safe-area-inset-bottom, 0px));
  }

  :host([position="bottom-left"]) {
    position: fixed;
    left: 20px;
    bottom: calc(20px + var(--fx-fab-nav-offset) + env(safe-area-inset-bottom, 0px));
  }

  :host([position="bottom-center"]) {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: calc(20px + var(--fx-fab-nav-offset) + env(safe-area-inset-bottom, 0px));
  }

  .wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .trigger {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-width: 52px;
    min-height: 52px;
    height: 52px;
    padding: 0 14px;
    border-radius: var(--fx-radius-pill, 999px);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    white-space: nowrap;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    will-change: transform;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      box-shadow 160ms ease;
  }

  :host([size="lg"]) .trigger {
    min-width: 56px;
    min-height: 56px;
    height: 56px;
  }

  :host(:not([extended])) .trigger {
    width: 52px;
    padding: 0;
  }

  :host([size="lg"]:not([extended])) .trigger {
    width: 56px;
  }

  :host([extended]) .trigger {
    padding: 0 20px;
  }

  .trigger,
  :host([variant="accent"]) .trigger {
    background: var(--fx-accent);
    color: var(--fx-on-accent);
    box-shadow: var(--fx-shadow-md);
  }

  .trigger:hover:not(:disabled),
  :host([variant="accent"]) .trigger:hover:not(:disabled) {
    background: color-mix(in srgb, var(--fx-accent) 88%, var(--fx-ink) 6%);
  }

  :host([variant="surface"]) .trigger {
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    border: 1px solid var(--fx-border-strong);
    box-shadow: var(--fx-shadow-md);
  }

  :host([variant="surface"]) .trigger:hover:not(:disabled) {
    background: var(--fx-surface-hover);
  }

  :host([variant="danger"]) .trigger {
    background: var(--fx-danger);
    color: var(--fx-on-accent);
    box-shadow: var(--fx-shadow-md);
  }

  :host([variant="danger"]) .trigger:hover:not(:disabled) {
    background: color-mix(in srgb, var(--fx-danger) 88%, #000000 10%);
  }

  :host([variant]) .trigger:focus-visible,
  .trigger:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring), var(--fx-shadow-md);
  }

  :host([disabled]) .trigger {
    opacity: 0.45;
    cursor: not-allowed;
    box-shadow: none;
  }

  .icon-wrap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    will-change: transform;
  }

  .label {
    line-height: 1;
  }

  .dial {
    position: absolute;
    bottom: calc(100% + 12px);
    right: 0;
    display: flex;
    flex-direction: column-reverse;
    align-items: flex-end;
    gap: 10px;
    z-index: 61;
  }

  :host([position="bottom-left"]) .dial {
    right: auto;
    left: 0;
    align-items: flex-start;
  }

  :host([position="bottom-center"]) .dial {
    right: auto;
    left: 50%;
    transform: translateX(-50%);
    align-items: center;
  }

  .dial-item {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 44px;
    min-height: 44px;
    padding: 0 14px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    border: 1px solid var(--fx-border-strong);
    box-shadow: var(--fx-shadow-md);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    white-space: nowrap;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    will-change: transform, opacity;
    transition: background-color 140ms ease, border-color 140ms ease;
  }

  .dial-item:hover {
    background: var(--fx-surface-hover);
  }

  .dial-item:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring), var(--fx-shadow-md);
  }

  .dial-item[data-variant="accent"] {
    background: var(--fx-accent);
    color: var(--fx-on-accent);
    border-color: transparent;
  }

  .dial-item[data-variant="danger"] {
    color: var(--fx-danger-text);
  }
`;

const content = `
  <div class="wrap" part="wrap">
    <div class="dial" part="dial" role="menu" hidden></div>
    <button class="trigger" part="trigger" type="button">
      <span class="icon-wrap" part="icon">
        <fx-icon class="main-icon" size="lg" aria-hidden="true"></fx-icon>
      </span>
      <span class="label" part="label" hidden></span>
    </button>
  </div>
`;

export class FxFab extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'icon',
      'label',
      'extended',
      'variant',
      'size',
      'position',
      'disabled',
      'expanded',
      'nav-offset',
      'actions',
    ];
  }

  private triggerEl!: HTMLButtonElement;
  private iconWrapEl!: HTMLSpanElement;
  private mainIconEl!: HTMLElement;
  private labelEl!: HTMLSpanElement;
  private dialEl!: HTMLDivElement;

  private actionsData: FabAction[] = [];
  private lastActionsRaw: string | null = null;
  private dialButtons: HTMLButtonElement[] = [];
  private outsideBound = false;
  private lastExpanded = false;

  get actions(): FabAction[] {
    return this.actionsData.slice();
  }

  set actions(next: FabAction[]) {
    this.actionsData = Array.isArray(next)
      ? next.filter(
          (entry): entry is FabAction =>
            Boolean(entry) &&
            typeof entry.id === 'string' &&
            typeof entry.label === 'string' &&
            typeof entry.icon === 'string',
        )
      : [];
    this.lastActionsRaw = null;
    if (this.dialEl) {
      this.renderDial();
      this.syncDialState(false);
    }
  }

  get expanded(): boolean {
    return this.hasAttribute('expanded') && this.getAttribute('expanded') !== 'false';
  }

  set expanded(next: boolean) {
    if (next && this.actionsData.length > 0 && !this.flag('disabled')) {
      this.setAttribute('expanded', '');
    } else {
      this.removeAttribute('expanded');
    }
  }

  toggle(): void {
    if (this.expanded) this.close(true);
    else this.open();
  }

  open(): void {
    if (this.actionsData.length === 0 || this.flag('disabled') || this.expanded) return;
    this.expanded = true;
  }

  close(restoreFocus = false): void {
    if (!this.expanded) return;
    this.expanded = false;
    if (restoreFocus && this.triggerEl) {
      this.triggerEl.focus();
    }
  }

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.triggerEl = this.query<HTMLButtonElement>('.trigger');
    this.iconWrapEl = this.query<HTMLSpanElement>('.icon-wrap');
    this.mainIconEl = this.query<HTMLElement>('.main-icon');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.dialEl = this.query<HTMLDivElement>('.dial');

    this.triggerEl.addEventListener('pointerenter', this.onPointerEnter);
    this.triggerEl.addEventListener('pointerleave', this.onPointerLeave);
    this.triggerEl.addEventListener('pointerdown', this.onPointerDown);
    this.triggerEl.addEventListener('click', this.onTriggerClick);
    this.dialEl.addEventListener('click', this.onDialClick as EventListener);
    this.dialEl.addEventListener('keydown', this.onDialKeyDown as EventListener);

    if (this.actionsData.length > 0 && this.dialButtons.length === 0) {
      this.renderDial();
    }
  }

  disconnectedCallback(): void {
    this.teardownGlobalListeners();
  }

  protected sync(): void {
    if (!this.triggerEl) return;

    const rawActions = this.getAttribute('actions');
    if (rawActions !== null && rawActions !== this.lastActionsRaw) {
      this.lastActionsRaw = rawActions;
      this.actionsData = parseActions(rawActions);
      this.renderDial();
    }

    const iconName = this.getAttribute('icon')?.trim() || 'plus';
    this.mainIconEl.setAttribute('name', iconName);

    const label = this.getAttribute('label')?.trim() || 'Action';
    const extended = this.flag('extended');
    this.triggerEl.setAttribute('aria-label', label);
    this.labelEl.textContent = label;
    this.labelEl.hidden = !extended;

    const disabled = this.flag('disabled');
    this.triggerEl.disabled = disabled;

    const navOffset = this.getAttribute('nav-offset')?.trim();
    if (navOffset && navOffset !== 'true' && navOffset !== 'false' && navOffset !== '') {
      this.style.setProperty('--fx-fab-nav-offset', navOffset);
    } else if (!this.hasAttribute('nav-offset')) {
      this.style.removeProperty('--fx-fab-nav-offset');
    }

    const variant = this.getAttribute('variant');
    if (variant && !VARIANTS.includes(variant as FabVariant)) {
      this.setAttribute('variant', 'accent');
    }
    const size = this.getAttribute('size');
    if (size && !SIZES.includes(size as FabSize)) {
      this.setAttribute('size', 'md');
    }
    const pos = this.getAttribute('position');
    if (pos && !POSITIONS.includes(pos as FabPosition)) {
      this.setAttribute('position', 'static');
    }

    if (disabled && this.expanded) {
      this.removeAttribute('expanded');
    }

    this.syncDialState(true);
  }

  private renderDial(): void {
    this.dialEl.replaceChildren();
    this.dialButtons = [];

    for (let i = 0; i < this.actionsData.length; i += 1) {
      const action = this.actionsData[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dial-item';
      btn.setAttribute('role', 'menuitem');
      btn.setAttribute('part', 'dial-item');
      btn.dataset.id = action.id;
      btn.dataset.index = String(i);
      if (action.variant) btn.dataset.variant = action.variant;

      const icon = document.createElement('fx-icon');
      icon.setAttribute('name', action.icon);
      icon.setAttribute('size', 'md');
      icon.setAttribute('aria-hidden', 'true');

      const text = document.createElement('span');
      text.textContent = action.label;

      btn.append(icon, text);
      this.dialEl.append(btn);
      this.dialButtons.push(btn);
    }
  }

  private syncDialState(animate: boolean): void {
    const hasActions = this.actionsData.length > 0;
    const isExpanded = hasActions && this.expanded && !this.flag('disabled');

    if (hasActions) {
      this.triggerEl.setAttribute('aria-haspopup', 'menu');
      this.triggerEl.setAttribute('aria-expanded', String(isExpanded));
    } else {
      this.triggerEl.removeAttribute('aria-haspopup');
      this.triggerEl.removeAttribute('aria-expanded');
    }

    if (isExpanded) {
      this.bindGlobalListeners();
    } else {
      this.teardownGlobalListeners();
    }

    if (isExpanded === this.lastExpanded) {
      this.dialEl.hidden = !isExpanded;
      return;
    }
    this.lastExpanded = isExpanded;

    const reduce = prefersReducedMotion() || !animate;
    const vars = fabPressVars();

    if (isExpanded) {
      this.dialEl.hidden = false;
      if (reduce) {
        gsap.set(this.iconWrapEl, { rotate: FAB_MOTION.iconRotateDeg });
        gsap.set(this.dialButtons, { opacity: 1, y: 0, scale: 1 });
      } else {
        gsap.to(this.iconWrapEl, {
          rotate: FAB_MOTION.iconRotateDeg,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
        });
        this.dialButtons.forEach((btn, idx) => {
          const itemVars = fabSpeedDialItemVars(idx);
          gsap.fromTo(
            btn,
            {
              opacity: 0,
              y: FAB_MOTION.speedDialTravel,
              scale: FAB_MOTION.speedDialScaleFrom,
            },
            {
              opacity: 1,
              y: 0,
              scale: FAB_MOTION.speedDialScaleTo,
              duration: itemVars.duration,
              delay: itemVars.delay,
              ease: itemVars.ease,
              overwrite: 'auto',
            },
          );
        });
      }
    } else {
      if (reduce) {
        gsap.set(this.iconWrapEl, { rotate: 0 });
        this.dialEl.hidden = true;
      } else {
        gsap.to(this.iconWrapEl, {
          rotate: 0,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
        });
        gsap.to(this.dialButtons, {
          opacity: 0,
          y: FAB_MOTION.speedDialTravel,
          scale: FAB_MOTION.speedDialScaleFrom,
          duration: FAB_MOTION.speedDialCloseDuration,
          ease: 'power2.in',
          overwrite: 'auto',
          onComplete: () => {
            if (!this.expanded) this.dialEl.hidden = true;
          },
        });
      }
    }
  }

  private bindGlobalListeners(): void {
    if (this.outsideBound || typeof document === 'undefined') return;
    document.addEventListener('pointerdown', this.onDocumentPointerDown, true);
    document.addEventListener('keydown', this.onDocumentKeyDown, true);
    this.outsideBound = true;
  }

  private teardownGlobalListeners(): void {
    if (!this.outsideBound || typeof document === 'undefined') return;
    document.removeEventListener('pointerdown', this.onDocumentPointerDown, true);
    document.removeEventListener('keydown', this.onDocumentKeyDown, true);
    this.outsideBound = false;
  }

  private onDocumentPointerDown = (event: PointerEvent): void => {
    if (!this.expanded) return;
    const inside = event
      .composedPath()
      .some((node) => node instanceof Node && (node === this || this.root.contains(node)));
    if (!inside) {
      this.close(false);
    }
  };

  private onDocumentKeyDown = (event: KeyboardEvent): void => {
    if (!this.expanded) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
    }
  };

  private onPointerEnter = (): void => {
    if (this.flag('disabled') || prefersReducedMotion()) return;
    const vars = fabPressVars();
    gsap.to(this.triggerEl, {
      y: FAB_MOTION.hoverLift,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onPointerLeave = (): void => {
    if (prefersReducedMotion()) return;
    const vars = fabPressVars();
    gsap.to(this.triggerEl, {
      y: 0,
      scale: 1,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  };

  private onPointerDown = (): void => {
    if (this.flag('disabled') || prefersReducedMotion()) return;
    const vars = fabPressVars();
    gsap
      .timeline({ defaults: { overwrite: 'auto' } })
      .to(this.triggerEl, {
        scale: FAB_MOTION.pressScale,
        duration: 0.08,
        ease: 'power2.out',
      })
      .to(this.triggerEl, {
        scale: 1,
        duration: vars.duration,
        ease: vars.ease,
      });
  };

  private onTriggerClick = (): void => {
    if (this.flag('disabled')) return;
    playTick();
    if (this.actionsData.length > 0) {
      this.toggle();
      return;
    }
    this.dispatchEvent(
      new CustomEvent('fx-click', {
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onDialClick = (event: MouseEvent): void => {
    const button = event
      .composedPath()
      .find(
        (node): node is HTMLButtonElement =>
          node instanceof Node &&
          node instanceof HTMLButtonElement &&
          node.classList.contains('dial-item'),
      );
    if (!button) return;
    const index = Number.parseInt(button.dataset.index ?? '', 10);
    const action = this.actionsData[index];
    if (!action) return;

    playTick();
    this.close(true);
    this.dispatchEvent(
      new CustomEvent('fx-action', {
        detail: { id: action.id, action },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onDialKeyDown = (event: KeyboardEvent): void => {
    if (this.dialButtons.length === 0) return;
    const activeEl = this.root.activeElement;
    const current = this.dialButtons.findIndex((btn) => btn === activeEl);
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (current + 1) % this.dialButtons.length;
      this.dialButtons[next]?.focus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (current - 1 + this.dialButtons.length) % this.dialButtons.length;
      this.dialButtons[next]?.focus();
    }
  };
}

if (!customElements.get('fx-fab')) {
  customElements.define('fx-fab', FxFab);
}
