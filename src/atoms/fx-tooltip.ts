import { gsap } from 'gsap';

import { prefersReducedMotion } from '../tokens/motion';
import { FxElement } from './base';

type Placement = 'top' | 'bottom' | 'left' | 'right';

interface PopoverCapable extends HTMLElement {
  popover: string | null;
  showPopover: (options?: { source?: Element }) => void;
  hidePopover: () => void;
}

const PLACEMENTS: readonly Placement[] = ['top', 'bottom', 'left', 'right'];
const GAP = 8;
const VIEWPORT_MARGIN = 8;

let uid = 0;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

const supportsPopover = (): boolean =>
  typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
  }

  .tooltip {
    position: fixed;
    inset: auto;
    top: 0;
    left: 0;
    width: max-content;
    max-width: 260px;
    margin: 0;
    padding: 6px 9px;
    border: 1px solid transparent;
    border-radius: var(--fx-radius-sm, 6px);
    background: var(--fx-ink);
    color: var(--fx-surface);
    font-family: var(--fx-font-sans);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.4;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    white-space: normal;
    overflow: visible;
    pointer-events: none;
    opacity: 0;
    will-change: transform, opacity;
    box-shadow: var(--fx-shadow-md);
    z-index: 2147483000;
  }

  .tooltip[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .tooltip {
      transition: none !important;
    }
  }
`;

const content = `
  <slot></slot>
  <div class="tooltip" part="tooltip" role="tooltip" popover="manual"></div>
