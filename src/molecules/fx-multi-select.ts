import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid, setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  MULTI_SELECT_MOTION,
  multiSelectExitVars,
  multiSelectRevealVars,
} from '../tokens/motion-3y';
import '../atoms/fx-badge';
import '../atoms/fx-chip';
import '../atoms/fx-icon';

interface MultiSelectOption {
  value: string;
  label: string;
  description?: string;
  group?: string;
  disabled?: boolean;
}

const parseOptions = (raw: string | null): MultiSelectOption[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): MultiSelectOption[] => {
      if (typeof entry === 'string') return [{ value: entry, label: entry }];
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<MultiSelectOption>;
      if (typeof candidate.value !== 'string' || typeof candidate.label !== 'string') return [];
      return [
        {
          value: candidate.value,
          label: candidate.label,
          description:
            typeof candidate.description === 'string' ? candidate.description : undefined,
          group: typeof candidate.group === 'string' ? candidate.group : undefined,
          disabled: candidate.disabled === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

const parseValues = (raw: string | null): string[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is string => typeof entry === 'string');
  } catch {
    return [];
  }
};

const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
    ? CSS.supports('top: anchor(bottom)') && CSS.supports('position-anchor: --x')
    : false;

const styles = `
  :host {
    display: block;
    width: 100%;
    max-width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted, #8a8f98);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .label:empty {
    display: none;
  }

  .trigger {
    anchor-name: --fx-multi-select-anchor;
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 38px;
    padding: 5px 10px 5px 12px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      border-color 160ms ease,
      box-shadow 160ms ease,
      background-color 160ms ease;
  }

  .trigger:hover:not(:disabled) {
    background: var(--fx-surface-hover, #1a1c20);
  }

  .trigger:focus-visible {
    outline: none;
    border-color: var(--fx-accent, #5e6ad2);
    box-shadow: var(--fx-ring);
  }

  .trigger[aria-expanded="true"],
  .trigger[data-focused] {
    border-color: var(--fx-accent, #5e6ad2);
  }

  .trigger:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .chips fx-chip {
    max-width: 150px;
  }

  .placeholder {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .placeholder[hidden] {
    display: none;
  }

  .summary {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .summary[hidden] {
    display: none;
  }

  .chevron {
    flex: none;
    width: 12px;
    height: 12px;
    margin-left: auto;
    transition: transform 180ms ease;
  }

  .chevron path {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .trigger[aria-expanded="true"] .chevron {
    transform: rotate(180deg);
  }

  /* Top-layer panel. Popover API lifts it clear of any overflow ancestor. The
     base rule stays display:none so the UA's closed popover state is never
     overridden; the flex column only applies once the popover is open. */
  .menu {
    position: fixed;
    inset: auto;
    margin: 0;
    display: none;
    flex-direction: column;
    min-width: 260px;
    max-height: min(360px, 70vh);
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    transform-origin: top center;
    will-change: transform, opacity;
    overscroll-behavior: contain;
  }

  .menu:popover-open,
  .menu[data-open] {
    display: flex;
  }

  .menu::backdrop {
    background: transparent;
  }

  .menu[data-placement="top"] {
    transform-origin: bottom center;
  }

  @supports (top: anchor(bottom)) {
    .menu {
      position-anchor: --fx-multi-select-anchor;
      top: anchor(bottom);
      left: anchor(left);
      width: anchor-size(width);
      margin-block-start: 6px;
      position-try-fallbacks: flip-block;
    }

    .menu[data-placement="top"] {
      top: auto;
      bottom: anchor(top);
      margin-block-start: 0;
      margin-block-end: 6px;
    }
  }

  .search-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-bottom: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  .search-row[hidden] {
    display: none;
  }

  .search-row fx-icon {
    color: var(--fx-ink-muted, #8a8f98);
  }

  .search {
    flex: 1;
    min-width: 0;
    height: 24px;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--fx-ink, #f7f8f8);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    caret-color: var(--fx-accent);
  }

  .search::placeholder {
    color: var(--fx-ink-muted, #8a8f98);
    opacity: 0.8;
  }

  .listbox {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 4px;
    overscroll-behavior: contain;
  }

  .listbox:focus-visible {
    outline: none;
  }

  .group-label {
    padding: 8px 10px 3px;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
    color: var(--fx-ink-muted, #8a8f98);
    user-select: none;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 10px;
    border-radius: var(--fx-radius-sm, 6px);
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    user-select: none;
  }

  .option[data-active] {
    background: var(--fx-surface-hover, #1a1c20);
  }

  .option[aria-selected="true"] {
    color: var(--fx-accent, #5e6ad2);
  }

  .option[aria-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .option-body {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
    min-width: 0;
  }

  .option-label {
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.3;
  }

  .option-description {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted, #8a8f98);
    line-height: 1.35;
  }

  .option-check {
    flex: none;
    width: 14px;
    height: 14px;
    display: grid;
    place-items: center;
    border-radius: var(--fx-radius-sm, 6px);
    box-shadow: inset 0 0 0 1.5px var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    color: var(--fx-on-accent, #fff);
    transition: background-color 140ms ease, box-shadow 140ms ease;
  }

  .option[aria-selected="true"] .option-check {
    background: var(--fx-accent, #5e6ad2);
    box-shadow: none;
  }

  .option-check svg {
    width: 10px;
    height: 10px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0;
  }

  .option[aria-selected="true"] .option-check svg {
    opacity: 1;
  }

  .empty {
    padding: 14px 10px;
    color: var(--fx-ink-muted, #8a8f98);
    font-size: var(--fx-text-xs, 0.6875rem);
    text-align: center;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 8px;
    border-top: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  .footer-btn {
    padding: 6px 10px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted, #8a8f98);
    font: inherit;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .footer-btn:hover:not(:disabled) {
    background: var(--fx-surface-hover, #1a1c20);
    color: var(--fx-ink, #f7f8f8);
  }

  .footer-btn:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
    color: var(--fx-ink, #f7f8f8);
  }

  .footer-btn[data-danger]:hover:not(:disabled) {
    color: var(--fx-danger, #e5484d);
  }

  .footer-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron,
    .trigger,
    .footer-btn,
    .option-check {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <div class="field" part="field">
    <span class="label" part="label"></span>
    <button class="trigger" part="trigger" type="button" aria-haspopup="listbox" aria-expanded="false">
      <span class="chips" part="chips"></span>
      <span class="placeholder" part="placeholder"></span>
      <svg class="chevron" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path d="M2.5 4.5 6 8l3.5-3.5" />
      </svg>
    </button>
  </div>
  <div class="menu" part="menu" popover="auto">
    <div class="search-row" part="search-row">
      <fx-icon name="search" size="sm" aria-hidden="true"></fx-icon>
      <input class="search" part="search" type="text" autocomplete="off" spellcheck="false" aria-label="Filter options" />
    </div>
    <div class="listbox" part="listbox" role="listbox" aria-multiselectable="true" tabindex="-1"></div>
    <div class="footer" part="footer">
      <button class="footer-btn select-all" type="button">Select all</button>
      <button class="footer-btn reset" type="button" data-danger>Reset</button>
    </div>
  </div>
`;

const CHECK_ICON = `
  <span class="option-check" aria-hidden="true">
    <svg viewBox="0 0 12 12" focusable="false"><path d="M2.5 6.4 4.8 8.9 9.5 3.5" /></svg>
  </span>
`;

export class FxMultiSelect extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'label',
      'placeholder',
      'options',
      'values',
      'max-chips',
      'searchable',
      'disabled',
    ];
  }

  private labelEl!: HTMLSpanElement;
  private trigger!: HTMLButtonElement;
  private chips!: HTMLSpanElement;
  private placeholderEl!: HTMLSpanElement;
  private menu!: HTMLDivElement;
  private searchRow!: HTMLDivElement;
  private search!: HTMLInputElement;
  private listbox!: HTMLDivElement;
  private selectAllButton!: HTMLButtonElement;
  private resetButton!: HTMLButtonElement;

  private options: MultiSelectOption[] = [];
  private values: string[] = [];
  private visible: MultiSelectOption[] = [];
  private optionNodes: HTMLDivElement[] = [];
  private open = false;
  private activeIndex = -1;
  private filter = '';
  private readonly uid = nextUid('fx-multi-select');

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.trigger = this.query<HTMLButtonElement>('.trigger');
    this.chips = this.query<HTMLSpanElement>('.chips');
    this.placeholderEl = this.query<HTMLSpanElement>('.placeholder');
    this.menu = this.query<HTMLDivElement>('.menu');
    this.searchRow = this.query<HTMLDivElement>('.search-row');
    this.search = this.query<HTMLInputElement>('.search');
    this.listbox = this.query<HTMLDivElement>('.listbox');
    this.selectAllButton = this.query<HTMLButtonElement>('.select-all');
    this.resetButton = this.query<HTMLButtonElement>('.reset');

    this.menu.id = `${this.uid}-popover`;
    this.listbox.id = `${this.uid}-listbox`;
    this.labelEl.id = `${this.uid}-label`;
    this.search.setAttribute('aria-controls', this.listbox.id);

    this.trigger.addEventListener('click', this.onTriggerClick);
    this.trigger.addEventListener('keydown', this.onTriggerKeyDown);
    this.search.addEventListener('input', this.onSearchInput);
    this.search.addEventListener('keydown', this.onKeyDown);
    this.listbox.addEventListener('keydown', this.onKeyDown);
    this.listbox.addEventListener('pointermove', this.onListPointerMove);
    this.listbox.addEventListener('click', this.onListClick);
    this.listbox.addEventListener('pointerdown', this.onListPointerDown);
    this.selectAllButton.addEventListener('click', this.onSelectAll);
    this.resetButton.addEventListener('click', this.onReset);
    this.menu.addEventListener('toggle', this.onToggle);
  }

  public get valuesList(): string[] {
    return [...this.values];
  }

  public set valuesList(next: string[]) {
    setAttr(this, 'values', JSON.stringify(next));
  }

  public get isOpen(): boolean {
    return this.open;
  }

  private maxChips(): number {
    const raw = Number(this.getAttribute('max-chips'));
    return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 3;
  }

  private searchable(): boolean {
    return !this.hasAttribute('searchable') || this.getAttribute('searchable') !== 'false';
  }

  private selectedOptions(): MultiSelectOption[] {
    return this.options.filter((option) => this.values.includes(option.value));
  }

  protected sync(): void {
    if (!this.trigger) return;

    const label = this.getAttribute('label') ?? '';
    const disabled = this.flag('disabled');
    const searchable = this.searchable();

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;
    if (label) this.trigger.setAttribute('aria-labelledby', this.labelEl.id);
    else this.trigger.removeAttribute('aria-labelledby');

    this.options = parseOptions(this.getAttribute('options'));
    this.values = parseValues(this.getAttribute('values'));

    this.trigger.disabled = disabled;
    this.trigger.setAttribute('aria-expanded', String(this.open));
    this.searchRow.hidden = !searchable;

    this.renderChips();

    if (this.open) this.renderOptions();
  }

  private renderChips(): void {
    const selected = this.selectedOptions();
    const placeholder = this.getAttribute('placeholder') ?? 'Select options...';
    const disabled = this.flag('disabled');

    this.chips.replaceChildren();

    if (selected.length === 0) {
      this.placeholderEl.hidden = false;
      this.placeholderEl.textContent = placeholder;
      return;
    }

    this.placeholderEl.hidden = true;

    const limit = this.maxChips();
    const shown = selected.slice(0, limit);
    const overflow = selected.length - shown.length;

    for (const option of shown) {
      const chip = document.createElement('fx-chip');
      chip.setAttribute('value', option.value);
      if (disabled) chip.setAttribute('disabled', '');
      chip.textContent = option.label;
      this.chips.append(chip);
    }

    if (overflow > 0) {
      const badge = document.createElement('fx-badge');
      badge.setAttribute('variant', 'accent');
      badge.textContent = `+${overflow}`;
      this.chips.append(badge);
    }
  }

  private renderOptions(): void {
    this.listbox.replaceChildren();
    this.optionNodes = [];
    this.visible = [];

    const filter = this.filter.trim().toLowerCase();
    this.visible = filter
      ? this.options.filter(
          (option) =>
            option.label.toLowerCase().includes(filter) ||
            (option.description ?? '').toLowerCase().includes(filter),
        )
      : this.options.slice();

    if (this.visible.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = filter ? 'No matching options' : 'No options';
      this.listbox.append(empty);
      this.clearActive();
      this.updateFooter();
      return;
    }

    const selected = new Set(this.values);
    let lastGroup: string | undefined;

    this.visible.forEach((option, index) => {
      if (option.group && option.group !== lastGroup) {
        const group = document.createElement('div');
        group.className = 'group-label';
        group.setAttribute('role', 'presentation');
        group.textContent = option.group;
        this.listbox.append(group);
      }
      lastGroup = option.group;

      const node = document.createElement('div');
      node.className = 'option';
      node.dataset.value = option.value;
      node.id = `${this.listbox.id}-option-${index}`;
      node.setAttribute('role', 'option');
      node.setAttribute('aria-selected', String(selected.has(option.value)));
      if (option.disabled) node.setAttribute('aria-disabled', 'true');

      const body = document.createElement('span');
      body.className = 'option-body';

      const label = document.createElement('span');
      label.className = 'option-label';
      label.textContent = option.label;
      body.append(label);

      if (option.description) {
        const description = document.createElement('span');
        description.className = 'option-description';
        description.textContent = option.description;
        body.append(description);
      }

      node.append(body);
      node.insertAdjacentHTML('beforeend', CHECK_ICON);

      this.listbox.append(node);
      this.optionNodes.push(node);
    });

    const firstSelected = this.visible.findIndex((option) => this.values.includes(option.value));
    this.setActive(firstSelected >= 0 ? firstSelected : this.firstEnabledIndex());
    this.updateFooter();
  }

  private updateFooter(): void {
    const disabled = this.flag('disabled');
    const candidates = this.visible.filter((option) => !option.disabled);
    const allSelected =
      candidates.length > 0 && candidates.every((option) => this.values.includes(option.value));

    this.selectAllButton.disabled = disabled || candidates.length === 0 || allSelected;
    this.selectAllButton.textContent = allSelected ? 'All selected' : 'Select all';
    this.resetButton.disabled = disabled || this.values.length === 0;
  }

  private enabledAt(index: number): boolean {
    const option = this.visible[index];
    return Boolean(option) && !option.disabled;
  }

  private firstEnabledIndex(): number {
    for (let i = 0; i < this.visible.length; i += 1) {
      if (this.enabledAt(i)) return i;
    }
    return -1;
  }

  private setActive(index: number): void {
    for (const node of this.optionNodes) node.removeAttribute('data-active');
    this.activeIndex = index;

    if (index < 0 || !this.enabledAt(index)) {
      this.removeActiveDescendant();
      return;
    }

    const node = this.optionNodes[index];
    node.setAttribute('data-active', '');
    this.setActiveDescendant(node.id);

    const top = node.offsetTop;
    const bottom = top + node.offsetHeight;
    if (top < this.listbox.scrollTop) this.listbox.scrollTop = top - 4;
    else if (bottom > this.listbox.scrollTop + this.listbox.clientHeight) {
      this.listbox.scrollTop = bottom - this.listbox.clientHeight + 4;
    }
  }

  private clearActive(): void {
    for (const node of this.optionNodes) node.removeAttribute('data-active');
    this.activeIndex = -1;
    this.removeActiveDescendant();
  }

  private setActiveDescendant(id: string): void {
    const target = this.searchable() ? this.search : this.listbox;
    target.setAttribute('aria-activedescendant', id);
  }

  private removeActiveDescendant(): void {
    this.search.removeAttribute('aria-activedescendant');
    this.listbox.removeAttribute('aria-activedescendant');
  }

  private moveActive(delta: number): void {
    const count = this.visible.length;
    if (count === 0) return;

    let index = this.activeIndex;
    for (let step = 0; step < count; step += 1) {
      index += delta;
      if (index < 0) index = count - 1;
      if (index >= count) index = 0;
      if (this.enabledAt(index)) {
        this.setActive(index);
        return;
      }
    }
  }

  private show(): void {
    if (this.open || this.flag('disabled')) return;
    this.open = true;
    this.filter = '';
    this.search.value = '';

    this.trigger.setAttribute('aria-expanded', 'true');

    gsap.killTweensOf([this.menu, ...this.optionNodes]);
    gsap.set(this.menu, { clearProps: 'opacity,transform,translate,scale,rotate' });
    this.menu.removeAttribute('data-open');

    this.renderOptions();
    this.syncActiveDescendantHost();

    if (typeof this.menu.showPopover === 'function') {
      try {
        if (!this.menu.matches(':popover-open')) this.menu.showPopover();
      } catch {
        this.menu.setAttribute('data-open', '');
      }
    } else {
      this.menu.setAttribute('data-open', '');
    }

    this.place();
    this.animateIn();

    if (this.searchable()) {
      this.search.focus({ preventScroll: true });
    } else {
      this.listbox.focus({ preventScroll: true });
    }

    playTick();
  }

  private syncActiveDescendantHost(): void {
    if (this.searchable()) {
      this.listbox.removeAttribute('aria-activedescendant');
      const active = this.optionNodes[this.activeIndex];
      if (active) this.search.setAttribute('aria-activedescendant', active.id);
      else this.search.removeAttribute('aria-activedescendant');
    }
  }

  private close(returnFocus = true): void {
    if (!this.open) return;
    this.open = false;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.clearActive();

    if (prefersReducedMotion()) {
      this.finishHide();
      if (returnFocus) this.trigger.focus();
      return;
    }

    const vars = multiSelectExitVars();
    gsap.killTweensOf([this.menu, ...this.optionNodes]);
    gsap.to(this.menu, {
      opacity: 0,
      y: MULTI_SELECT_MOTION.travel * 0.5,
      scaleY: 0.98,
      duration: vars.duration,
      ease: vars.ease,
      onComplete: () => {
        if (!this.open) this.finishHide();
        if (returnFocus && !this.open) this.trigger.focus();
      },
    });
  }

  private finishHide(): void {
    gsap.set(this.menu, { clearProps: 'all' });
    this.menu.removeAttribute('data-open');

    if (typeof this.menu.hidePopover === 'function' && this.menu.matches(':popover-open')) {
      try {
        this.menu.hidePopover();
      } catch {
        // Already dismissed by the UA.
      }
    }
  }

  private place(): void {
    if (supportsAnchorPositioning()) {
      this.menu.removeAttribute('style');
      return;
    }

    const rect = this.trigger.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 260), window.innerWidth - 12);
    const menuHeight = Math.min(this.menu.scrollHeight, 360);
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < menuHeight + 12 && rect.top > spaceBelow;

    this.menu.style.width = `${Math.round(width)}px`;
    this.menu.style.left = `${Math.round(Math.max(6, Math.min(rect.left, window.innerWidth - width - 6)))}px`;

    if (placeAbove) {
      this.menu.style.top = '';
      this.menu.style.bottom = `${Math.round(window.innerHeight - rect.top + 6)}px`;
      this.menu.dataset.placement = 'top';
    } else {
      this.menu.style.bottom = '';
      this.menu.style.top = `${Math.round(rect.bottom + 6)}px`;
      this.menu.dataset.placement = 'bottom';
    }
  }

  private animateIn(): void {
    if (prefersReducedMotion()) {
      gsap.set(this.menu, { opacity: 1, y: 0, scaleY: 1 });
      gsap.set(this.optionNodes, { opacity: 1, y: 0 });
      return;
    }

    const vars = multiSelectRevealVars();
    const upward = this.menu.dataset.placement === 'top';
    const offset = MULTI_SELECT_MOTION.travel * (upward ? -1 : 1);

    gsap.fromTo(
      this.menu,
      { opacity: 0, y: offset, scaleY: MULTI_SELECT_MOTION.scaleFrom },
      {
        opacity: 1,
        y: 0,
        scaleY: 1,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      },
    );

    if (this.optionNodes.length > 0) {
      gsap.fromTo(
        this.optionNodes,
        { opacity: 0, y: MULTI_SELECT_MOTION.travel * 0.5 },
        {
          opacity: 1,
          y: 0,
          duration: 0.2,
          ease: 'power3.out',
          stagger: MULTI_SELECT_MOTION.stagger,
          delay: 0.04,
          overwrite: 'auto',
        },
      );
    }
  }

  private emitChange(): void {
    const selected = this.selectedOptions();
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: {
          values: [...this.values],
          options: selected.map((option) => ({
            value: option.value,
            label: option.label,
            description: option.description,
            group: option.group,
          })),
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private commit(next: string[]): void {
    const unique = Array.from(new Set(next));
    if (
      unique.length === this.values.length &&
      unique.every((value, index) => value === this.values[index])
    ) {
      this.updateFooter();
      return;
    }

    this.values = unique;
    setAttr(this, 'values', JSON.stringify(unique));

    this.renderChips();
    this.renderOptions();
    this.syncActiveDescendantHost();

    playTick();
    this.emitChange();
  }

  private toggleOption(option: MultiSelectOption): void {
    if (option.disabled) return;

    const next = this.values.includes(option.value)
      ? this.values.filter((value) => value !== option.value)
      : [...this.values, option.value];

    this.commit(next);

    // Restore focus to the control that owns the virtual cursor.
    if (this.searchable()) this.search.focus({ preventScroll: true });
    else this.listbox.focus({ preventScroll: true });
  }

  private onSearchInput = (): void => {
    if (!this.open) return;
    this.filter = this.search.value;
    this.renderOptions();
    this.syncActiveDescendantHost();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveActive(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.setActive(this.firstEnabledIndex());
        break;
      case 'End':
        event.preventDefault();
        for (let i = this.visible.length - 1; i >= 0; i -= 1) {
          if (this.enabledAt(i)) {
            this.setActive(i);
            break;
          }
        }
        break;
      case 'Enter':
        event.preventDefault();
        if (this.activeIndex >= 0) this.toggleOption(this.visible[this.activeIndex]);
        break;
      case ' ':
        // Let the search field type spaces while a query is being entered.
        if (event.target === this.search && this.search.value.length > 0) return;
        event.preventDefault();
        if (this.activeIndex >= 0) this.toggleOption(this.visible[this.activeIndex]);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.close();
        break;
      case 'Tab':
        this.close(false);
        break;
      default:
        break;
    }
  };

  private onTriggerClick = (): void => {
    if (this.open) this.close();
    else this.show();
  };

  private onTriggerKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.open) this.show();
    }
  };

  private onListPointerDown = (event: PointerEvent): void => {
    // Keep focus on the search input so the virtual cursor survives clicks.
    event.preventDefault();
  };

  private onListClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement | null;
    const node = target?.closest<HTMLDivElement>('.option');
    if (!node) return;
    const index = this.optionNodes.indexOf(node);
    if (index < 0) return;
    this.toggleOption(this.visible[index]);
  };

  private onListPointerMove = (event: PointerEvent): void => {
    const target = event.target as HTMLElement | null;
    const node = target?.closest<HTMLDivElement>('.option');
    if (!node) return;
    const index = this.optionNodes.indexOf(node);
    if (index >= 0 && index !== this.activeIndex && this.enabledAt(index)) this.setActive(index);
  };

  private onSelectAll = (): void => {
    if (this.flag('disabled')) return;
    const additions = this.visible.filter((option) => !option.disabled).map((option) => option.value);
    this.commit([...this.values, ...additions]);
    if (this.searchable()) this.search.focus({ preventScroll: true });
  };

  private onReset = (): void => {
    if (this.flag('disabled')) return;
    this.commit([]);
    if (this.searchable()) this.search.focus({ preventScroll: true });
  };

  private onToggle = (event: Event): void => {
    const toggle = event as Event & { newState?: string };
    if (toggle.newState !== 'closed' || !this.open) return;

    this.open = false;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.clearActive();
    gsap.set(this.menu, { clearProps: 'all' });
    this.menu.removeAttribute('data-open');
  };

  disconnectedCallback(): void {
    gsap.killTweensOf([this.menu, ...this.optionNodes]);
  }
}

if (!customElements.get('fx-multi-select')) {
  customElements.define('fx-multi-select', FxMultiSelect);
}
