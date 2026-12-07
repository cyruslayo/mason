import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { MOTION, duration, prefersReducedMotion, springVars } from '../tokens/motion';

interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  shortcut?: string;
}

const parseOptions = (raw: string | null): DropdownOption[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): DropdownOption[] => {
      if (typeof entry === 'string') return [{ value: entry, label: entry }];
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<DropdownOption>;
      if (typeof candidate.value !== 'string' || typeof candidate.label !== 'string') return [];
      return [
        {
          value: candidate.value,
          label: candidate.label,
          description:
            typeof candidate.description === 'string' ? candidate.description : undefined,
          shortcut: typeof candidate.shortcut === 'string' ? candidate.shortcut : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
};

/** True when the browser resolves CSS anchor positioning. */
const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
    ? CSS.supports('top: anchor(bottom)') && CSS.supports('position-anchor: --x')
    : false;

const styles = `
  :host {
    display: inline-block;
    position: relative;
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

  /* The anchor lives beside the popover inside the same shadow tree, so the
     anchor name resolves without crossing a tree scope. */
  .trigger {
    anchor-name: --fx-dropdown-anchor;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    min-width: 180px;
    height: 38px;
    padding: 0 12px;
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
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .trigger[aria-expanded="true"] {
    border-color: var(--fx-accent);
  }

  .trigger:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .value[data-placeholder] {
    color: var(--fx-ink-muted, #8a8f98);
  }

  .chevron {
    flex: none;
    width: 12px;
    height: 12px;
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

  /* Top-layer menu. The Popover API lifts it out of every overflow context. */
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

  /* Anchor positioning path. Kept behind @supports so inline fallback
     coordinates written by JS are never fought over. */
  @supports (top: anchor(bottom)) {
    .menu {
      position-anchor: --fx-dropdown-anchor;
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

  .option-shortcut {
    flex: none;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted, #8a8f98);
    letter-spacing: 0.04em;
    text-transform: uppercase;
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
    <button class="trigger" part="trigger" type="button" aria-haspopup="listbox" aria-expanded="false">
      <span class="value" part="value"></span>
      <svg class="chevron" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path d="M2.5 4.5 6 8l3.5-3.5" />
      </svg>
    </button>
  </div>
  <div class="menu" part="menu" popover="auto" role="listbox" tabindex="-1"></div>
`;

const CHECK_ICON = `
  <svg class="option-check" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M2.25 6.4 4.8 8.9 9.75 3.4" />
  </svg>
`;

export class FxDropdown extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['label', 'placeholder', 'value', 'disabled', 'options'];
  }

  private labelEl!: HTMLSpanElement;
  private trigger!: HTMLButtonElement;
  private valueEl!: HTMLSpanElement;
  private menu!: HTMLDivElement;
  private options: DropdownOption[] = [];
  private optionNodes: HTMLDivElement[] = [];
  private open = false;
  private activeIndex = -1;
  private typeahead = '';
  private typeaheadTimer: number | null = null;
  private readonly uid = Math.random().toString(36).slice(2, 9);

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.trigger = this.query<HTMLButtonElement>('.trigger');
    this.valueEl = this.query<HTMLSpanElement>('.value');
    this.menu = this.query<HTMLDivElement>('.menu');

    this.menu.id = `fx-dropdown-menu-${this.uid}`;
    this.labelEl.id = `fx-dropdown-label-${this.uid}`;
    this.trigger.setAttribute('aria-controls', this.menu.id);

    this.trigger.addEventListener('click', this.onTriggerClick);
    this.trigger.addEventListener('keydown', this.onTriggerKeyDown);
    this.menu.addEventListener('keydown', this.onMenuKeyDown);
    this.menu.addEventListener('click', this.onMenuClick);
    this.menu.addEventListener('pointermove', this.onMenuPointerMove);
    this.menu.addEventListener('toggle', this.onToggle);
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    this.setAttribute('value', next);
  }

  public get isOpen(): boolean {
    return this.open;
  }

  protected sync(): void {
    if (!this.trigger) return;

    const label = this.getAttribute('label') ?? '';
    const disabled = this.flag('disabled');

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;
    if (label) this.trigger.setAttribute('aria-labelledby', this.labelEl.id);
    else this.trigger.removeAttribute('aria-labelledby');

    this.trigger.disabled = disabled;

    this.options = parseOptions(this.getAttribute('options'));
    this.renderOptions();
    this.renderValue();
  }

  private renderOptions(): void {
    this.menu.replaceChildren();
    this.optionNodes = [];

    if (this.options.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'No options';
      this.menu.append(empty);
      return;
    }

    const selected = this.value;

    this.options.forEach((option, index) => {
      // `role="option"` nodes must not be focusable widgets; focus stays on the
      // listbox and moves via aria-activedescendant.
      const node = document.createElement('div');
      node.className = 'option';
      node.dataset.value = option.value;
      node.id = `${this.menu.id}-option-${index}`;
      node.setAttribute('role', 'option');
      node.setAttribute('aria-selected', String(option.value === selected));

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

      if (option.shortcut) {
        const shortcut = document.createElement('span');
        shortcut.className = 'option-shortcut';
        shortcut.textContent = option.shortcut;
        node.append(shortcut);
      }

      node.insertAdjacentHTML('beforeend', CHECK_ICON);

      this.menu.append(node);
      this.optionNodes.push(node);
    });
  }

  private renderValue(): void {
    const selected = this.options.find((option) => option.value === this.value);
    const placeholder = this.getAttribute('placeholder') ?? 'Select…';

    if (selected) {
      this.valueEl.textContent = selected.label;
      this.valueEl.removeAttribute('data-placeholder');
    } else {
      this.valueEl.textContent = placeholder;
      this.valueEl.setAttribute('data-placeholder', '');
    }

    for (const node of this.optionNodes) {
      node.setAttribute('aria-selected', String(node.dataset.value === this.value));
    }
  }

  private show(): void {
    if (this.open || this.flag('disabled')) return;
    this.open = true;
    this.trigger.setAttribute('aria-expanded', 'true');

    // A reopen can land mid-exit. Cancel the dismiss tween and reset the
    // popover before promoting it, or the leftover `hidePopover()` in its
    // onComplete would close the menu the user just opened.
    gsap.killTweensOf([this.menu, ...this.optionNodes]);
    gsap.set(this.menu, { clearProps: 'opacity,transform,translate,scale,rotate' });
    this.menu.removeAttribute('data-open');

    const selectedIndex = this.options.findIndex((option) => option.value === this.value);
    this.setActive(selectedIndex >= 0 ? selectedIndex : 0);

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

    // Focus the listbox so aria-activedescendant and arrow keys work.
    this.menu.focus({ preventScroll: true });
    playTick();
  }

  private hide(returnFocus: boolean): void {
    if (!this.open) return;
    this.open = false;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.clearActive();

    if (prefersReducedMotion()) {
      this.finishHide();
      if (returnFocus) this.trigger.focus();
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
        // Only finish if the menu was not reopened while exiting.
        if (!this.open) this.finishHide();
        if (returnFocus && !this.open) this.trigger.focus();
      },
    });
  }

  private finishHide(): void {
    gsap.set(this.menu, { clearProps: 'all' });
    this.trigger.setAttribute('aria-expanded', 'false');
    this.menu.removeAttribute('data-open');

    if (typeof this.menu.hidePopover === 'function' && this.menu.matches(':popover-open')) {
      try {
        this.menu.hidePopover();
      } catch {
        // Already closed by the UA.
      }
    }
  }

  /**
   * Placement fallback for browsers without CSS anchor positioning. The CSS
   * path positions declaratively, so this only writes inline coordinates when
   * `anchor()` is unsupported.
   */
  private place(): void {
    if (supportsAnchorPositioning()) {
      this.menu.removeAttribute('style');
      return;
    }

    const rect = this.trigger.getBoundingClientRect();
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

    // Reveal from the anchored edge: compressed on Y, offset, fading — then a
    // spring overshoot back to rest.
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

  private setActive(index: number): void {
    if (this.optionNodes.length === 0) {
      this.activeIndex = -1;
      this.menu.removeAttribute('aria-activedescendant');
      return;
    }

    for (const node of this.optionNodes) node.removeAttribute('data-active');

    const bounded = Math.max(0, Math.min(this.optionNodes.length - 1, index));
    this.activeIndex = bounded;

    const node = this.optionNodes[bounded];
    node.setAttribute('data-active', '');
    this.menu.setAttribute('aria-activedescendant', node.id);

    const nodeTop = node.offsetTop;
    const nodeBottom = nodeTop + node.offsetHeight;
    if (nodeTop < this.menu.scrollTop) {
      this.menu.scrollTop = nodeTop - 4;
    } else if (nodeBottom > this.menu.scrollTop + this.menu.clientHeight) {
      this.menu.scrollTop = nodeBottom - this.menu.clientHeight + 4;
    }
  }

  private clearActive(): void {
    for (const node of this.optionNodes) node.removeAttribute('data-active');
    this.menu.removeAttribute('aria-activedescendant');
    this.activeIndex = -1;
  }

  private commit(index: number): void {
    const option = this.options[index];
    if (!option) return;

    const unchanged = option.value === this.value;
    this.hide(true);
    if (unchanged) return;

    this.setAttribute('value', option.value);
    this.renderValue();

    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { value: option.value, index },
        bubbles: true,
        composed: true,
      }),
    );

    playTick();
  }

  private onTriggerClick = (): void => {
    if (this.open) this.hide(true);
    else this.show();
  };

  private onTriggerKeyDown = (event: KeyboardEvent): void => {
    if (this.flag('disabled')) return;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!this.open) this.show();
        break;
      default:
        break;
    }
  };

  private onMenuKeyDown = (event: KeyboardEvent): void => {
    const count = this.optionNodes.length;
    if (count === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.setActive(this.activeIndex + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.setActive(this.activeIndex < 0 ? count - 1 : this.activeIndex - 1);
        break;
      case 'Home':
        event.preventDefault();
        this.setActive(0);
        break;
      case 'End':
        event.preventDefault();
        this.setActive(count - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.activeIndex >= 0) this.commit(this.activeIndex);
        break;
      case 'Escape':
        // Stop the popover's own light-dismiss so the exit tween can play.
        event.preventDefault();
        event.stopPropagation();
        this.hide(true);
        break;
      case 'Tab':
        this.hide(false);
        break;
      default:
        if (event.key.length === 1 && /\S/.test(event.key)) {
          event.preventDefault();
          this.jumpToTypeahead(event.key);
        }
        break;
    }
  };

  private jumpToTypeahead(character: string): void {
    this.typeahead += character.toLowerCase();
    if (this.typeaheadTimer !== null) window.clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = window.setTimeout(() => {
      this.typeahead = '';
      this.typeaheadTimer = null;
    }, 500);

    const query = this.typeahead;
    const start = this.activeIndex >= 0 ? this.activeIndex : 0;

    for (let i = 0; i < this.options.length; i += 1) {
      const index = (start + i) % this.options.length;
      if (this.options[index].label.toLowerCase().startsWith(query)) {
        this.setActive(index);
        return;
      }
    }
  }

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

  /** Popover light-dismiss (Escape, outside click) closes through this event. */
  private onToggle = (event: Event): void => {
    const toggleEvent = event as Event & { newState?: string };
    if (toggleEvent.newState === 'closed' && this.open) {
      this.open = false;
      this.trigger.setAttribute('aria-expanded', 'false');
      this.clearActive();
      gsap.set(this.menu, { clearProps: 'all' });
      this.menu.removeAttribute('data-open');
    }
  };

  disconnectedCallback(): void {
    if (this.typeaheadTimer !== null) window.clearTimeout(this.typeaheadTimer);
    gsap.killTweensOf([this.menu, ...this.optionNodes]);
  }
}

if (!customElements.get('fx-dropdown')) {
  customElements.define('fx-dropdown', FxDropdown);
}
