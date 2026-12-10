import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { AriaForwarding, nextUid, screenReaderStyles, setAttr } from '../atoms/form-utils';
import '../atoms/fx-icon';
import { playTick } from '../tokens/audio';
import {
  POPOVER_MOTION,
  SELECT_MOTION,
  prefersReducedMotion,
  selectDesktopEnterVars,
  selectDesktopExitVars,
  selectSheetEnterVars,
  selectSheetExitVars,
} from '../tokens/motion';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: string;
  disabled?: boolean;
  group?: string;
}

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectMobileSheet = 'auto' | 'always' | 'never';

const SIZES: readonly SelectSize[] = ['sm', 'md', 'lg'];
const SHEET_MODES: readonly SelectMobileSheet[] = ['auto', 'always', 'never'];
const VIEWPORT_MARGIN = 8;

const normalizeOptions = (input: unknown): SelectOption[] => {
  if (!Array.isArray(input)) return [];
  return input.flatMap((entry): SelectOption[] => {
    if (typeof entry === 'string') return [{ value: entry, label: entry }];
    if (entry === null || typeof entry !== 'object') return [];
    const candidate = entry as Partial<SelectOption>;
    if (typeof candidate.value !== 'string' || typeof candidate.label !== 'string') return [];
    return [
      {
        value: candidate.value,
        label: candidate.label,
        description:
          typeof candidate.description === 'string' ? candidate.description : undefined,
        icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
        disabled: candidate.disabled === true,
        group: typeof candidate.group === 'string' ? candidate.group : undefined,
      },
    ];
  });
};

const parseOptionsAttr = (raw: string | null): SelectOption[] => {
  if (!raw) return [];
  try {
    return normalizeOptions(JSON.parse(raw));
  } catch {
    return [];
  }
};

