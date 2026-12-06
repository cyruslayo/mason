import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-surface';
import { CARD_MOTION, cardLiftVars, prefersReducedMotion } from '../tokens/motion';
import {
  agentStateStyles,
  normalizeAgentState,
  syncAgentState,
} from '../tokens/agent-state';
import type { AgentState } from '../tokens/agent-state';

type CardElevation = '0' | '1' | '2';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const ELEVATIONS: readonly CardElevation[] = ['0', '1', '2'];
const PADDINGS: readonly CardPadding[] = ['none', 'sm', 'md', 'lg'];

const styles = `
  :host {
    display: block;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .card {
    position: relative;
    width: 100%;
    will-change: transform;
  }

  .media {
    display: block;
    line-height: 0;
    border-bottom: 1px solid var(--fx-border);
  }

  .media[hidden] { display: none; }

  .media ::slotted(img),
  .media ::slotted(video),
  .media ::slotted(svg) {
    display: block;
    width: 100%;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  :host([padding="none"]) .body { padding: 0; }
  :host([padding="sm"]) .body { padding: 12px; }
  :host([padding="md"]) .body { padding: 16px; }
  :host([padding="lg"]) .body { padding: 24px; }

  .header { display: block; }
  .header[hidden] { display: none; }

  .content { display: block; }

  .footer {
    display: block;
    padding-top: 12px;
    border-top: 1px solid var(--fx-border);
  }

  .footer[hidden] { display: none; }

  .sheen {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    pointer-events: none;
    border-radius: var(--fx-radius-md, 10px) var(--fx-radius-md, 10px) 0 0;
    background: radial-gradient(
      circle ${CARD_MOTION.sheenRadius}px at var(--_sx, 50%) 0%,
      color-mix(in srgb, var(--fx-accent) 88%, transparent),
      transparent 72%
    );
    opacity: 0;
    will-change: opacity;
  }

  :host([interactive]) .card {
    cursor: pointer;
  }

  :host([interactive]) .card::part(surface) {
    transition: border-color 200ms ease, box-shadow 200ms ease;
  }

  :host([interactive]) .card:hover::part(surface) {
    border-color: var(--fx-border-strong);
    box-shadow: var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.24));
  }

  @media (prefers-reduced-motion: reduce) {
    .sheen { display: none; }
  }
`;

const content = `
  <fx-surface class="card" part="surface" elevation="1" padding="none" radius="md">
    <div class="media" part="media" hidden><slot name="media"></slot></div>
    <div class="body" part="body">
      <div class="header" part="header" hidden><slot name="header"></slot></div>
      <div class="content" part="content"><slot></slot></div>
      <div class="footer" part="footer" hidden><slot name="footer"></slot></div>
    </div>
    <span class="sheen" part="sheen" aria-hidden="true"></span>
  </fx-surface>
`;

