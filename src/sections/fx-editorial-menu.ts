import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  EDITORIAL_MENU_MOTION,
  editorialCurtainVars,
  editorialExitVars,
  editorialHoverVars,
  editorialLinkVars,
} from '../tokens/motion-5a';
import '../atoms/fx-close-button';

interface MenuItem {
  id: string;
  label: string;
  number?: string;
  subtitle?: string;
  href?: string;
  tag?: string;
}

interface SecondaryItem {
  label: string;
  href?: string;
}

const parseItems = (raw: string | null): MenuItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): MenuItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<MenuItem>;
      if (typeof candidate.id !== 'string' || typeof candidate.label !== 'string') return [];
      return [
        {
          id: candidate.id,
          label: candidate.label,
          number: typeof candidate.number === 'string' ? candidate.number : undefined,
          subtitle: typeof candidate.subtitle === 'string' ? candidate.subtitle : undefined,
          href: typeof candidate.href === 'string' ? candidate.href : undefined,
          tag: typeof candidate.tag === 'string' ? candidate.tag : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const parseSecondary = (raw: string | null): SecondaryItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): SecondaryItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<SecondaryItem>;
      if (typeof candidate.label !== 'string') return [];
      return [
        {
          label: candidate.label,
          href: typeof candidate.href === 'string' ? candidate.href : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: contents;
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .dialog {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--fx-ink);
    overflow: hidden;
  }

  .dialog::backdrop {
    background: color-mix(in srgb, #050608 62%, transparent);
    backdrop-filter: blur(0px);
    animation: fx-editorial-backdrop-in ${EDITORIAL_MENU_MOTION.enterDuration}s cubic-bezier(0.2, 0.9, 0.3, 1.35) forwards;
  }

  .dialog[data-closing]::backdrop {
    animation: fx-editorial-backdrop-out ${EDITORIAL_MENU_MOTION.exitDuration}s ease forwards;
  }

  @keyframes fx-editorial-backdrop-in {
    from { opacity: 0; backdrop-filter: blur(0px); }
    to { opacity: 1; backdrop-filter: blur(6px); }
  }

  @keyframes fx-editorial-backdrop-out {
    from { opacity: 1; backdrop-filter: blur(6px); }
    to { opacity: 0; backdrop-filter: blur(0px); }
  }

  .curtain {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    overflow-y: auto;
    background:
      radial-gradient(120% 60% at 50% -10%, color-mix(in srgb, var(--fx-accent) 12%, transparent) 0%, transparent 60%),
      var(--fx-surface);
    will-change: transform, opacity;
  }

  .hairlines {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background-image:
      linear-gradient(to right, var(--fx-border) 1px, transparent 1px);
    background-size: min(20vw, 240px) 100%;
    mask-image: linear-gradient(to bottom, black, transparent 92%);
    -webkit-mask-image: linear-gradient(to bottom, black, transparent 92%);
    opacity: 0.5;
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: clamp(18px, 3vh, 30px) clamp(20px, 5vw, 64px);
    border-bottom: 1px solid var(--fx-border);
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .brand:empty {
    display: none;
  }

  .brand-mark {
    display: inline-flex;
    width: 26px;
    height: 26px;
    align-items: center;
    justify-content: center;
    border-radius: var(--fx-radius-sm, 6px);
    background: var(--fx-accent);
    color: var(--fx-on-accent);
    font-size: 0.75rem;
    font-weight: var(--fx-weight-semibold, 600);
  }

  .top-tools {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(24px, 5vw, 64px);
    flex: 1 1 auto;
    padding: clamp(28px, 6vh, 72px) clamp(20px, 5vw, 64px);
  }

  @media (min-width: 981px) {
    .body[data-has-aside] {
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
      align-items: start;
    }
  }

  .nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .item {
    position: relative;
    display: flex;
    align-items: baseline;
    gap: clamp(12px, 2vw, 22px);
    width: 100%;
    padding: clamp(8px, 1.4vh, 16px) 0;
    border: 0;
    border-bottom: 1px solid var(--fx-border);
    background: transparent;
    color: var(--fx-ink);
    font: inherit;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: opacity 160ms ease;
    will-change: transform, opacity;
  }

  .item:focus-visible {
    outline: none;
  }

  .item:focus-visible .label {
    box-shadow: var(--fx-ring);
    border-radius: 4px;
  }

  .number {
    flex: none;
    width: 2.4ch;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: tabular-nums;
    color: var(--fx-ink-muted);
    letter-spacing: 0.04em;
  }

  .number:empty {
    display: none;
  }

  .label-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1 1 auto;
    min-width: 0;
  }

  .label {
    display: inline-block;
    width: fit-content;
    font-size: clamp(1.6rem, 4.6vw, 3.25rem);
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 1.02;
    letter-spacing: -0.03em;
    color: var(--fx-ink);
    will-change: transform;
  }

  .subtitle {
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.4;
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .subtitle:empty {
    display: none;
  }

  .tag {
    flex: none;
    align-self: center;
    padding: 3px 9px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid color-mix(in srgb, var(--fx-accent) 34%, var(--fx-border));
    background: color-mix(in srgb, var(--fx-accent) 14%, transparent);
    color: var(--fx-accent);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
  }

  .tag:empty {
    display: none;
  }

  .aside {
    min-width: 0;
    align-self: stretch;
  }

  .aside[hidden] {
    display: none !important;
  }

  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 14px;
    padding: clamp(16px, 3vh, 26px) clamp(20px, 5vw, 64px);
    border-top: 1px solid var(--fx-border);
  }

  .secondary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 18px;
  }

  .secondary-link {
    border: 0;
    background: transparent;
    padding: 0;
    color: var(--fx-ink-muted);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    text-decoration: none;
    cursor: pointer;
    transition: color 140ms ease;
  }

  .secondary-link:hover {
    color: var(--fx-ink);
  }

  .secondary-link:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
    border-radius: 3px;
  }

  .meta {
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: 0.04em;
    color: var(--fx-ink-muted);
    text-transform: uppercase;
  }

  .meta:empty {
    display: none;
  }

  .trigger {
    display: inline-flex;
  }

  @media (prefers-reduced-motion: reduce) {
    .dialog::backdrop {
      animation: none;
      opacity: 1;
      backdrop-filter: blur(4px);
    }

    .dialog[data-closing]::backdrop {
      animation: none;
    }

    .curtain,
    .item,
    .label {
      will-change: auto;
    }
  }
`;

const content = `
  <span class="trigger" part="trigger"><slot name="trigger"></slot></span>
  <dialog class="dialog" part="dialog" aria-label="Main menu">
    <div class="curtain" part="curtain">
      <div class="hairlines" aria-hidden="true"></div>
      <div class="top" part="top">
        <span class="brand" part="brand"></span>
        <div class="top-tools">
          <fx-close-button class="close" part="close" size="lg" label="Close menu"></fx-close-button>
        </div>
      </div>
      <div class="body" part="body">
        <nav class="nav" part="nav" aria-label="Primary navigation"></nav>
        <aside class="aside" part="aside" hidden><slot name="aside"></slot></aside>
      </div>
      <div class="foot" part="foot">
        <div class="secondary" part="secondary"></div>
        <span class="meta" part="meta"></span>
      </div>
    </div>
  </dialog>
`;

export class FxEditorialMenu extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['open', 'brand', 'items', 'secondary-items', 'meta-text'];
  }

  private triggerEl!: HTMLSpanElement;
  private dialog!: HTMLDialogElement;
  private curtain!: HTMLDivElement;
  private brandEl!: HTMLSpanElement;
  private navEl!: HTMLElement;
  private asideEl!: HTMLElement;
  private asideSlot!: HTMLSlotElement;
  private closeEl!: HTMLElement;
  private secondaryEl!: HTMLDivElement;
  private metaEl!: HTMLSpanElement;

  private items: MenuItem[] = [];
  private lastItemsRaw: string | null = null;
  private secondaryItems: SecondaryItem[] = [];
  private lastSecondaryRaw: string | null = null;
  private links: HTMLElement[] = [];
  private labels: HTMLElement[] = [];
  private activeIndex = -1;

  private isOpenState = false;
  private closing = false;
  private didInit = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.triggerEl = this.query<HTMLSpanElement>('.trigger');
    this.dialog = this.query<HTMLDialogElement>('.dialog');
    this.curtain = this.query<HTMLDivElement>('.curtain');
    this.brandEl = this.query<HTMLSpanElement>('.brand');
    this.navEl = this.query<HTMLElement>('.nav');
    this.asideEl = this.query<HTMLElement>('.aside');
    this.asideSlot = this.query<HTMLSlotElement>('slot[name="aside"]');
    this.closeEl = this.query<HTMLElement>('.close');
    this.secondaryEl = this.query<HTMLDivElement>('.secondary');
    this.metaEl = this.query<HTMLSpanElement>('.meta');

    this.triggerEl.addEventListener('click', this.onTriggerClick as EventListener);
    this.closeEl.addEventListener('fx-close', this.onCloseClick);
    this.dialog.addEventListener('cancel', this.onCancel);
    this.dialog.addEventListener('click', this.onBackdropClick);
    this.dialog.addEventListener('close', this.onNativeClose);
    this.dialog.addEventListener('keydown', this.onKeyDown);
    this.navEl.addEventListener('click', this.onNavClick as EventListener);
    this.navEl.addEventListener('pointerover', this.onNavPointerOver as EventListener);
    this.navEl.addEventListener('pointerleave', this.onNavPointerLeave);
    this.asideSlot.addEventListener('slotchange', this.refreshAside);
  }

  /* ---------------------------------------------------------------- *
   * Public API
   * ---------------------------------------------------------------- */

  public show(): void {
    if (this.isOpenState && !this.closing) return;
    this.setAttribute('open', '');
  }

  public hide(reason = 'api'): void {
    if (!this.isOpenState) return;
    this.closeDown(reason);
  }

  public toggle(): void {
    if (this.isOpenState && !this.closing) this.hide('toggle');
    else this.show();
  }

  public get isOpen(): boolean {
    return this.isOpenState;
  }

  /* ---------------------------------------------------------------- *
   * Sync
   * ---------------------------------------------------------------- */

  protected sync(): void {
    if (!this.dialog) return;

    const brand = this.getAttribute('brand') ?? '';
    this.brandEl.textContent = '';
    if (brand.trim()) {
      const mark = document.createElement('span');
      mark.className = 'brand-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = brand.trim().slice(0, 1).toUpperCase();
      const text = document.createElement('span');
      text.textContent = brand;
      this.brandEl.append(mark, text);
    }

    const raw = this.getAttribute('items');
    if (raw !== this.lastItemsRaw) {
      this.lastItemsRaw = raw;
      this.items = parseItems(raw);
      this.renderNav();
    }

    const rawSec = this.getAttribute('secondary-items');
    if (rawSec !== this.lastSecondaryRaw) {
      this.lastSecondaryRaw = rawSec;
      this.secondaryItems = parseSecondary(rawSec);
      this.renderSecondary();
    }

    this.metaEl.textContent = this.getAttribute('meta-text') ?? '';

    this.refreshAside();

    const want = this.flag('open');
    if (!this.didInit) {
      this.didInit = true;
      if (want) this.openUp(false);
      return;
    }

    if (want) {
      if (this.closing) this.cancelClose();
      else if (!this.isOpenState) this.openUp(true);
    } else if (this.isOpenState && !this.closing) {
      this.closeDown('programmatic');
    }
  }

  /* ---------------------------------------------------------------- *
   * Rendering (rebuilt only when the items JSON changes)
   * ---------------------------------------------------------------- */

  private renderNav(): void {
    this.navEl.replaceChildren();
    this.links = [];
    this.labels = [];

    for (const item of this.items) {
      const node = document.createElement(item.href ? 'a' : 'button');
      node.className = 'item';
      node.dataset.id = item.id;
      if (item.href) {
        (node as HTMLAnchorElement).href = item.href;
      } else {
        (node as HTMLButtonElement).type = 'button';
      }

      const number = document.createElement('span');
      number.className = 'number';
      number.setAttribute('aria-hidden', 'true');
      number.textContent = item.number ?? '';

      const wrap = document.createElement('span');
      wrap.className = 'label-wrap';

      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = item.label;
      wrap.append(label);

      if (item.subtitle) {
        const subtitle = document.createElement('span');
        subtitle.className = 'subtitle';
        subtitle.textContent = item.subtitle;
        wrap.append(subtitle);
      }

      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = item.tag ?? '';

      node.append(number, wrap, tag);
      this.navEl.append(node);
      this.links.push(node);
      this.labels.push(label);
    }
  }

  private renderSecondary(): void {
    this.secondaryEl.replaceChildren();
    for (const entry of this.secondaryItems) {
      const node = document.createElement(entry.href ? 'a' : 'button');
      node.className = 'secondary-link';
      if (entry.href) {
        (node as HTMLAnchorElement).href = entry.href;
        (node as HTMLAnchorElement).target = '_blank';
        (node as HTMLAnchorElement).rel = 'noopener noreferrer';
      } else {
        (node as HTMLButtonElement).type = 'button';
      }
      node.textContent = entry.label;
      this.secondaryEl.append(node);
    }
  }

  private refreshAside = (): void => {
    const has = this.asideSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.asideEl.hidden = !has;
    this.dialog.querySelector('.body')?.toggleAttribute('data-has-aside', has);
  };

  /* ---------------------------------------------------------------- *
   * Open / close
   * ---------------------------------------------------------------- */

  private openUp(animate: boolean): void {
    if (this.isOpenState) return;
    this.isOpenState = true;
    this.closing = false;
    this.activeIndex = -1;
    this.dialog.removeAttribute('data-closing');

    try {
      if (!this.dialog.open) this.dialog.showModal();
    } catch {
      this.dialog.setAttribute('open', '');
    }

    this.revealLinks(animate);

    gsap.killTweensOf(this.curtain);
    if (!animate || prefersReducedMotion()) {
      gsap.set(this.curtain, { opacity: 1, scale: 1 });
    } else {
      const vars = editorialCurtainVars();
      gsap.fromTo(
        this.curtain,
        { opacity: 0, scale: EDITORIAL_MENU_MOTION.curtainScaleFrom },
        { opacity: 1, scale: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
      );
    }

    // Focus the first display link so ArrowDown navigation starts immediately.
    queueMicrotask(() => {
      this.setActive(this.firstIndex(), false);
    });

    playTick();

    this.dispatchEvent(new CustomEvent('fx-open', { bubbles: true, composed: true }));
  }

  private revealLinks(animate: boolean): void {
    this.setSiblingDim(true, -1);
    if (!animate || prefersReducedMotion()) {
      gsap.set(this.links, { opacity: 1, y: 0 });
      gsap.set(this.labels, { x: 0 });
      return;
    }
    const vars = editorialLinkVars();
    gsap.fromTo(
      this.links,
      { opacity: 0, y: vars.travel },
      {
        opacity: 1,
        y: 0,
        duration: vars.duration,
        ease: vars.ease,
        stagger: vars.stagger,
        overwrite: 'auto',
      },
    );
    gsap.set(this.labels, { x: 0 });
  }

  private closeDown(reason: string): void {
    if (!this.isOpenState || this.closing) return;
    this.closing = true;
    this.dialog.dataset.closing = '';

    if (prefersReducedMotion()) {
      this.finishClose(reason);
      return;
    }

    const vars = editorialExitVars();
    gsap.killTweensOf(this.curtain);
    gsap.to(this.curtain, {
      opacity: 0,
      scale: 0.98,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
      onComplete: () => this.finishClose(reason),
    });
  }

  private cancelClose(): void {
    this.closing = false;
    this.dialog.removeAttribute('data-closing');
    gsap.killTweensOf(this.curtain);
    const vars = editorialCurtainVars();
    gsap.to(this.curtain, {
      opacity: 1,
      scale: 1,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  private finishClose(reason: string): void {
    this.closing = false;
    this.isOpenState = false;
    this.dialog.removeAttribute('data-closing');
    gsap.set(this.curtain, { clearProps: 'opacity,transform' });

    if (this.dialog.open) this.dialog.close();
    if (this.hasAttribute('open')) this.removeAttribute('open');

    this.dispatchEvent(
      new CustomEvent('fx-close', {
        detail: { reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /* ---------------------------------------------------------------- *
   * Active-link navigation
   * ---------------------------------------------------------------- */

  private firstIndex(): number {
    return this.links.length > 0 ? 0 : -1;
  }

  private step(from: number, delta: number): number {
    const count = this.links.length;
    if (count === 0) return -1;
    const start = from < 0 ? (delta > 0 ? -1 : 0) : from;
    return (start + delta + count) % count;
  }

  private setActive(index: number, focus = true): void {
    this.activeIndex = index;
    const node = this.links[index];
    if (!node) {
      this.setSiblingDim(true, -1);
      return;
    }
    if (focus) node.focus({ preventScroll: true });
    node.scrollIntoView({ block: 'nearest' });
    this.setSiblingDim(true, index);
  }

  /**
   * Hovering/focusing one link shifts it +10px right and dims its siblings to
   * 0.38 opacity. Repainted in place (transform/opacity only), so the focused
   * node is never re-created and focus never detaches.
   */
  private setSiblingDim(_active: boolean, index: number): void {
    const reduced = prefersReducedMotion();
    const shiftVars = editorialHoverVars();
    this.links.forEach((link, i) => {
      const isActive = i === index;
      const opacity = index === -1 || isActive ? 1 : EDITORIAL_MENU_MOTION.siblingDim;
      gsap.to(link, {
        opacity,
        duration: reduced ? 0.001 : 0.2,
        ease: 'power2.out',
        overwrite: 'auto',
      });
      const label = this.labels[i];
      if (label) {
        gsap.to(label, {
          x: isActive && !reduced ? EDITORIAL_MENU_MOTION.linkShift : 0,
          duration: shiftVars.duration,
          ease: shiftVars.ease,
          overwrite: 'auto',
        });
      }
    });
  }

  /* ---------------------------------------------------------------- *
   * Events
   * ---------------------------------------------------------------- */

  private activate(node: HTMLElement): void {
    const item = this.items.find((entry) => entry.id === node.dataset.id);
    if (!item) return;
    playTick();
    this.closeDown('navigate');
    this.dispatchEvent(
      new CustomEvent('fx-navigate', {
        detail: { id: item.id, item },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onCloseClick = (): void => {
    this.closeDown('close');
  };

  private onTriggerClick = (event: Event): void => {
    const path = event
      .composedPath()
      .filter((node): node is Node => node instanceof Node);
    // Ignore clicks that land inside the dialog itself.
    if (path.includes(this.dialog)) return;
    this.show();
  };

  private onNavClick = (event: MouseEvent): void => {
    const node = event
      .composedPath()
      .find(
        (target): target is HTMLElement =>
          target instanceof HTMLElement && target.classList.contains('item'),
      );
    if (!node) return;
    event.preventDefault();
    this.activate(node);
  };

  private onNavPointerOver = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    const node = event
      .composedPath()
      .find(
        (target): target is HTMLElement =>
          target instanceof HTMLElement && target.classList.contains('item'),
      );
    if (!node) return;
    const index = this.links.indexOf(node);
    if (index >= 0 && index !== this.activeIndex) {
      this.activeIndex = index;
      this.setSiblingDim(true, index);
    }
  };

  private onNavPointerLeave = (): void => {
    // Restore resting opacity for all links when the pointer leaves the list.
    this.setSiblingDim(true, -1);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.setActive(this.step(this.activeIndex, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.setActive(this.step(this.activeIndex, -1));
        break;
      case 'Home':
        event.preventDefault();
        this.setActive(this.firstIndex());
        break;
      case 'End':
        event.preventDefault();
        this.setActive(this.links.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        this.closeDown('escape');
        break;
      default:
        break;
    }
  };

  private onCancel = (event: Event): void => {
    event.preventDefault();
    this.closeDown('escape');
  };

  private onBackdropClick = (event: MouseEvent): void => {
    if (event.target === this.dialog) this.closeDown('backdrop');
  };

  private onNativeClose = (): void => {
    if (this.isOpenState && !this.closing) {
      this.isOpenState = false;
      if (this.hasAttribute('open')) this.removeAttribute('open');
    }
  };

  disconnectedCallback(): void {
    gsap.killTweensOf([this.curtain, ...this.links, ...this.labels]);
  }
}

if (!customElements.get('fx-editorial-menu')) {
  customElements.define('fx-editorial-menu', FxEditorialMenu);
}