const styles = `
  ${screenReaderStyles}

  :host {
    --_height: 38px;
    --_padding: 0 12px;
    --_font-size: var(--fx-text-sm, 0.8125rem);

    display: block;
    width: 100%;
    max-width: 100%;
    vertical-align: middle;
  }

  :host([size="sm"]) {
    --_height: 32px;
    --_padding: 0 10px;
    --_font-size: var(--fx-text-xs, 0.6875rem);
  }

  :host([size="lg"]) {
    --_height: 44px;
    --_padding: 0 14px;
    --_font-size: var(--fx-text-md, 0.9375rem);
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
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

  .trigger {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: var(--_height);
    padding: var(--_padding);
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    font: inherit;
    font-size: var(--_font-size);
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
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .trigger[aria-expanded="true"] {
    border-color: var(--fx-accent);
  }

  :host([invalid]) .trigger,
  .trigger[aria-invalid="true"] {
    border-color: var(--fx-danger, #e5484d);
  }

  :host([invalid]) .trigger:focus-visible,
  .trigger[aria-invalid="true"]:focus-visible {
    box-shadow: var(--fx-ring);
  }

  .trigger:disabled {
    cursor: not-allowed;
    opacity: 0.48;
  }

  .trigger-icon {
    flex: none;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .readout {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .readout[data-placeholder] {
    color: var(--fx-ink-muted, #8a8f98);
  }

  .chevron {
    flex: none;
    color: var(--fx-ink-muted, #8a8f98);
    transition: transform 180ms ease;
  }

  .trigger[aria-expanded="true"] .chevron {
    transform: rotate(180deg);
  }

  /* Top-layer surface: closed by default; display scoped to :popover-open */
  .surface {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    display: none;
    color: var(--fx-ink, #f7f8f8);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
  }

  .surface:popover-open,
  .surface[data-open] {
    display: flex;
    flex-direction: column;
  }

  .surface::backdrop {
    background: transparent;
  }

  .surface:popover-open[data-sheet],
  .surface[data-open][data-sheet] {
    inset: 0;
    width: 100%;
    height: 100%;
    justify-content: flex-end;
    background: color-mix(in srgb, #050608 55%, transparent);
  }

  .panel {
    display: flex;
    flex-direction: column;
    min-width: 180px;
    max-height: min(320px, 60vh);
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    overflow: hidden;
    will-change: transform, opacity;
  }

  .surface[data-sheet] .panel {
    width: 100%;
    max-height: 75dvh;
    border-radius: 16px 16px 0 0;
    border-bottom: 0;
    padding-bottom: max(12px, env(safe-area-inset-bottom, 12px));
  }

  .sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 12px 10px 16px;
    border-bottom: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
  }

  .sheet-title {
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink, #f7f8f8);
  }

  .sheet-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted, #8a8f98);
    cursor: pointer;
  }

  .sheet-close:hover {
    background: var(--fx-surface-hover, #1a1c20);
    color: var(--fx-ink, #f7f8f8);
  }

  .sheet-close:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .listbox {
    display: flex;
    flex-direction: column;
    padding: 4px;
    overflow-y: auto;
    overscroll-behavior: contain;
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
    min-height: 36px;
    padding: 7px 10px;
    border-radius: var(--fx-radius-sm, 6px);
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    user-select: none;
  }

  .surface[data-sheet] .option {
    min-height: 44px;
    padding: 10px 14px;
  }

  .option[data-active] {
    background: var(--fx-surface-hover, #1a1c20);
  }

  .option[aria-selected="true"] {
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .option[aria-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .option-icon {
    flex: none;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .option[aria-selected="true"] .option-icon {
    color: var(--fx-accent-text, var(--fx-accent));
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
    color: var(--fx-accent-text, var(--fx-accent));
    visibility: hidden;
  }

  .option[aria-selected="true"] .option-check {
    visibility: visible;
  }

  .empty {
    padding: 10px 12px;
    color: var(--fx-ink-muted, #8a8f98);
    font-size: var(--fx-text-xs, 0.6875rem);
  }

  @media (max-width: 639px) {
    .trigger {
      min-height: 44px;
    }

    .option {
      min-height: 44px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trigger,
    .chevron {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <div class="field" part="field">
    <span class="label" part="label" hidden></span>
    <button
      class="trigger"
      part="trigger"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded="false"
    >
      <fx-icon class="trigger-icon" part="trigger-icon" size="sm" hidden></fx-icon>
      <span class="readout" part="readout"></span>
      <fx-icon class="chevron" part="chevron" name="chevron-down" size="sm"></fx-icon>
    </button>
  </div>
  <div class="surface" part="surface" popover="manual">
    <div class="panel" part="panel">
      <div class="sheet-header" part="sheet-header" hidden>
        <span class="sheet-title" part="sheet-title"></span>
        <button class="sheet-close" part="sheet-close" type="button" aria-label="Close">
          <fx-icon name="close" size="sm"></fx-icon>
        </button>
      </div>
      <div class="listbox" part="listbox" role="listbox"></div>
    </div>
  </div>
`;

