import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { AriaForwarding, nextUid, screenReaderStyles, setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { MOTION, duration, prefersReducedMotion, springVars } from '../tokens/motion';
import '../atoms/fx-close-button';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  group?: string;
  disabled?: boolean;
}

const normalizeOptions = (input: unknown): ComboboxOption[] => {
  if (!Array.isArray(input)) return [];
  return input.flatMap((entry): ComboboxOption[] => {
    if (typeof entry === 'string') return [{ value: entry, label: entry }];
    if (entry === null || typeof entry !== 'object') return [];
    const candidate = entry as Partial<ComboboxOption>;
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
};

const parseOptions = (raw: string | null): ComboboxOption[] => {
  if (!raw) return [];
  try {
    return normalizeOptions(JSON.parse(raw));
  } catch {
    return [];
  }
};

const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
    ? CSS.supports('top: anchor(bottom)') && CSS.supports('position-anchor: --x')
    : false;

const styles = `
  ${screenReaderStyles}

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

  .control {
    anchor-name: --fx-combobox-anchor;
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 38px;
    padding: 0 8px 0 12px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border-strong, rgba(255, 255, 255, 0.16));
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink, #f7f8f8);
    transition:
      border-color 160ms ease,
      box-shadow 160ms ease,
      background-color 160ms ease;
  }

  .control[data-expanded] {
    border-color: var(--fx-accent);
  }

  .control[data-focused] {
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .control[data-disabled] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .input {
    flex: 1;
    min-width: 0;
    width: 100%;
    height: 36px;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--fx-ink, #f7f8f8);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    caret-color: var(--fx-accent);
  }

  .input::placeholder {
    color: var(--fx-ink-muted, #8a8f98);
    opacity: 0.8;
  }

  .input:disabled {
    cursor: not-allowed;
  }

  .affix {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    gap: 2px;
    color: var(--fx-ink-muted, #8a8f98);
  }

  .clear[hidden] {
    display: none;
  }

  .chevron {
    flex: none;
    width: 12px;
    height: 12px;
    margin-right: 2px;
    transition: transform 180ms ease;
  }

  .chevron path {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .control[data-expanded] .chevron {
    transform: rotate(180deg);
  }

  /* Top-layer menu, identical pattern to fx-dropdown. */
  .menu {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 4px;
    min-width: 180px;
    max-height: min(320px, 60vh);
    overflow-y: auto;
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

  .menu::backdrop {
    background: transparent;
  }

  .menu[data-placement="top"] {
    transform-origin: bottom center;
  }

  @supports (top: anchor(bottom)) {
    .menu {
      position-anchor: --fx-combobox-anchor;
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
    color: var(--fx-accent-text, var(--fx-accent));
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
    width: 12px;
    color: var(--fx-accent-text, var(--fx-accent));
    visibility: hidden;
  }

  .option-check path {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .option[aria-selected="true"] .option-check {
    visibility: visible;
  }

  .empty {
    padding: 10px;
    color: var(--fx-ink-muted, #8a8f98);
    font-size: var(--fx-text-xs, 0.6875rem);
  }

  .menu:focus-visible {
    outline: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron {
      transition-duration: 0.001ms;
    }
  }
`;

const content = `
  <div class="field" part="field">
    <span class="label" part="label"></span>
    <div class="control" part="control">
      <input
        class="input"
        part="input"
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded="false"
        autocomplete="off"
        spellcheck="false"
      />
      <span class="affix" part="affix">
        <fx-close-button class="clear" part="clear" size="sm" label="Clear selection" hidden></fx-close-button>
        <svg class="chevron" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </span>
    </div>
  </div>
  <div class="menu" part="menu" popover="auto" role="listbox" tabindex="-1"></div>
`;

const CHECK_ICON = `
  <svg class="option-check" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M2.25 6.4 4.8 8.9 9.75 3.4" />
  </svg>
`;

export class FxCombobox extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'label',
      'placeholder',
      'value',
      'options',
      'clearable',
      'empty-text',
      'disabled',
      'required',
      'invalid',
      'aria-required',
      'aria-invalid',
      'aria-describedby',
      'aria-description',
    ];
  }

  private labelEl!: HTMLSpanElement;
  private control!: HTMLDivElement;
  private input!: HTMLInputElement;
  private clearButton!: HTMLElement;
  private chevron!: SVGElement;
  private menu!: HTMLDivElement;
  private aria!: AriaForwarding;

  private optionsData: ComboboxOption[] = [];
  private lastOptionsAttr: string | null = null;
  private visible: ComboboxOption[] = [];
  private optionNodes: HTMLDivElement[] = [];
  private open = false;
  private activeIndex = -1;
  private filter = '';
  private suppressNextFocusOpen = false;
  private readonly uid = nextUid('fx-combobox');

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.control = this.query<HTMLDivElement>('.control');
    this.input = this.query<HTMLInputElement>('.input');
    this.clearButton = this.query<HTMLElement>('.clear');
    this.chevron = this.query<SVGElement>('.chevron');
    this.menu = this.query<HTMLDivElement>('.menu');

    this.menu.id = `${this.uid}-menu`;
    this.labelEl.id = `${this.uid}-label`;
    this.input.setAttribute('aria-controls', this.menu.id);

    this.aria = new AriaForwarding(this, this.input, this.root);

    this.input.addEventListener('input', this.onInput);
    this.input.addEventListener('keydown', this.onKeyDown);
    this.input.addEventListener('focus', this.onFocus);
    this.input.addEventListener('blur', this.onBlur);
    this.clearButton.addEventListener('fx-close', this.onClear);
    this.menu.addEventListener('keydown', this.onMenuKeyDown);
    this.menu.addEventListener('pointerdown', this.onMenuPointerDown);
    this.menu.addEventListener('click', this.onMenuClick);
    this.menu.addEventListener('pointermove', this.onMenuPointerMove);
    this.menu.addEventListener('toggle', this.onToggle);
    this.control.addEventListener('click', this.onControlClick);

    // Properties assigned before the element upgraded live as own data props
    // and shadow the prototype accessors; replay them through the setters.
    if (Object.prototype.hasOwnProperty.call(this, 'options')) {
      const pending = (this as unknown as { options: ComboboxOption[] }).options;
      delete (this as unknown as { options?: ComboboxOption[] }).options;
      this.options = pending;
    }
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    setAttr(this, 'value', next);
  }

  public get isOpen(): boolean {
    return this.open;
  }

  /**
   * Live options list. Setting it re-renders immediately; reading it returns
   * the same parsed array whether it came from this property or the JSON
   * `options` attribute.
   */
  public get options(): ComboboxOption[] {
    return this.optionsData;
  }

  public set options(next: ComboboxOption[]) {
    this.optionsData = normalizeOptions(next);
    // A property assignment wins over a stale attribute until that attribute
    // is written again.
    this.lastOptionsAttr = this.getAttribute('options');
    if (!this.input) return;
    this.sync();
  }

  private selectedOption(): ComboboxOption | undefined {
    return this.optionsData.find((option) => option.value === this.value);
  }

  private selectedLabel(): string {
    return this.selectedOption()?.label ?? '';
  }

  protected sync(): void {
    if (!this.input) return;

    const label = this.getAttribute('label') ?? '';
    const placeholder = this.getAttribute('placeholder') ?? 'Select…';
    const disabled = this.flag('disabled');

    const rawOptions = this.getAttribute('options');
    if (rawOptions !== this.lastOptionsAttr) {
      this.lastOptionsAttr = rawOptions;
      if (rawOptions !== null) this.optionsData = parseOptions(rawOptions);
    }

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;
    if (label) this.input.setAttribute('aria-labelledby', this.labelEl.id);
    else this.input.removeAttribute('aria-labelledby');

    this.input.placeholder = placeholder;
    this.input.disabled = disabled;
    this.control.toggleAttribute('data-disabled', disabled);
    this.aria.sync();

    const option = this.selectedOption();
    const clearable = this.flag('clearable');
    const showClear = Boolean(option) && clearable && !disabled;

    this.clearButton.hidden = !showClear;
    this.chevron.style.display = showClear ? 'none' : '';
    this.clearButton.toggleAttribute('disabled', disabled);

    if (!this.open) {
      this.input.value = option?.label ?? '';
      this.filter = '';
      return;
    }

    // Re-open is not in flight; refresh the filtered list in place.
    this.renderOptions();
    if (this.activeIndex >= this.visible.length) this.setActive(this.firstEnabledIndex());
  }

  private renderOptions(): void {
    this.menu.replaceChildren();
    this.optionNodes = [];

    const emptyText = this.getAttribute('empty-text') ?? 'No results found';
    const filter = this.filter.trim().toLowerCase();

    this.visible = filter
      ? this.optionsData.filter(
          (option) =>
            option.label.toLowerCase().includes(filter) ||
            (option.description ?? '').toLowerCase().includes(filter),
        )
      : this.optionsData.slice();

    if (this.visible.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = emptyText;
      this.menu.append(empty);
      this.clearActive();
      return;
    }

    let lastGroup: string | undefined;

    this.visible.forEach((option, index) => {
      if (option.group && option.group !== lastGroup) {
        const group = document.createElement('div');
        group.className = 'group-label';
        group.setAttribute('role', 'presentation');
        group.textContent = option.group;
        this.menu.append(group);
      }
      lastGroup = option.group;

      const node = document.createElement('div');
      node.className = 'option';
      node.dataset.value = option.value;
      node.id = `${this.menu.id}-option-${index}`;
      node.setAttribute('role', 'option');
      node.setAttribute('aria-selected', String(option.value === this.value));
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

      this.menu.append(node);
      this.optionNodes.push(node);
    });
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

  private lastEnabledIndex(): number {
    for (let i = this.visible.length - 1; i >= 0; i -= 1) {
      if (this.enabledAt(i)) return i;
    }
    return -1;
  }

  private setActive(index: number): void {
    this.clearActive();
    if (index < 0 || !this.enabledAt(index)) return;

    this.activeIndex = index;
    const node = this.optionNodes[index];
    node.setAttribute('data-active', '');
    this.input.setAttribute('aria-activedescendant', node.id);

    const top = node.offsetTop;
    const bottom = top + node.offsetHeight;
    if (top < this.menu.scrollTop) this.menu.scrollTop = top - 4;
    else if (bottom > this.menu.scrollTop + this.menu.clientHeight) {
      this.menu.scrollTop = bottom - this.menu.clientHeight + 4;
    }
  }

  private clearActive(): void {
    for (const node of this.optionNodes) node.removeAttribute('data-active');
    this.input?.removeAttribute('aria-activedescendant');
    this.activeIndex = -1;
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

  private showMenu(preserveText: boolean): void {
    if (this.open || this.flag('disabled')) return;
    this.open = true;

    this.input.setAttribute('aria-expanded', 'true');
    this.control.setAttribute('data-expanded', '');

    this.filter = preserveText ? this.input.value : '';

    gsap.killTweensOf([this.menu, ...this.optionNodes]);
    gsap.set(this.menu, { clearProps: 'opacity,transform,translate,scale,rotate' });
    this.menu.removeAttribute('data-open');

    this.renderOptions();

    const selectedIndex = this.visible.findIndex((option) => option.value === this.value);
    this.setActive(selectedIndex >= 0 ? selectedIndex : this.firstEnabledIndex());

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

    if (!preserveText) {
      this.input.value = this.selectedLabel();
      this.input.select();
    }

    playTick();
  }

  private close(): void {
    if (!this.open) return;
    this.open = false;

    this.input.setAttribute('aria-expanded', 'false');
    this.control.removeAttribute('data-expanded');
    this.clearActive();
    this.filter = '';
    this.input.value = this.selectedLabel();

    if (prefersReducedMotion()) {
      this.finishHide();
      return;
    }

    gsap.killTweensOf([this.menu, ...this.optionNodes]);
    gsap.to(this.menu, {
      opacity: 0,
      y: MOTION.dropTravel * 0.5,
      scaleY: 0.98,
      duration: duration('dropClose'),
      ease: 'power2.in',
      onComplete: () => {
        if (!this.open) this.finishHide();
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
        // Already closed by the UA.
      }
    }
  }

  private place(): void {
    if (supportsAnchorPositioning()) {
      this.menu.removeAttribute('style');
      return;
    }

    const rect = this.control.getBoundingClientRect();
    const menuHeight = Math.min(this.menu.scrollHeight, 320);
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < menuHeight + 12 && rect.top > spaceBelow;

    this.menu.style.left = `${Math.round(rect.left)}px`;
    this.menu.style.width = `${Math.round(rect.width)}px`;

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

    const spring = springVars('drop');
    const upward = this.menu.dataset.placement === 'top';
    const offset = MOTION.dropTravel * (upward ? -1 : 1);

    gsap.killTweensOf([this.menu, ...this.optionNodes]);

    gsap.fromTo(
      this.menu,
      { opacity: 0, y: offset, scaleY: MOTION.dropScaleFrom },
      {
        opacity: 1,
        y: 0,
        scaleY: 1,
        duration: spring.duration,
        ease: spring.ease,
        overwrite: 'auto',
      },
    );

    if (this.optionNodes.length > 0) {
      gsap.fromTo(
        this.optionNodes,
        { opacity: 0, y: MOTION.dropTravel * 0.5 },
        {
          opacity: 1,
          y: 0,
          duration: duration('fast'),
          ease: 'power3.out',
          stagger: MOTION.dropStagger,
          delay: 0.04,
          overwrite: 'auto',
        },
      );
    }
  }

  private commit(index: number): void {
    const option = this.visible[index];
    if (!option || option.disabled) return;

    const changed = option.value !== this.value;
    setAttr(this, 'value', option.value);
    this.close();

    if (!changed) return;

    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: {
          value: option.value,
          option: {
            value: option.value,
            label: option.label,
            description: option.description,
            group: option.group,
          },
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onInput = (): void => {
    if (!this.open) this.showMenu(true);
    if (!this.open) return;

    this.filter = this.input.value;
    this.renderOptions();
    this.setActive(this.firstEnabledIndex());
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.open) this.showMenu(false);
        else this.moveActive(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.open) this.showMenu(false);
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
        event.preventDefault();
        if (!this.open) this.showMenu(false);
        else if (this.activeIndex >= 0) this.commit(this.activeIndex);
        break;
      case 'Escape':
        if (this.open) {
          event.preventDefault();
          event.stopPropagation();
          this.close();
        }
        break;
      case 'Tab':
        if (this.open) this.close();
        break;
      default:
        break;
    }
  };

  private onMenuKeyDown = (event: KeyboardEvent): void => {
    // Focus is kept on the input; the menu's own keydown is a safety net.
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close();
      this.input.focus();
    }
  };

  private onFocus = (): void => {
    this.control.setAttribute('data-focused', '');

    if (this.suppressNextFocusOpen) {
      this.suppressNextFocusOpen = false;
      return;
    }
    if (!this.open) this.showMenu(false);
  };

  private onBlur = (): void => {
    this.control.removeAttribute('data-focused');
    if (!this.open) return;

    window.setTimeout(() => {
      if (!this.open) return;
      const active = this.root.activeElement;
      if (active === this.input) return;
      if (active && this.menu.contains(active)) return;
      this.close();
    }, 0);
  };

  private onMenuPointerDown = (event: Event): void => {
    // Keep focus on the input so arrow keys and aria-activedescendant survive.
    event.preventDefault();
  };

  private onMenuClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement | null;
    const node = target?.closest<HTMLDivElement>('.option');
    if (!node) return;
    const index = this.optionNodes.indexOf(node);
    if (index < 0) return;
    this.commit(index);
  };

  private onMenuPointerMove = (event: PointerEvent): void => {
    const target = event.target as HTMLElement | null;
    const node = target?.closest<HTMLDivElement>('.option');
    if (!node) return;
    const index = this.optionNodes.indexOf(node);
    if (index >= 0 && index !== this.activeIndex) this.setActive(index);
  };

  private onControlClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    if (target && target.closest('fx-close-button')) return;
    if (this.flag('disabled')) return;
    this.input.focus();
  };

  private onClear = (event: Event): void => {
    event.stopPropagation();
    if (this.flag('disabled')) return;

    const wasOpen = this.open;
    const alreadyFocused = this.root.activeElement === this.input;
    this.suppressNextFocusOpen = !wasOpen && !alreadyFocused;

    setAttr(this, 'value', '');
    this.filter = '';
    this.input.value = '';

    playTick();

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: '', option: null },
        bubbles: true,
        composed: true,
      }),
    );

    if (this.open) {
      this.renderOptions();
      this.setActive(this.firstEnabledIndex());
    }

    this.input.focus();
    if (this.suppressNextFocusOpen) {
      window.setTimeout(() => {
        this.suppressNextFocusOpen = false;
      }, 0);
    }
  };

  private onToggle = (event: Event): void => {
    const toggleEvent = event as Event & { newState?: string };
    if (toggleEvent.newState !== 'closed' || !this.open) return;

    this.open = false;
    this.input.setAttribute('aria-expanded', 'false');
    this.control.removeAttribute('data-expanded');
    this.clearActive();
    this.filter = '';
    this.input.value = this.selectedLabel();
    gsap.set(this.menu, { clearProps: 'all' });
    this.menu.removeAttribute('data-open');
  };

  disconnectedCallback(): void {
    this.aria?.disconnect();
    gsap.killTweensOf([this.menu, ...this.optionNodes]);
  }
}

if (!customElements.get('fx-combobox')) {
  customElements.define('fx-combobox', FxCombobox);
}
