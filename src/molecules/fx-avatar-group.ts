import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-avatar';
import { prefersReducedMotion } from '../tokens/motion';
import { AVATAR_GROUP_MOTION, avatarGroupMoveVars } from '../tokens/motion-3x';

type Size = 'xs' | 'sm' | 'md' | 'lg';

interface AvatarItem {
  name: string;
  src?: string;
  alt?: string;
}

const SIZES: readonly Size[] = ['xs', 'sm', 'md', 'lg'];

const parseItems = (raw: string | null): AvatarItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): AvatarItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<AvatarItem>;
      if (typeof candidate.name !== 'string') return [];
      return [
        {
          name: candidate.name,
          src: typeof candidate.src === 'string' ? candidate.src : undefined,
          alt: typeof candidate.alt === 'string' ? candidate.alt : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_overlap: -12px;
    --_size: 40px;
    --_ring: 2px;

    display: inline-flex;
    max-width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) { display: none; }

  :host([size="xs"]) { --_size: 24px; --_overlap: -8px; --_ring: 1.5px; }
  :host([size="sm"]) { --_size: 32px; --_overlap: -10px; --_ring: 2px; }
  :host([size="md"]) { --_size: 40px; --_overlap: -12px; --_ring: 2px; }
  :host([size="lg"]) { --_size: 52px; --_overlap: -14px; --_ring: 2.5px; }

  .stack {
    display: inline-flex;
    flex-direction: row;
    align-items: center;
    padding-left: calc(var(--_overlap) * -1);
  }

  /* Generated avatars are wrapped in a ring cell inside the shadow tree. */
  .cell {
    position: relative;
    display: inline-flex;
    flex: none;
    width: var(--_size);
    height: var(--_size);
    margin-left: var(--_overlap);
    border-radius: var(--fx-radius-pill, 999px);
    box-shadow: 0 0 0 var(--_ring) var(--fx-surface);
    will-change: transform;
    z-index: 1;
  }

  .cell:hover,
  .cell:focus-within {
    z-index: 9;
  }

  .cell fx-avatar {
    width: var(--_size);
    height: var(--_size);
    pointer-events: none;
  }

  /* Slotted avatars keep their light DOM position and are styled in place. */
  ::slotted(fx-avatar) {
    position: relative;
    display: inline-flex;
    flex: none;
    margin-left: var(--_overlap);
    border-radius: var(--fx-radius-pill, 999px);
    box-shadow: 0 0 0 var(--_ring) var(--fx-surface);
    will-change: transform;
    z-index: 1;
  }

  ::slotted(fx-avatar):hover {
    z-index: 9;
  }

  .overflow {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--_size);
    height: var(--_size);
    margin-left: var(--_overlap);
    padding: 0;
    border: 0;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink-muted);
    box-shadow: 0 0 0 var(--_ring) var(--fx-surface);
    font: inherit;
    font-size: calc(var(--_size) * 0.32);
    font-weight: var(--fx-weight-semibold, 600);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: -0.01em;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 150ms ease, color 150ms ease;
    z-index: 1;
  }

  .overflow:hover {
    background: var(--fx-surface-hover);
    color: var(--fx-ink);
  }

  .overflow:focus-visible {
    outline: none;
    box-shadow: 0 0 0 var(--_ring) var(--fx-surface), var(--fx-ring);
  }

  .overflow[hidden] { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .overflow { transition-duration: 0.001ms; }
  }
`;

const content = `
  <div class="stack" part="stack">
    <div class="gen" part="items"></div>
    <slot></slot>
    <button class="overflow" part="overflow" type="button" hidden></button>
  </div>
