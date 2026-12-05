import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-icon';
import { playTick } from '../tokens/audio';
import { duration, prefersReducedMotion } from '../tokens/motion';
import {
  BUTTON_GROUP_MOTION,
  BUTTON_GROUP_RAISE_Z,
  buttonGroupPressVars,
} from '../tokens/motion-3x';

type Orientation = 'horizontal' | 'vertical';
type Size = 'sm' | 'md' | 'lg';
type Selection = 'none' | 'single' | 'multiple';

interface GroupItem {
  value: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

const SIZES: readonly Size[] = ['sm', 'md', 'lg'];
const SELECTIONS: readonly Selection[] = ['none', 'single', 'multiple'];
const ORIENTATIONS: readonly Orientation[] = ['horizontal', 'vertical'];

const parseItems = (raw: string | null): GroupItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): GroupItem[] => {
      if (typeof entry === 'string') return [{ value: entry, label: entry }];
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<GroupItem>;
      if (typeof candidate.value !== 'string') return [];
      return [
        {
          value: candidate.value,
          label: typeof candidate.label === 'string' ? candidate.label : candidate.value,
          icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
          disabled: candidate.disabled === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

const parseValues = (raw: string | null): string[] =>
  (raw ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
    --_radius: var(--fx-radius-md, 10px);
    --_z: 0;
  }

  :host([hidden]) { display: none; }

  .group {
    display: inline-flex;
    flex-direction: row;
    align-items: stretch;
    max-width: 100%;
    isolation: isolate;
  }

  :host([orientation="vertical"]) .group {
    flex-direction: column;
  }

  .gen {
    display: contents;
  }

  .item,
  ::slotted(button) {
    position: relative;
    z-index: var(--_z, 0);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex: none;
    box-sizing: border-box;
    height: 36px;
    padding: 0 14px;
    border: 1px solid var(--fx-border-strong);
    border-radius: 0;
    background: var(--fx-surface-elevated);
    color: var(--fx-ink-muted);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1;
    white-space: nowrap;
    user-select: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    will-change: transform;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      color 160ms ease;
  }

  :host([size="sm"]) .item,
  :host([size="sm"]) ::slotted(button) {
    height: 30px;
    padding: 0 10px;
    font-size: var(--fx-text-xs, 0.6875rem);
  }

  :host([size="lg"]) .item,
  :host([size="lg"]) ::slotted(button) {
    height: 44px;
    padding: 0 18px;
    font-size: var(--fx-text-md, 0.9375rem);
  }

  .item:hover:not(:disabled),
  ::slotted(button:hover:not(:disabled)) {
    background: var(--fx-surface-hover);
    color: var(--fx-ink);
  }

  .item:focus-visible,
  ::slotted(button:focus-visible) {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .item[data-selected],
  ::slotted(button[data-selected]) {
    color: var(--fx-accent);
    background: color-mix(
      in srgb,
      var(--fx-accent) calc(${BUTTON_GROUP_MOTION.activeFill} * 100%),
      var(--fx-surface-elevated)
    );
    border-color: color-mix(in srgb, var(--fx-accent) 40%, var(--fx-border-strong));
  }

  /* Detached: each item floats with a gap and its own rounding. */
  :host([attached="false"]) .group {
    gap: 6px;
  }

  :host([attached="false"]) .item,
  :host([attached="false"]) ::slotted(button) {
    border-radius: var(--_radius);
    margin: 0;
  }

  :host([disabled]) .item,
  :host([disabled]) ::slotted(button) {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .glyph {
    flex: none;
    color: currentColor;
  }

  .label {
    display: inline-flex;
    align-items: center;
  }

  @media (prefers-reduced-motion: reduce) {
    .item,
    ::slotted(button) {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <div class="group" part="group" role="group">
    <div class="gen" part="items"></div>
    <slot></slot>
  </div>
`;

export class FxButtonGroup extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['orientation', 'size', 'selection', 'value', 'attached', 'disabled', 'items'];
  }

  private groupEl!: HTMLDivElement;
  private genEl!: HTMLDivElement;
  private items: HTMLElement[] = [];
  private locked = new Set<HTMLElement>();
  private lastItemsRaw: string | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.groupEl = this.query<HTMLDivElement>('.group');
    this.genEl = this.query<HTMLDivElement>('.gen');

    this.groupEl.addEventListener('click', this.onClick);
    this.groupEl.addEventListener('keydown', this.onKeyDown);
    this.groupEl.addEventListener('pointerover', this.onPointerOver);
    this.groupEl.addEventListener('pointerout', this.onPointerOut);
    this.groupEl.addEventListener('focusin', this.onFocusIn);
    this.groupEl.addEventListener('focusout', this.onFocusOut);

    this.root.querySelector('slot')?.addEventListener('slotchange', () => this.sync());
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    this.setAttribute('value', next);
  }

  public get values(): string[] {
    return parseValues(this.getAttribute('value'));
  }

  private safeOrientation(): Orientation {
    const raw = this.getAttribute('orientation');
    return ORIENTATIONS.includes(raw as Orientation) ? (raw as Orientation) : 'horizontal';
  }

  private safeSize(): Size {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as Size) ? (raw as Size) : 'md';
  }

  private safeSelection(): Selection {
    const raw = this.getAttribute('selection');
    return SELECTIONS.includes(raw as Selection) ? (raw as Selection) : 'none';
  }

  private isAttached(): boolean {
    return this.getAttribute('attached') !== 'false';
  }

  private rebuildGenerated(): void {
    const raw = this.getAttribute('items');
    if (raw === this.lastItemsRaw) return;
    this.lastItemsRaw = raw;

    this.genEl.replaceChildren();
    this.locked.clear();
    for (const item of parseItems(raw)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'item';
      button.setAttribute('part', 'item');
      button.dataset.value = item.value;
      if (item.disabled) {
        button.disabled = true;
        this.locked.add(button);
      }

      if (item.icon) {
        const glyph = document.createElement('fx-icon');
        glyph.className = 'glyph';
        glyph.setAttribute('name', item.icon);
        glyph.setAttribute('size', 'sm');
        button.append(glyph);
      }
      if (item.label) {
        const label = document.createElement('span');
        label.className = 'label';
        label.textContent = item.label;
        button.append(label);
      }

      this.genEl.append(button);
    }
  }

  private collectItems(): HTMLElement[] {
    const generated = Array.from(this.genEl.querySelectorAll<HTMLButtonElement>('.item'));
    const slotted = Array.from(this.querySelectorAll<HTMLButtonElement>(':scope > button'));
    // Snapshot a slotted button as "locked disabled" only when it ships disabled
    // on its own — i.e. while the host flag is off. Otherwise the host `disabled`
    // flag would permanently freeze whatever it happened to disable.
    if (!this.flag('disabled')) {
      for (const button of slotted) {
        if (button.disabled) this.locked.add(button);
      }
    }
    return [...generated, ...slotted];
  }

  protected sync(): void {
    if (!this.groupEl) return;

    this.rebuildGenerated();
    this.items = this.collectItems();

    const orientation = this.safeOrientation();
    if (this.getAttribute('orientation') !== orientation) {
      setAttr(this, 'orientation', orientation);
    }
    const size = this.safeSize();
    if (this.getAttribute('size') !== size) setAttr(this, 'size', size);
    const selection = this.safeSelection();
    if (this.getAttribute('selection') !== selection) {
      setAttr(this, 'selection', selection);
    }

    this.groupEl.setAttribute('aria-disabled', String(this.flag('disabled')));
    this.applyGeometry(orientation);
    this.applyState(selection);
  }

  /** Collapse inner borders and round only the outer corners of the run. */
  private applyGeometry(orientation: Orientation): void {
    const count = this.items.length;
    const attached = this.isAttached();
    const radius = 'var(--_radius)';
    const vertical = orientation === 'vertical';

    this.items.forEach((item, index) => {
      const first = index === 0;
      const last = index === count - 1;
      const only = count === 1;

      let radiusRule = '0';
      if (only) {
        radiusRule = radius;
      } else if (first) {
        radiusRule = vertical ? `${radius} ${radius} 0 0` : `${radius} 0 0 ${radius}`;
      } else if (last) {
        radiusRule = vertical ? `0 0 ${radius} ${radius}` : `0 ${radius} ${radius} 0`;
      }

      item.style.borderRadius = radiusRule;
      if (attached && index > 0) {
        item.style.marginLeft = vertical ? '0' : '-1px';
        item.style.marginTop = vertical ? '-1px' : '0';
      } else {
        item.style.marginLeft = '0';
        item.style.marginTop = '0';
      }
    });
  }

  private applyState(selection: Selection): void {
    const values = new Set(parseValues(this.getAttribute('value')));
    const roving = selection !== 'none';
    const disabled = this.flag('disabled');

    let firstEnabled = -1;

    this.items.forEach((item, index) => {
      const itemValue = item.dataset.value ?? '';
      const selected = values.has(itemValue);
      item.toggleAttribute('data-selected', selected);

      // A slotted button that shipped with `disabled` stays disabled; the host
      // `disabled` flag forces every item disabled regardless.
      if (item instanceof HTMLButtonElement) {
        item.disabled = disabled || this.locked.has(item);
      }

      if (roving) item.setAttribute('aria-pressed', String(selected));
      else item.removeAttribute('aria-pressed');

      if (firstEnabled < 0 && !this.isItemDisabled(item)) firstEnabled = index;
    });

    if (!roving) {
      for (const item of this.items) item.removeAttribute('tabindex');
      return;
    }

    // Roving tabindex: one tab stop. Prefer the first selected enabled item.
    let tabbable = this.items.findIndex(
      (item) => values.has(item.dataset.value ?? '') && !this.isItemDisabled(item),
    );
    if (tabbable < 0) tabbable = firstEnabled >= 0 ? firstEnabled : 0;

    this.items.forEach((item, index) => {
      item.tabIndex = index === tabbable ? 0 : -1;
    });
  }

  private isItemDisabled(item: HTMLElement): boolean {
    return item.hasAttribute('disabled') || (item as HTMLButtonElement).disabled === true;
  }

  private itemFromEvent(event: Event): HTMLElement | null {
    const target = event.target as HTMLElement | null;
    const node = target?.closest<HTMLElement>('.item, button');
    if (node && this.items.includes(node)) return node;
    return null;
  }

  private toggle(item: HTMLElement): void {
    if (this.flag('disabled') || this.isItemDisabled(item)) return;

    const selection = this.safeSelection();
    if (selection === 'none') return;

    const value = item.dataset.value ?? '';
    if (!value) return;

    const current = parseValues(this.getAttribute('value'));
    let next: string[];

    if (selection === 'single') {
      next = [value];
    } else {
      next = current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value];
    }

    setAttr(this, 'value', next.join(','));

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: selection === 'single' ? next[0] ?? '' : next.join(','), values: next },
        bubbles: true,
        composed: true,
      }),
    );

    playTick();
    this.press(item);
  }

  private press(item: HTMLElement): void {
    gsap.killTweensOf(item);
    if (prefersReducedMotion()) {
      gsap.fromTo(
        item,
        { scale: 1 },
        {
          scale: BUTTON_GROUP_MOTION.pressScale,
          duration: duration('instant'),
          yoyo: true,
          repeat: 1,
          ease: 'none',
          onComplete: () => gsap.set(item, { scale: 1 }),
        },
      );
      return;
    }
    const vars = buttonGroupPressVars();
    gsap
      .timeline({ defaults: { overwrite: 'auto' } })
      .to(item, {
        scale: BUTTON_GROUP_MOTION.pressScale,
        duration: BUTTON_GROUP_MOTION.pressDip,
        ease: 'power2.out',
      })
      .to(item, { scale: 1, duration: vars.duration, ease: vars.ease });
  }

  private step(from: number, delta: number): number {
    const count = this.items.length;
    if (count === 0) return -1;
    let index = from;
    for (let i = 0; i < count; i += 1) {
      index = (index + delta + count) % count;
      if (!this.isItemDisabled(this.items[index])) return index;
    }
    return from;
  }

  private focusItem(index: number, select: boolean): void {
    const item = this.items[index];
    if (!item) return;
    item.focus();
    if (select) this.toggle(item);
  }

  private onClick = (event: MouseEvent): void => {
    const item = this.itemFromEvent(event);
    if (!item) return;
    if (this.safeSelection() === 'none') {
      // Action cluster: still play the tactile press, but nothing to select.
      if (!this.flag('disabled') && !this.isItemDisabled(item)) {
        playTick();
        this.press(item);
      }
      return;
    }
    this.toggle(item);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.safeSelection() === 'none') return;
    const count = this.items.length;
    if (count === 0) return;

    const focused = this.items.findIndex((item) => item === event.target || item === this.root.activeElement);
    const current = focused >= 0 ? focused : 0;
    const vertical = this.safeOrientation() === 'vertical';

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': {
        if (vertical && event.key === 'ArrowRight') return;
        if (!vertical && event.key === 'ArrowDown') return;
        event.preventDefault();
        this.focusItem(this.step(current, 1), this.safeSelection() === 'single');
        break;
      }
      case 'ArrowLeft':
      case 'ArrowUp': {
        if (vertical && event.key === 'ArrowLeft') return;
        if (!vertical && event.key === 'ArrowUp') return;
        event.preventDefault();
        this.focusItem(this.step(current, -1), this.safeSelection() === 'single');
        break;
      }
      case 'Home':
        event.preventDefault();
        this.focusItem(this.step(-1, 1), this.safeSelection() === 'single');
        break;
      case 'End':
        event.preventDefault();
        this.focusItem(this.step(0, -1), this.safeSelection() === 'single');
        break;
      default:
        break;
    }
  };

  private onPointerOver = (event: PointerEvent): void => {
    const item = this.itemFromEvent(event);
    if (item) item.style.zIndex = String(BUTTON_GROUP_RAISE_Z);
  };

  private onPointerOut = (event: PointerEvent): void => {
    const item = this.itemFromEvent(event);
    if (item) item.style.zIndex = '';
  };

  private onFocusIn = (event: FocusEvent): void => {
    const item = this.itemFromEvent(event);
    if (item) item.style.zIndex = String(BUTTON_GROUP_RAISE_Z);
  };

  private onFocusOut = (event: FocusEvent): void => {
    const item = this.itemFromEvent(event);
    if (item) item.style.zIndex = '';
  };

  disconnectedCallback(): void {
    for (const item of this.items) gsap.killTweensOf(item);
  }
}

if (!customElements.get('fx-button-group')) {
  customElements.define('fx-button-group', FxButtonGroup);
}