export class FxCard extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['elevation', 'interactive', 'padding', 'agent-state'];
  }

  private cardEl!: HTMLElement;
  private sheenEl!: HTMLSpanElement;
  private mediaEl!: HTMLDivElement;
  private headerEl!: HTMLDivElement;
  private footerEl!: HTMLDivElement;
  private mediaSlot!: HTMLSlotElement;
  private headerSlot!: HTMLSlotElement;
  private footerSlot!: HTMLSlotElement;
  private hovered = false;

  private lastAgentState: AgentState | null = null;
  private disposeAgentState: (() => void) | null = null;

  protected styles(): string {
    return `${styles}${agentStateStyles}`;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.cardEl = this.query<HTMLElement>('.card');
    this.sheenEl = this.query<HTMLSpanElement>('.sheen');
    this.mediaEl = this.query<HTMLDivElement>('.media');
    this.headerEl = this.query<HTMLDivElement>('.header');
    this.footerEl = this.query<HTMLDivElement>('.footer');
    this.mediaSlot = this.query<HTMLSlotElement>('slot[name="media"]');
    this.headerSlot = this.query<HTMLSlotElement>('slot[name="header"]');
    this.footerSlot = this.query<HTMLSlotElement>('slot[name="footer"]');

    this.addEventListener('pointerenter', this.onPointerEnter);
    this.addEventListener('pointerleave', this.onPointerLeave);
    this.addEventListener('pointermove', this.onPointerMove);

    this.mediaSlot.addEventListener('slotchange', this.refreshSlots);
    this.headerSlot.addEventListener('slotchange', this.refreshSlots);
    this.footerSlot.addEventListener('slotchange', this.refreshSlots);
  }

  public get agentState(): AgentState {
    return normalizeAgentState(this.getAttribute('agent-state'));
  }

  public set agentState(next: AgentState) {
    this.setAttribute('agent-state', next);
  }

  private applyAgentState(): void {
    const next = normalizeAgentState(this.getAttribute('agent-state'));
    if (next === this.lastAgentState) return;
    this.disposeAgentState?.();
    const prev = this.lastAgentState ?? next;
    this.lastAgentState = next;
    this.disposeAgentState = syncAgentState(this, next, prev);
  }

  private safeElevation(): CardElevation {
    const raw = this.getAttribute('elevation');
    return ELEVATIONS.includes(raw as CardElevation) ? (raw as CardElevation) : '1';
  }

  private safePadding(): CardPadding {
    const raw = this.getAttribute('padding');
    return PADDINGS.includes(raw as CardPadding) ? (raw as CardPadding) : 'md';
  }

  protected sync(): void {
    if (!this.cardEl) return;

    const elevation = this.safeElevation();
    if (this.getAttribute('elevation') !== elevation) {
      this.setAttribute('elevation', elevation);
    }
    const padding = this.safePadding();
    if (this.getAttribute('padding') !== padding) {
      this.setAttribute('padding', padding);
    }

    setAttr(this.cardEl, 'elevation', elevation);
    setAttr(this.cardEl, 'padding', 'none');

    if (!this.hasAttribute('agent-state')) this.setAttribute('agent-state', 'idle');
    this.applyAgentState();

    this.refreshSlots();

    if (!this.flag('interactive')) {
      this.hovered = false;
      this.sheenEl.style.opacity = '0';
      gsap.set(this.cardEl, { y: 0 });
    }
  }

  private hasContent(slot: HTMLSlotElement): boolean {
    return slot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
  }

  private refreshSlots = (): void => {
    this.mediaEl.hidden = !this.hasContent(this.mediaSlot);
    this.headerEl.hidden = !this.hasContent(this.headerSlot);
    this.footerEl.hidden = !this.hasContent(this.footerSlot);
  };

  private onPointerEnter = (): void => {
    if (!this.flag('interactive') || prefersReducedMotion()) return;
    this.hovered = true;

    const vars = cardLiftVars();
    gsap.to(this.cardEl, {
      y: CARD_MOTION.lift,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
    gsap.to(this.sheenEl, {
      opacity: CARD_MOTION.sheenOpacity,
      duration: CARD_MOTION.sheenFade,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  private onPointerLeave = (): void => {
    this.hovered = false;
    if (prefersReducedMotion()) {
      gsap.set(this.cardEl, { y: 0 });
      gsap.set(this.sheenEl, { opacity: 0 });
      return;
    }

    const vars = cardLiftVars();
    gsap.to(this.cardEl, {
      y: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
    gsap.to(this.sheenEl, {
      opacity: 0,
      duration: CARD_MOTION.sheenFade,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.flag('interactive') || !this.hovered || prefersReducedMotion()) return;

    const rect = this.getBoundingClientRect();
    if (rect.width === 0) return;
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    this.sheenEl.style.setProperty('--_sx', `${x.toFixed(1)}px`);
  };

  disconnectedCallback(): void {
    gsap.killTweensOf([this.cardEl, this.sheenEl]);
    this.disposeAgentState?.();
    this.disposeAgentState = null;
  }
}

if (!customElements.get('fx-card')) {
  customElements.define('fx-card', FxCard);
}