`;

export class FxAvatarGroup extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['items', 'max', 'size', 'interactive'];
  }

  private stackEl!: HTMLDivElement;
  private genEl!: HTMLDivElement;
  private overflowEl!: HTMLButtonElement;
  /** Nodes that receive the lift / fan transform (cells or slotted avatars). */
  private nodes: HTMLElement[] = [];
  private lastItemsRaw: string | null = null;
  private lastMax = -1;
  private lastSize: Size | null = null;
  private shownCount = 0;
  private totalCount = 0;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.stackEl = this.query<HTMLDivElement>('.stack');
    this.genEl = this.query<HTMLDivElement>('.gen');
    this.overflowEl = this.query<HTMLButtonElement>('.overflow');

    this.overflowEl.addEventListener('click', this.onOverflowClick);
    this.root.querySelector('slot')?.addEventListener('slotchange', () => this.sync());
  }

  private safeSize(): Size {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as Size) ? (raw as Size) : 'md';
  }

  private maxValue(): number {
    const raw = Number.parseInt(this.getAttribute('max') ?? '', 10);
    return Number.isFinite(raw) && raw > 0 ? raw : 4;
  }

  private isInteractive(): boolean {
    return this.getAttribute('interactive') !== 'false';
  }

  private slottedAvatars(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(':scope > fx-avatar'));
  }

  private setSizeOn(node: HTMLElement, size: Size): void {
    setAttr(node, 'size', size);
  }

  private detachListeners(): void {
    for (const node of this.nodes) {
      node.removeEventListener('pointerenter', this.onNodeEnter);
      node.removeEventListener('pointerleave', this.onNodeLeave);
    }
  }

  private attachListeners(): void {
    for (const node of this.nodes) {
      node.addEventListener('pointerenter', this.onNodeEnter);
      node.addEventListener('pointerleave', this.onNodeLeave);
    }
  }

  protected sync(): void {
    if (!this.stackEl) return;

    const size = this.safeSize();
    if (this.getAttribute('size') !== size) setAttr(this, 'size', size);

    this.build(size, this.maxValue());
  }

  private build(size: Size, max: number): void {
    const raw = this.getAttribute('items');

    if (raw === this.lastItemsRaw && max === this.lastMax && size === this.lastSize) {
      // Nothing structural changed; still refresh overflow in case attrs moved.
      this.updateOverflow();
      return;
    }
    this.lastItemsRaw = raw;
    this.lastMax = max;
    this.lastSize = size;

    this.detachListeners();
    this.genEl.replaceChildren();
    this.nodes = [];

    const items = parseItems(raw);

    if (items.length > 0) {
      for (const avatar of this.slottedAvatars()) avatar.hidden = true;
      const shown = items.slice(0, max);
      shown.forEach((item) => {
        const cell = document.createElement('span');
        cell.className = 'cell';
        cell.setAttribute('part', 'cell');
        cell.dataset.generated = '';

        const avatar = document.createElement('fx-avatar');
        avatar.setAttribute('name', item.name);
        avatar.setAttribute('size', size);
        if (item.src) avatar.setAttribute('src', item.src);
        if (item.alt) avatar.setAttribute('alt', item.alt);
        cell.append(avatar);

        this.genEl.append(cell);
        this.nodes.push(cell);
      });
      this.shownCount = shown.length;
      this.totalCount = items.length;
    } else {
      // Project slotted avatars in place; cap at `max`.
      const slotted = this.slottedAvatars();
      slotted.forEach((avatar, index) => {
        const visible = index < max;
        avatar.hidden = !visible;
        this.setSizeOn(avatar, size);
        if (visible) this.nodes.push(avatar);
      });
      this.shownCount = Math.min(slotted.length, max);
      this.totalCount = slotted.length;
    }

    this.attachListeners();
    this.updateOverflow();
  }

  private updateOverflow(): void {
    const remaining = Math.max(0, this.totalCount - this.shownCount);
    this.overflowEl.hidden = remaining <= 0;
    this.overflowEl.textContent = `+${remaining}`;
    this.overflowEl.setAttribute('aria-label', `${remaining} more`);
  }

  private onOverflowClick = (): void => {
    const count = Math.max(0, this.totalCount - this.shownCount);
    this.dispatchEvent(
      new CustomEvent('fx-overflow-click', {
        detail: { count },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onNodeEnter = (event: Event): void => {
    if (!this.isInteractive()) return;
    const target = event.currentTarget as HTMLElement | null;
    if (target) this.fan(target);
  };

  private onNodeLeave = (): void => {
    if (!this.isInteractive()) return;
    this.settle();
  };

  /** Lift the hovered node and fan its neighbours outward a few px. */
  private fan(hovered: HTMLElement): void {
    if (prefersReducedMotion()) return;
    const vars = avatarGroupMoveVars();
    const index = this.nodes.indexOf(hovered);

    for (const [i, node] of this.nodes.entries()) {
      if (node === hovered) {
        gsap.to(node, {
          y: AVATAR_GROUP_MOTION.lift,
          x: 0,
          zIndex: AVATAR_GROUP_MOTION.raiseZ,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
        });
        continue;
      }
      // Neighbours to the left drift left, to the right drift right.
      const direction = i < index ? -1 : 1;
      gsap.to(node, {
        y: 0,
        x: direction * AVATAR_GROUP_MOTION.fan,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      });
    }
  }

  private settle(): void {
    if (prefersReducedMotion()) return;
    const vars = avatarGroupMoveVars();
    for (const node of this.nodes) {
      gsap.to(node, {
        y: 0,
        x: 0,
        zIndex: 1,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      });
    }
  }

  disconnectedCallback(): void {
    for (const node of this.nodes) gsap.killTweensOf(node);
  }
}

if (!customElements.get('fx-avatar-group')) {
  customElements.define('fx-avatar-group', FxAvatarGroup);
}