export class FxSelect extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'value',
      'placeholder',
      'label',
      'name',
      'disabled',
      'invalid',
      'size',
      'options',
      'mobile-sheet',
      'required',
      'aria-required',
      'aria-invalid',
      'aria-describedby',
      'aria-description',
    ];
  }

  private labelEl!: HTMLSpanElement;
  private trigger!: HTMLButtonElement;
  private triggerIcon!: HTMLElement;
  private readout!: HTMLSpanElement;
  private surface!: HTMLDivElement;
  private panel!: HTMLDivElement;
  private sheetHeader!: HTMLDivElement;
  private sheetTitle!: HTMLSpanElement;
  private sheetClose!: HTMLButtonElement;
  private listbox!: HTMLDivElement;
  private aria!: AriaForwarding;

  private readonly uid = nextUid('fx-select');
  private optionsData: SelectOption[] = [];
  private optionNodes: HTMLDivElement[] = [];
  private optionsKey = '';
  private open = false;
  private closing = false;
  private activeIndex = -1;
  private typeBuffer = '';
  private typeTimer = 0;
  private listenersAttached = false;
  /**
   * Distinguishes "nothing picked yet" from a genuine option whose value is
   * `""` (e.g. `{ value: '', label: 'All' }`). Without this an initial empty
   * value would suppress `fx-change` for the empty-string option.
   */
  private hasPickedValue = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  private reconcilePreConnectProps(): void {
    const props = [
      'options',
      'value',
      'placeholder',
      'label',
      'name',
      'disabled',
      'invalid',
      'size',
      'mobileSheet',
    ] as const;
    for (const prop of props) {
      if (Object.prototype.hasOwnProperty.call(this, prop)) {
        const val = (this as unknown as Record<string, unknown>)[prop];
        delete (this as unknown as Record<string, unknown>)[prop];
        (this as unknown as Record<string, unknown>)[prop] = val;
      }
    }
  }

  protected init(): void {
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.trigger = this.query<HTMLButtonElement>('.trigger');
    this.triggerIcon = this.query<HTMLElement>('.trigger-icon');
    this.readout = this.query<HTMLSpanElement>('.readout');
    this.surface = this.query<HTMLDivElement>('.surface');
    this.panel = this.query<HTMLDivElement>('.panel');
    this.sheetHeader = this.query<HTMLDivElement>('.sheet-header');
    this.sheetTitle = this.query<HTMLSpanElement>('.sheet-title');
    this.sheetClose = this.query<HTMLButtonElement>('.sheet-close');
    this.listbox = this.query<HTMLDivElement>('.listbox');

    this.labelEl.id = `${this.uid}-label`;
    this.listbox.id = `${this.uid}-listbox`;
    this.trigger.setAttribute('aria-controls', this.listbox.id);

    this.aria = new AriaForwarding(this, this.trigger, this.root);

    this.trigger.addEventListener('click', this.onTriggerClick);
    this.trigger.addEventListener('keydown', this.onTriggerKeyDown);
    this.sheetClose.addEventListener('click', this.onSheetCloseClick);
    this.surface.addEventListener('click', this.onSurfaceClick);
    this.listbox.addEventListener('pointerdown', this.onListboxPointerDown);
    this.listbox.addEventListener('click', this.onListboxClick);
    this.listbox.addEventListener('pointermove', this.onListboxPointerMove);

    this.reconcilePreConnectProps();
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    setAttr(this, 'value', next);
  }

  public get placeholder(): string {
    return this.getAttribute('placeholder') ?? 'Select an option';
  }

  public set placeholder(next: string) {
    setAttr(this, 'placeholder', next);
  }

  public get label(): string {
    return this.getAttribute('label') ?? '';
  }

  public set label(next: string) {
    if (next) setAttr(this, 'label', next);
    else this.removeAttribute('label');
  }

  public get name(): string {
    return this.getAttribute('name') ?? '';
  }

  public set name(next: string) {
    if (next) setAttr(this, 'name', next);
    else this.removeAttribute('name');
  }

  public get disabled(): boolean {
    return this.flag('disabled');
  }

  public set disabled(next: boolean) {
    if (next) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  public get invalid(): boolean {
    return this.flag('invalid');
  }

  public set invalid(next: boolean) {
    if (next) this.setAttribute('invalid', '');
    else this.removeAttribute('invalid');
  }

  public get size(): SelectSize {
    const raw = this.getAttribute('size');
    return SIZES.includes(raw as SelectSize) ? (raw as SelectSize) : 'md';
  }

  public set size(next: SelectSize) {
    setAttr(this, 'size', next);
  }

  public get mobileSheet(): SelectMobileSheet {
    const raw = this.getAttribute('mobile-sheet');
    return SHEET_MODES.includes(raw as SelectMobileSheet)
      ? (raw as SelectMobileSheet)
      : 'auto';
  }

  public set mobileSheet(next: SelectMobileSheet) {
    setAttr(this, 'mobile-sheet', next);
  }

  public get options(): SelectOption[] {
    return this.optionsData;
  }

  public set options(next: SelectOption[]) {
    this.optionsData = normalizeOptions(next);
    if (this.listbox) {
      this.ensureOptionsRendered();
      this.sync();
    }
  }

  public get isOpen(): boolean {
    return this.open;
  }

  private selectedOption(): SelectOption | undefined {
    return this.optionsData.find((option) => option.value === this.value);
  }

  private isSheetMode(): boolean {
    const mode = this.mobileSheet;
    if (mode === 'always') return true;
    if (mode === 'never') return false;
    return typeof window !== 'undefined' && window.innerWidth < SELECT_MOTION.mobileBreakpoint;
  }

  protected sync(): void {
    if (!this.trigger) return;

    const attrRaw = this.getAttribute('options');
    if (attrRaw !== null && this.optionsData.length === 0) {
      this.optionsData = parseOptionsAttr(attrRaw);
    }

    const label = this.label;
    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;
    if (label) this.trigger.setAttribute('aria-labelledby', this.labelEl.id);
    else this.trigger.removeAttribute('aria-labelledby');

    this.trigger.disabled = this.disabled;
    this.aria.sync();

    const selected = this.selectedOption();
    if (selected) {
      this.readout.textContent = selected.label;
      this.readout.removeAttribute('data-placeholder');
      if (selected.icon) {
        this.triggerIcon.setAttribute('name', selected.icon);
        this.triggerIcon.hidden = false;
      } else {
        this.triggerIcon.hidden = true;
      }
    } else {
      this.readout.textContent = this.placeholder;
      this.readout.setAttribute('data-placeholder', '');
      this.triggerIcon.hidden = true;
    }

    this.ensureOptionsRendered();
    this.paintSelection();
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;
    if (name === 'options') {
      this.optionsData = parseOptionsAttr(newValue);
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  private ensureOptionsRendered(): void {
    const nextKey = JSON.stringify(this.optionsData);
    if (nextKey === this.optionsKey && this.optionNodes.length > 0) return;
    this.optionsKey = nextKey;

    this.listbox.replaceChildren();
    this.optionNodes = [];

    if (this.optionsData.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'No options available';
      this.listbox.append(empty);
      return;
    }

    let lastGroup: string | undefined;
    this.optionsData.forEach((option, index) => {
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
      node.id = `${this.listbox.id}-opt-${index}`;
      node.dataset.index = String(index);
      node.dataset.value = option.value;
      node.setAttribute('role', 'option');
      node.setAttribute('aria-selected', String(option.value === this.value));
      if (option.disabled) node.setAttribute('aria-disabled', 'true');

      if (option.icon) {
        const icon = document.createElement('fx-icon');
        icon.className = 'option-icon';
        icon.setAttribute('name', option.icon);
        icon.setAttribute('size', 'sm');
        node.append(icon);
      }

      const body = document.createElement('span');
      body.className = 'option-body';

      const optLabel = document.createElement('span');
      optLabel.className = 'option-label';
      optLabel.textContent = option.label;
      body.append(optLabel);

      if (option.description) {
        const desc = document.createElement('span');
        desc.className = 'option-description';
        desc.textContent = option.description;
        body.append(desc);
      }

      const check = document.createElement('fx-icon');
      check.className = 'option-check';
      check.setAttribute('name', 'check');
      check.setAttribute('size', 'sm');

      node.append(body, check);
      this.listbox.append(node);
      this.optionNodes.push(node);
    });
  }

  /** Repaints selection state in place without tearing down nodes (House Rule 3). */
  private paintSelection(): void {
    const current = this.value;
    this.optionNodes.forEach((node, index) => {
      const option = this.optionsData[index];
      if (!option) return;
      node.setAttribute('aria-selected', String(option.value === current));
    });
  }

  private enabledAt(index: number): boolean {
    const opt = this.optionsData[index];
    return Boolean(opt) && !opt.disabled;
  }

  private firstEnabledIndex(): number {
    for (let i = 0; i < this.optionsData.length; i += 1) {
      if (this.enabledAt(i)) return i;
    }
    return -1;
  }

  private lastEnabledIndex(): number {
    for (let i = this.optionsData.length - 1; i >= 0; i -= 1) {
      if (this.enabledAt(i)) return i;
    }
    return -1;
  }

  private setActive(index: number): void {
    for (const node of this.optionNodes) node.removeAttribute('data-active');
    if (index < 0 || !this.enabledAt(index)) {
      this.activeIndex = -1;
      this.trigger.removeAttribute('aria-activedescendant');
      return;
    }
    this.activeIndex = index;
    const node = this.optionNodes[index];
    if (!node) return;
    node.setAttribute('data-active', '');
    this.trigger.setAttribute('aria-activedescendant', node.id);

    const top = node.offsetTop;
    const bottom = top + node.offsetHeight;
    if (top < this.listbox.scrollTop) {
      this.listbox.scrollTop = top - 4;
    } else if (bottom > this.listbox.scrollTop + this.listbox.clientHeight) {
      this.listbox.scrollTop = bottom - this.listbox.clientHeight + 4;
    }
  }

  private moveActive(delta: number): void {
    const count = this.optionsData.length;
    if (count === 0) return;

    let idx = this.activeIndex;
    for (let step = 0; step < count; step += 1) {
      idx += delta;
      if (idx < 0) idx = count - 1;
      if (idx >= count) idx = 0;
      if (this.enabledAt(idx)) {
        this.setActive(idx);
        return;
      }
    }
  }

  private findTypeAheadIndex(query: string): number {
    const q = query.toLowerCase();
    const count = this.optionsData.length;
    if (count === 0) return -1;
    const start = this.activeIndex >= 0 ? (this.activeIndex + 1) % count : 0;

    for (let offset = 0; offset < count; offset += 1) {
      const idx = (start + offset) % count;
      const opt = this.optionsData[idx];
      if (opt && !opt.disabled && opt.label.toLowerCase().startsWith(q)) {
        return idx;
      }
    }
    return -1;
  }

  private handleTypeAhead(char: string): void {
    window.clearTimeout(this.typeTimer);
    this.typeBuffer += char;
    this.typeTimer = window.setTimeout(() => {
      this.typeBuffer = '';
    }, 500);

    let idx = this.findTypeAheadIndex(this.typeBuffer);
    if (idx < 0 && this.typeBuffer.length > 1) {
      this.typeBuffer = char;
      idx = this.findTypeAheadIndex(this.typeBuffer);
    }
    if (idx < 0) return;

    if (this.open) {
      this.setActive(idx);
    } else {
      this.commit(idx, false);
    }
  }

  public show(): void {
    if ((this.open && !this.closing) || this.disabled) return;
    this.open = true;
    this.closing = false;
    this.trigger.setAttribute('aria-expanded', 'true');

    this.ensureOptionsRendered();
    this.paintSelection();

    const selectedIdx = this.optionsData.findIndex(
      (opt) => opt.value === this.value && !opt.disabled,
    );
    this.setActive(selectedIdx >= 0 ? selectedIdx : this.firstEnabledIndex());

    const sheet = this.isSheetMode();
    if (sheet) {
      this.surface.setAttribute('data-sheet', '');
      this.sheetHeader.hidden = false;
      this.sheetTitle.textContent = this.label || this.placeholder;
    } else {
      this.surface.removeAttribute('data-sheet');
      this.sheetHeader.hidden = true;
    }

    gsap.killTweensOf(this.panel);
    gsap.set(this.panel, { clearProps: 'opacity,transform,translate,scale' });

    if (typeof this.surface.showPopover === 'function') {
      try {
        if (!this.surface.matches(':popover-open')) this.surface.showPopover();
      } catch {
        this.surface.setAttribute('data-open', '');
      }
    } else {
      this.surface.setAttribute('data-open', '');
    }

    this.place();
    this.attachGlobalListeners();
    this.animateIn(sheet);
    this.trigger.focus({ preventScroll: true });
    playTick();
  }

  public hide(restoreFocus = true): void {
    if (!this.open || this.closing) return;
    this.closing = true;
    this.detachGlobalListeners();
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.removeAttribute('aria-activedescendant');

    const sheet = this.surface.hasAttribute('data-sheet');
    if (prefersReducedMotion()) {
      this.finishHide(restoreFocus);
      return;
    }

    const vars = sheet ? selectSheetExitVars() : selectDesktopExitVars();
    gsap.killTweensOf(this.panel);
    gsap.to(this.panel, {
      opacity: 0,
      y: sheet ? 28 : 0,
      scale: sheet ? 1 : POPOVER_MOTION.scaleFrom,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
      onComplete: () => this.finishHide(restoreFocus),
    });
  }

  private finishHide(restoreFocus: boolean): void {
    this.closing = false;
    this.open = false;
    this.activeIndex = -1;
    for (const node of this.optionNodes) node.removeAttribute('data-active');

    gsap.set(this.panel, { clearProps: 'opacity,transform' });
    this.panel.style.left = '';
    this.panel.style.top = '';
    this.panel.style.width = '';
    this.panel.style.position = '';
    this.surface.removeAttribute('data-open');
    this.surface.removeAttribute('data-sheet');

    if (
      typeof this.surface.hidePopover === 'function' &&
      this.surface.matches(':popover-open')
    ) {
      try {
        this.surface.hidePopover();
      } catch {
        // Already closed.
      }
    }

    if (restoreFocus && this.trigger.isConnected) {
      this.trigger.focus({ preventScroll: true });
    }
  }

  private place = (): void => {
    if (this.surface.hasAttribute('data-sheet')) {
      this.panel.style.position = '';
      this.panel.style.left = '';
      this.panel.style.top = '';
      this.panel.style.width = '';
      return;
    }

    const rect = this.trigger.getBoundingClientRect();
    const panelRect = this.panel.getBoundingClientRect();
    const panelH = Math.min(panelRect.height || 240, 320);
    const panelW = Math.max(rect.width, 180);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = POPOVER_MOTION.offset;

    const spaceBelow = vh - rect.bottom - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - VIEWPORT_MARGIN;
    const placeAbove = spaceBelow < panelH + gap && spaceAbove > spaceBelow;

    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(rect.left, vw - panelW - VIEWPORT_MARGIN),
    );
    const top = placeAbove
      ? Math.max(VIEWPORT_MARGIN, rect.top - gap - panelH)
      : Math.min(vh - panelH - VIEWPORT_MARGIN, rect.bottom + gap);

    this.panel.style.position = 'fixed';
    this.panel.style.left = `${Math.round(left)}px`;
    this.panel.style.top = `${Math.round(top)}px`;
    this.panel.style.width = `${Math.round(panelW)}px`;
    this.surface.dataset.side = placeAbove ? 'top' : 'bottom';
  };

  private animateIn(sheet: boolean): void {
    if (prefersReducedMotion()) {
      gsap.set(this.panel, { opacity: 1, y: 0, scale: 1 });
      return;
    }

    if (sheet) {
      const vars = selectSheetEnterVars();
      gsap.fromTo(
        this.panel,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        },
      );
      return;
    }

    const vars = selectDesktopEnterVars();
    const upward = this.surface.dataset.side === 'top';
    const yFrom = upward ? POPOVER_MOTION.offset : -POPOVER_MOTION.offset;
    gsap.fromTo(
      this.panel,
      { opacity: 0, y: yFrom, scale: POPOVER_MOTION.scaleFrom },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
        clearProps: 'transform,opacity',
      },
    );
  }

  private commit(index: number, closeAfter = true): void {
    const option = this.optionsData[index];
    if (!option || option.disabled) return;

    // `""` is a real value when an option declares it. Treat the first pick of
    // that option as a change even though the attribute already reads `""`.
    const changed = !this.hasPickedValue || option.value !== this.value;
    this.hasPickedValue = true;
    setAttr(this, 'value', option.value);
    if (closeAfter && this.open) this.hide(true);

    if (!changed) return;

    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: {
          value: option.value,
          option: { ...option },
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onTriggerClick = (): void => {
    if (this.disabled) return;
    if (this.open) this.hide(true);
    else this.show();
  };

  private onSheetCloseClick = (event: MouseEvent): void => {
    event.stopPropagation();
    this.hide(true);
  };

  private onSurfaceClick = (event: MouseEvent): void => {
    if (this.surface.hasAttribute('data-sheet') && event.target === this.surface) {
      this.hide(true);
    }
  };

  private onListboxPointerDown = (event: PointerEvent): void => {
    // Keep focus on the combobox trigger while selecting.
    event.preventDefault();
  };

  private onListboxClick = (event: MouseEvent): void => {
    const path = event.composedPath();
    for (const item of path) {
      if (!(item instanceof Node)) continue;
      if (item instanceof HTMLElement && item.classList.contains('option')) {
        const idx = Number(item.dataset.index);
        if (Number.isInteger(idx)) this.commit(idx, true);
        return;
      }
    }
  };

  private onListboxPointerMove = (event: PointerEvent): void => {
    const path = event.composedPath();
    for (const item of path) {
      if (!(item instanceof Node)) continue;
      if (item instanceof HTMLElement && item.classList.contains('option')) {
        const idx = Number(item.dataset.index);
        if (Number.isInteger(idx) && idx !== this.activeIndex && this.enabledAt(idx)) {
          this.setActive(idx);
        }
        return;
      }
    }
  };

  private onTriggerKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.open) this.show();
        else this.moveActive(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.open) this.show();
        else this.moveActive(-1);
        break;
      case 'Home':
        if (this.open) {
          event.preventDefault();
          this.setActive(this.firstEnabledIndex());
        }
        break;
      case 'End':
        if (this.open) {
          event.preventDefault();
          this.setActive(this.lastEnabledIndex());
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!this.open) {
          this.show();
        } else if (this.activeIndex >= 0) {
          this.commit(this.activeIndex, true);
        }
        break;
      case 'Escape':
        if (this.open) {
          event.preventDefault();
          event.stopPropagation();
          this.hide(true);
        }
        break;
      case 'Tab':
        if (this.open) this.hide(false);
        break;
      default:
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          event.preventDefault();
          this.handleTypeAhead(event.key);
        }
        break;
    }
  };

  private attachGlobalListeners(): void {
    if (this.listenersAttached) return;
    this.listenersAttached = true;
    document.addEventListener('pointerdown', this.onDocumentPointerDown, true);
    window.addEventListener('scroll', this.place, true);
    window.addEventListener('resize', this.place);
  }

  private detachGlobalListeners(): void {
    if (!this.listenersAttached) return;
    this.listenersAttached = false;
    document.removeEventListener('pointerdown', this.onDocumentPointerDown, true);
    window.removeEventListener('scroll', this.place, true);
    window.removeEventListener('resize', this.place);
  }

  private onDocumentPointerDown = (event: PointerEvent): void => {
    if (!this.open) return;
    const path = event.composedPath();
    for (const item of path) {
      if (!(item instanceof Node)) continue;
      if (item === this.trigger || item === this.panel) return;
      if (this.panel.contains(item) || this.trigger.contains(item)) return;
    }
    this.hide(false);
  };

  disconnectedCallback(): void {
    this.aria?.disconnect();
    this.detachGlobalListeners();
    window.clearTimeout(this.typeTimer);
    gsap.killTweensOf(this.panel);
  }
}

if (!customElements.get('fx-select')) {
  customElements.define('fx-select', FxSelect);
}
