import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { HERO_MOTION, heroEntryVars, prefersReducedMotion } from '../tokens/motion';
import '../atoms/fx-badge';
import '../molecules/fx-badge-group';
import '../atoms/fx-button';

type Layout = 'centered' | 'split' | 'minimal';

const LAYOUTS: readonly Layout[] = ['centered', 'split', 'minimal'];

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .hero {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    width: 100%;
    padding: clamp(56px, 9vw, 128px) clamp(18px, 4vw, 48px);
    background: var(--fx-surface);
    color: var(--fx-ink);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  /* Architectural darkroom hairline grid + radial accent glow. */
  .backdrop {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    opacity: 0;
    transition: opacity 320ms ease;
  }

  :host([grid-backdrop]) .backdrop,
  :host(:not([grid-backdrop="false"])) .backdrop {
    opacity: 1;
  }

  .backdrop .grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, var(--fx-border) 1px, transparent 1px),
      linear-gradient(to bottom, var(--fx-border) 1px, transparent 1px);
    background-size: 56px 56px;
    mask-image: radial-gradient(
      120% 90% at 50% 0%,
      rgba(0, 0, 0, 0.9) 0%,
      transparent 70%
    );
    -webkit-mask-image: radial-gradient(
      120% 90% at 50% 0%,
      rgba(0, 0, 0, 0.9) 0%,
      transparent 70%
    );
    opacity: 0.6;
  }

  .backdrop .glow {
    position: absolute;
    top: -18%;
    left: 50%;
    width: min(900px, 120%);
    height: 70%;
    transform: translateX(-50%);
    background: radial-gradient(
      50% 60% at 50% 40%,
      var(--fx-accent-glow) 0%,
      transparent 70%
    );
    opacity: 0.7;
  }

  .inner {
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
    max-width: 1120px;
    margin: 0 auto;
  }

  /* Centered — everything in a single centered column. */
  :host([layout="centered"]) .inner,
  :host(:not([layout])) .inner {
    align-items: center;
    text-align: center;
    max-width: 820px;
  }

  :host([layout="centered"]) .copy,
  :host(:not([layout])) .copy {
    align-items: center;
  }

  /* Split — copy on the left, media on the right. */
  :host([layout="split"]) .inner {
    flex-direction: row;
    align-items: center;
    gap: clamp(28px, 5vw, 64px);
    max-width: 1200px;
  }

  :host([layout="split"]) .copy {
    flex: 1 1 52%;
    min-width: 0;
    align-items: flex-start;
    text-align: left;
  }

  :host([layout="split"]) .media {
    flex: 1 1 48%;
    width: 100%;
  }

  /* Minimal — no media, tighter rhythm. */
  :host([layout="minimal"]) .inner {
    align-items: flex-start;
    text-align: left;
    max-width: 720px;
    gap: 14px;
  }

  .copy {
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
    min-width: 0;
  }

  .eyebrow {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 24px;
  }

  :host([layout="centered"]) .eyebrow,
  :host(:not([layout])) .eyebrow {
    justify-content: center;
  }

  .eyebrow[hidden] {
    display: none !important;
  }

  .headline {
    margin: 0;
    max-width: 20ch;
    font-size: clamp(2rem, 5.2vw, 3.75rem);
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 1.05;
    letter-spacing: -0.03em;
    color: var(--fx-ink);
    text-wrap: balance;
  }

  :host([layout="split"]) .headline,
  :host([layout="minimal"]) .headline {
    max-width: 18ch;
  }

  .headline:empty {
    display: none;
  }

  .subheadline {
    margin: 0;
    max-width: 56ch;
    font-size: clamp(0.9375rem, 1.6vw, 1.125rem);
    line-height: 1.55;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink-muted);
  }

  :host([layout="centered"]) .subheadline,
  :host(:not([layout])) .subheadline {
    max-width: 52ch;
  }

  .subheadline:empty {
    display: none;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 4px;
  }

  :host([layout="centered"]) .actions,
  :host(:not([layout])) .actions {
    justify-content: center;
  }

  .actions[hidden] {
    display: none !important;
  }

  ::slotted([slot="actions"]) {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }

  .proof {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    margin-top: 6px;
  }

  :host([layout="centered"]) .proof,
  :host(:not([layout])) .proof {
    justify-content: center;
  }

  .proof[hidden] {
    display: none !important;
  }

  .media {
    position: relative;
    width: 100%;
    min-width: 0;
    will-change: transform;
  }

  .media[hidden] {
    display: none !important;
  }

  .media-inner {
    width: 100%;
    border-radius: var(--fx-radius-lg, 14px);
    overflow: hidden;
  }

  .media-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 240px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background:
      radial-gradient(120% 120% at 50% 0%, color-mix(in srgb, var(--fx-accent) 10%, transparent) 0%, transparent 62%),
      var(--fx-surface-elevated);
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-sm, 0.8125rem);
  }

  @media (max-width: 860px) {
    :host([layout="split"]) .inner {
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
    }

    :host([layout="split"]) .copy,
    :host([layout="split"]) .media {
      flex-basis: auto;
      width: 100%;
    }
  }

  /*
   * Progressive enhancement: when the browser supports view-timeline, drive the
   * media depth travel on the compositor thread with pure CSS parallax, capped
   * to HERO_MOTION.parallaxMax (24px). The JS passive scroll listener is skipped
   * entirely in that case (see updateParallax) and both are off under reduced
   * motion.
   */
  @supports (animation-timeline: view()) {
    :host([data-view-timeline]) .media {
      animation: fx-hero-parallax linear both;
      animation-timeline: view();
      animation-range: entry 0% exit 100%;
    }
  }

  @keyframes fx-hero-parallax {
    from { transform: translateY(0); }
    to { transform: translateY(${HERO_MOTION.parallaxMax}px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .media {
      will-change: auto;
    }

    :host([data-view-timeline]) .media {
      animation: none !important;
    }
  }
`;

const content = `
  <section class="hero" part="hero">
    <div class="backdrop" part="backdrop" aria-hidden="true">
      <div class="grid"></div>
      <div class="glow"></div>
    </div>
    <div class="inner" part="inner">
      <div class="copy" part="copy">
        <div class="eyebrow" part="eyebrow" hidden>
          <slot name="eyebrow">
            <fx-badge-group class="badge-group" part="badge-group"></fx-badge-group>
          </slot>
        </div>
        <h1 class="headline" part="headline"></h1>
        <p class="subheadline" part="subheadline"></p>
        <div class="actions" part="actions">
          <slot name="actions">
            <fx-button class="primary" part="primary" variant="primary" size="lg"></fx-button>
            <fx-button class="secondary" part="secondary" variant="secondary" size="lg"></fx-button>
          </slot>
        </div>
        <div class="proof" part="proof" hidden><slot name="proof"></slot></div>
      </div>
      <div class="media" part="media" hidden>
        <div class="media-inner">
          <slot name="media">
            <div class="media-placeholder">Product preview</div>
          </slot>
        </div>
      </div>
    </div>
  </section>
`;

export class FxHero extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'layout',
      'eyebrow',
      'badge',
      'badge-message',
      'headline',
      'subheadline',
      'primary-label',
      'primary-href',
      'secondary-label',
      'secondary-href',
      'parallax',
      'grid-backdrop',
      'heading-level',
    ];
  }

  private heroEl!: HTMLElement;
  private eyebrowEl!: HTMLDivElement;
  private eyebrowSlot!: HTMLSlotElement;
  private badgeGroup!: HTMLElement;
  private headlineEl!: HTMLHeadingElement;
  private subEl!: HTMLParagraphElement;
  private actionsEl!: HTMLDivElement;
  private actionsSlot!: HTMLSlotElement;
  private primaryEl!: HTMLElement;
  private secondaryEl!: HTMLElement;
  private proofEl!: HTMLDivElement;
  private proofSlot!: HTMLSlotElement;
  private mediaEl!: HTMLDivElement;
  private mediaSlot!: HTMLSlotElement;

  private entered = false;
  private rafId = 0;
  private ticking = false;
  private nativeTimeline = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.heroEl = this.query<HTMLElement>('.hero');
    this.eyebrowEl = this.query<HTMLDivElement>('.eyebrow');
    this.eyebrowSlot = this.query<HTMLSlotElement>('slot[name="eyebrow"]');
    this.badgeGroup = this.query<HTMLElement>('.badge-group');
    this.headlineEl = this.query<HTMLHeadingElement>('.headline');
    this.subEl = this.query<HTMLParagraphElement>('.subheadline');
    this.actionsEl = this.query<HTMLDivElement>('.actions');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');
    this.primaryEl = this.query<HTMLElement>('.primary');
    this.secondaryEl = this.query<HTMLElement>('.secondary');
    this.proofEl = this.query<HTMLDivElement>('.proof');
    this.proofSlot = this.query<HTMLSlotElement>('slot[name="proof"]');
    this.mediaEl = this.query<HTMLDivElement>('.media');
    this.mediaSlot = this.query<HTMLSlotElement>('slot[name="media"]');

    this.primaryEl.addEventListener('click', this.onPrimaryClick);
    this.secondaryEl.addEventListener('click', this.onSecondaryClick);
    this.actionsSlot.addEventListener('slotchange', this.refreshActions);
    this.eyebrowSlot.addEventListener('slotchange', this.refreshEyebrow);
    this.mediaSlot.addEventListener('slotchange', this.refreshMedia);
    this.proofSlot.addEventListener('slotchange', this.refreshProof);
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Probe native view-timeline support once; when present the compositor
    // runs the parallax and the JS scroll listener is skipped entirely.
    this.nativeTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline: view()');

    if (this.flag('parallax')) {
      if (this.nativeTimeline && !prefersReducedMotion()) {
        this.toggleAttribute('data-view-timeline', true);
        this.toggleAttribute('data-parallax', false);
      } else {
        window.addEventListener('scroll', this.onScroll, { passive: true });
        this.toggleAttribute('data-parallax', true);
        this.toggleAttribute('data-view-timeline', false);
      }
    }
  }

  private safeLayout(): Layout {
    const raw = this.getAttribute('layout');
    return LAYOUTS.includes(raw as Layout) ? (raw as Layout) : 'centered';
  }

  /** True only when the author assigned real light-DOM content (excludes fallback). */
  private hasAssigned(name: string): boolean {
    const slot = this.root.querySelector<HTMLSlotElement>(`slot[name="${name}"]`);
    if (!slot) return false;
    return slot
      .assignedNodes()
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
  }

  protected sync(): void {
    if (!this.heroEl) return;

    const layout = this.safeLayout();
    if (this.getAttribute('layout') !== layout) setAttr(this, 'layout', layout);

    const desiredTag = this.getAttribute('heading-level') === '2' ? 'h2' : 'h1';
    if (this.headlineEl.tagName.toLowerCase() !== desiredTag) {
      const nextHeading = document.createElement(desiredTag) as HTMLHeadingElement;
      nextHeading.className = 'headline';
      nextHeading.setAttribute('part', 'headline');
      this.headlineEl.replaceWith(nextHeading);
      this.headlineEl = nextHeading;
    }

    this.headlineEl.textContent = this.getAttribute('headline') ?? '';
    this.subEl.textContent = this.getAttribute('subheadline') ?? '';

    // Eyebrow: `badge` + `badge-message` render through <fx-badge-group>;
    // a plain `eyebrow` string is a lighter single badge.
    const badge = this.getAttribute('badge');
    const badgeMessage = this.getAttribute('badge-message');
    const eyebrow = this.getAttribute('eyebrow');
    const light = this.lightBadgeEl();

    if (badge !== null || badgeMessage !== null) {
      this.badgeGroup.hidden = false;
      if (badge !== null) this.badgeGroup.setAttribute('badge', badge);
      else this.badgeGroup.removeAttribute('badge');
      if (badgeMessage !== null) this.badgeGroup.setAttribute('message', badgeMessage);
      else this.badgeGroup.removeAttribute('message');
      light.hidden = true;
    } else if (eyebrow !== null && eyebrow.trim().length > 0) {
      this.badgeGroup.hidden = true;
      light.textContent = eyebrow;
      light.hidden = false;
    } else {
      this.badgeGroup.hidden = true;
      light.hidden = true;
    }

    this.refreshEyebrow();

    // Primary / secondary CTAs.
    const primaryLabel = this.getAttribute('primary-label') ?? '';
    const secondaryLabel = this.getAttribute('secondary-label') ?? '';
    this.primaryEl.textContent = primaryLabel;
    this.secondaryEl.textContent = secondaryLabel;
    this.primaryEl.hidden = primaryLabel.length === 0;
    this.secondaryEl.hidden = secondaryLabel.length === 0;
    this.applyHref(this.primaryEl, this.getAttribute('primary-href'));
    this.applyHref(this.secondaryEl, this.getAttribute('secondary-href'));

    this.refreshActions();
    this.refreshMedia();
    this.refreshProof();

    if (!this.entered) {
      this.entered = true;
      this.playEntrance();
    }
  }

  /** A lightweight secondary eyebrow badge (used when only `eyebrow` is set). */
  private lightBadgeEl(): HTMLElement {
    let light = this.root.querySelector<HTMLElement>('.eyebrow-badge');
    if (!light) {
      light = document.createElement('fx-badge');
      light.className = 'eyebrow-badge';
      light.setAttribute('variant', 'accent');
      light.setAttribute('pill', '');
      this.eyebrowEl.append(light);
    }
    return light;
  }

  private applyHref(el: HTMLElement, href: string | null): void {
    if (href) el.setAttribute('data-href', href);
    else el.removeAttribute('data-href');
  }

  private refreshEyebrow = (): void => {
    const hasSlot = this.hasAssigned('eyebrow');
    const hasGroup = !this.badgeGroup.hidden;
    const light = this.root.querySelector<HTMLElement>('.eyebrow-badge');
    const hasLight = !!light && !light.hidden && (light.textContent ?? '').trim().length > 0;
    this.eyebrowEl.hidden = !(hasSlot || hasGroup || hasLight);
  };

  private refreshActions = (): void => {
    if (this.hasAssigned('actions')) {
      this.actionsEl.hidden = false;
      this.primaryEl.hidden = true;
      this.secondaryEl.hidden = true;
      return;
    }
    const any = !this.primaryEl.hidden || !this.secondaryEl.hidden;
    this.actionsEl.hidden = !any;
  };

  private refreshMedia = (): void => {
    // Minimal layout is copy-only; media only shows for split/centered.
    if (this.safeLayout() === 'minimal') {
      this.mediaEl.hidden = true;
      return;
    }
    // Centered only shows media when the author supplies it; split keeps the
    // placeholder so the two-column rhythm never collapses.
    this.mediaEl.hidden =
      !this.hasAssigned('media') && this.safeLayout() !== 'split';
  };

  private refreshProof = (): void => {
    this.proofEl.hidden = !this.hasAssigned('proof');
  };

  /* ---------------------------------------------------------------- *
   * Motion
   * ---------------------------------------------------------------- */

  private entranceTargets(): HTMLElement[] {
    const targets: HTMLElement[] = [];
    if (!this.eyebrowEl.hidden) targets.push(this.eyebrowEl);
    if ((this.headlineEl.textContent ?? '').trim()) targets.push(this.headlineEl);
    if ((this.subEl.textContent ?? '').trim()) targets.push(this.subEl);
    if (!this.actionsEl.hidden) targets.push(this.actionsEl);
    if (!this.proofEl.hidden) targets.push(this.proofEl);
    if (!this.mediaEl.hidden) targets.push(this.mediaEl);
    return targets;
  }

  private playEntrance(): void {
    const targets = this.entranceTargets();
    if (targets.length === 0) return;

    if (prefersReducedMotion()) {
      gsap.set(targets, { opacity: 1, y: 0 });
      return;
    }

    const vars = heroEntryVars();
    gsap.fromTo(
      targets,
      { opacity: 0, y: vars.travel },
      {
        opacity: 1,
        y: 0,
        duration: vars.duration,
        ease: vars.ease,
        stagger: vars.stagger,
        overwrite: 'auto',
        onComplete: () => this.updateParallax(),
      },
    );
  }

  /* ---------------------------------------------------------------- *
   * Parallax (passive scroll + rAF, off under reduced motion)
   * ---------------------------------------------------------------- */

  private onScroll = (): void => {
    if (!this.flag('parallax') || prefersReducedMotion()) return;
    if (this.ticking) return;
    this.ticking = true;
    this.rafId = window.requestAnimationFrame(() => {
      this.ticking = false;
      this.updateParallax();
    });
  };

  private updateParallax(): void {
    // Native view-timeline owns the transform — don't fight it with a JS write.
    if (this.nativeTimeline) return;
    if (!this.flag('parallax') || prefersReducedMotion() || this.mediaEl.hidden) return;
    const rect = this.heroEl.getBoundingClientRect();
    const viewport = window.innerHeight || 1;
    // 0 at the top of the fold, 1 once the hero has scrolled fully past.
    const progress = Math.min(1, Math.max(0, -rect.top / viewport));
    const offset = progress * HERO_MOTION.parallaxMax;
    gsap.set(this.mediaEl, { y: offset, willChange: 'transform' });
  }

  disconnectedCallback(): void {
    window.removeEventListener('scroll', this.onScroll);
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.ticking = false;
    gsap.killTweensOf([this.heroEl, this.mediaEl]);
  }

  /* ---------------------------------------------------------------- *
   * CTA events
   * ---------------------------------------------------------------- */

  private onPrimaryClick = (): void => {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-primary-click', {
        detail: { href: this.getAttribute('primary-href') ?? '' },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onSecondaryClick = (): void => {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-secondary-click', {
        detail: { href: this.getAttribute('secondary-href') ?? '' },
        bubbles: true,
        composed: true,
      }),
    );
  };
}

if (!customElements.get('fx-hero')) {
  customElements.define('fx-hero', FxHero);
}