`;

export class FxTooltip extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['text', 'placement', 'delay'];
  }

  private tooltip!: HTMLElement;
  private trigger: HTMLElement | null = null;
  private previousDescribedBy: string | null = null;
  private tooltipId = '';
  private anchorName = '';
  private hoverTimer: number | null = null;
  private opened = false;
  private hovering = false;
  private readonly popoverSupported = supportsPopover();

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.tooltip = this.query<HTMLElement>('.tooltip');

    uid += 1;
    this.tooltipId = `fx-tooltip-${uid}`;
    this.tooltip.id = this.tooltipId;

    if (this.popoverSupported) {
      const el = this.tooltip as PopoverCapable;
      try {
        el.popover = 'hint';
        if (el.popover !== 'hint') el.popover = 'manual';
      } catch {
        el.setAttribute('popover', 'manual');
      }
    } else {
      this.tooltip.style.display = 'none';
    }

    this.root.querySelector('slot')?.addEventListener('slotchange', this.bindTrigger);
    this.bindTrigger();
  }

  public disconnectedCallback(): void {
    this.clearTimer();
    this.unbindTrigger();
    gsap.killTweensOf(this.tooltip);
  }

  private safePlacement(): Placement {
    const raw = this.getAttribute('placement');
    return PLACEMENTS.includes(raw as Placement) ? (raw as Placement) : 'top';
  }

  private delay(): number {
    const raw = Number(this.getAttribute('delay'));
    return Number.isFinite(raw) && raw >= 0 ? raw : 250;
  }

  protected sync(): void {
    if (!this.tooltip) return;

    if (!this.hasAttribute('placement')) this.setAttribute('placement', this.safePlacement());

    const text = this.getAttribute('text') ?? '';
    this.tooltip.textContent = text;
    this.tooltip.dataset.placement = this.safePlacement();

    if (this.opened) this.position();
  }

  private bindTrigger = (): void => {
    const slot = this.root.querySelector<HTMLSlotElement>('slot');
    const assigned = slot?.assignedElements({ flatten: true })[0] as HTMLElement | undefined;
    const next = assigned ?? this;
    if (next === this.trigger) return;

    this.unbindTrigger();
    this.trigger = next;
    this.previousDescribedBy = next.getAttribute('aria-describedby');

    const merged = this.previousDescribedBy
      ? `${this.previousDescribedBy} ${this.tooltipId}`
      : this.tooltipId;
    next.setAttribute('aria-describedby', merged);

    next.addEventListener('pointerenter', this.onEnter);
    next.addEventListener('pointerleave', this.onLeave);
    next.addEventListener('focusin', this.onFocus);
    next.addEventListener('focusout', this.onBlur);
    next.addEventListener('keydown', this.onTriggerKeyDown);

    this.applyAnchor();
  };

  private unbindTrigger(): void {
    const trigger = this.trigger;
    if (!trigger) return;

    trigger.removeEventListener('pointerenter', this.onEnter);
    trigger.removeEventListener('pointerleave', this.onLeave);
    trigger.removeEventListener('focusin', this.onFocus);
    trigger.removeEventListener('focusout', this.onBlur);
    trigger.removeEventListener('keydown', this.onTriggerKeyDown);

    if (this.previousDescribedBy === null) trigger.removeAttribute('aria-describedby');
    else trigger.setAttribute('aria-describedby', this.previousDescribedBy);

    this.trigger = null;
    this.previousDescribedBy = null;
  }

  /**
   * Progressive enhancement: register a real CSS anchor on the trigger so the
   * top-layer tooltip stays associated with it. Placement maths still runs from
   * the trigger's bounding rect, which works in every browser (the fallback).
   */
  private applyAnchor(): void {
    const trigger = this.trigger;
    if (!trigger) return;
    const supported =
      typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
        ? CSS.supports('anchor-name', '--fx')
        : false;
    if (!supported) return;

    if (!this.anchorName) {
      uid += 1;
      this.anchorName = `--fx-tip-${uid}`;
    }
    if (!trigger.style.getPropertyValue('anchor-name')) {
      trigger.style.setProperty('anchor-name', this.anchorName);
    }
    this.tooltip.style.setProperty('position-anchor', this.anchorName);
  }

  private offsetFor(placement: Placement): { x: number; y: number } {
    switch (placement) {
      case 'bottom':
        return { x: 0, y: -4 };
      case 'left':
        return { x: 4, y: 0 };
      case 'right':
        return { x: -4, y: 0 };
      case 'top':
      default:
        return { x: 0, y: 4 };
    }
  }

  private position = (): void => {
    if (!this.opened || !this.trigger) return;

    const rect = this.trigger.getBoundingClientRect();
    const width = this.tooltip.offsetWidth;
    const height = this.tooltip.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let placement = this.safePlacement();

    // Flip vertically when the requested side would leave the viewport.
    const fitsTop = rect.top - GAP - height >= VIEWPORT_MARGIN;
    const fitsBottom = rect.bottom + GAP + height <= vh - VIEWPORT_MARGIN;
    if (placement === 'top' && !fitsTop && fitsBottom) placement = 'bottom';
    else if (placement === 'bottom' && !fitsBottom && fitsTop) placement = 'top';

    let left: number;
    let top: number;

    if (placement === 'top' || placement === 'bottom') {
      left = rect.left + rect.width / 2 - width / 2;
      top = placement === 'top' ? rect.top - GAP - height : rect.bottom + GAP;
    } else {
      top = rect.top + rect.height / 2 - height / 2;
      left = placement === 'left' ? rect.left - GAP - width : rect.right + GAP;
    }

    left = clamp(left, VIEWPORT_MARGIN, vw - width - VIEWPORT_MARGIN);
    top = clamp(top, VIEWPORT_MARGIN, vh - height - VIEWPORT_MARGIN);

    this.tooltip.style.left = `${Math.round(left)}px`;
    this.tooltip.style.top = `${Math.round(top)}px`;
    this.tooltip.dataset.placement = placement;
  };

  private open = (): void => {
    const text = this.getAttribute('text') ?? '';
    if (!text || this.opened) return;

    this.clearTimer();
    this.opened = true;

    const el = this.tooltip as PopoverCapable;
    gsap.killTweensOf(el);
    this.tooltip.setAttribute('aria-hidden', 'false');
    gsap.set(el, { opacity: 0, scale: 0.96, x: 0, y: 0 });

    if (this.popoverSupported) {
      if (!this.tooltip.matches(':popover-open')) {
        try {
          el.showPopover({ source: this.trigger ?? undefined });
        } catch {
          try {
            el.showPopover();
          } catch {
            // The browser refused the popover; fall through to fixed layout.
          }
        }
      }
    } else {
      this.tooltip.style.display = 'block';
    }

    this.position();

    const shift = this.offsetFor(this.safePlacement());
    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: 1, scale: 1, x: 0, y: 0 });
    } else {
      gsap.fromTo(
        el,
        { opacity: 0, scale: 0.96, x: shift.x, y: shift.y },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
          duration: 0.18,
          ease: 'back.out(2.4)',
          overwrite: 'auto',
        },
      );
    }

    document.addEventListener('keydown', this.onGlobalKeyDown, true);
    window.addEventListener('scroll', this.position, true);
    window.addEventListener('resize', this.position);
  };

  private close = (): void => {
    this.clearTimer();
    if (!this.opened) return;
    this.opened = false;

    document.removeEventListener('keydown', this.onGlobalKeyDown, true);
    window.removeEventListener('scroll', this.position, true);
    window.removeEventListener('resize', this.position);

    const el = this.tooltip as PopoverCapable;
    this.tooltip.setAttribute('aria-hidden', 'true');
    gsap.killTweensOf(el);

    const finish = (): void => {
      gsap.set(el, { clearProps: 'transform,opacity' });
      if (this.popoverSupported) {
        try {
          el.hidePopover();
        } catch {
          // Already closed.
        }
      } else {
        this.tooltip.style.display = 'none';
      }
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    gsap.to(el, {
      opacity: 0,
      scale: 0.96,
      duration: 0.12,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: finish,
    });
  };

  private hasFocus(): boolean {
    const trigger = this.trigger;
    if (!trigger) return false;
    const active = document.activeElement;
    return trigger === active || trigger.contains(active);
  }

  private clearTimer(): void {
    if (this.hoverTimer !== null) {
      window.clearTimeout(this.hoverTimer);
      this.hoverTimer = null;
    }
  }

  private onEnter = (): void => {
    this.hovering = true;
    this.clearTimer();
    this.hoverTimer = window.setTimeout(this.open, this.delay());
  };

  private onLeave = (): void => {
    this.hovering = false;
    this.clearTimer();
    if (!this.hasFocus()) this.close();
  };

  private onFocus = (): void => {
    this.clearTimer();
    this.open();
  };

  private onBlur = (): void => {
    if (!this.hovering) this.close();
  };

  private onTriggerKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.close();
    }
  };

  private onGlobalKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') this.close();
  };
}

if (!customElements.get('fx-tooltip')) {
  customElements.define('fx-tooltip', FxTooltip);
}
