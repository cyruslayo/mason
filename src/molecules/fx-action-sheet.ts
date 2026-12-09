import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  ACTION_SHEET_MOTION,
  actionSheetEnterVars,
  actionSheetExitVars,
} from '../tokens/motion';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-icon';

export interface ActionSheetItem {
  id: string;
  /** Concise visible label, e.g. "Edit". */
  label: string;
  /** Optional fuller accessible name, e.g. "Edit Annual Gala". */
  ariaLabel?: string;
  icon?: string;
  destructive?: boolean;
  disabled?: boolean;
}

interface DragSample {
  y: number;
  t: number;
}

const deepActiveElement = (): HTMLElement | null => {
  if (typeof document === 'undefined') return null;
  let active: Element | null = document.activeElement;
  while (active && active.shadowRoot && active.shadowRoot.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active instanceof HTMLElement ? active : null;
};

const parseItems = (raw: string | null): ActionSheetItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ActionSheetItem =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as ActionSheetItem).id === 'string' &&
          typeof (item as ActionSheetItem).label === 'string',
      )
      .map((item) => ({
        id: item.id,
        label: item.label,
        ariaLabel: typeof item.ariaLabel === 'string' ? item.ariaLabel : undefined,
        icon: typeof item.icon === 'string' ? item.icon : undefined,
        destructive: Boolean(item.destructive),
        disabled: Boolean(item.disabled),
      }));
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
    padding: 0 8px max(12px, env(safe-area-inset-bottom, 12px));
    border: 0;
    background: transparent;
    color: var(--fx-ink);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    overflow: hidden;
  }

  .dialog:not([open]) {
    display: none;
  }

  .dialog::backdrop {
    background: color-mix(in srgb, #050608 55%, transparent);
    backdrop-filter: blur(0px);
    animation: fx-sheet-backdrop-in 420ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
  }

  .dialog[data-closing]::backdrop {
    animation: fx-sheet-backdrop-out 200ms ease forwards;
  }

  @keyframes fx-sheet-backdrop-in {
    from { opacity: 0; backdrop-filter: blur(0px); }
    to { opacity: 1; backdrop-filter: blur(4px); }
  }

  @keyframes fx-sheet-backdrop-out {
    from { opacity: 1; backdrop-filter: blur(4px); }
    to { opacity: 0; backdrop-filter: blur(0px); }
  }

  .sheet {
    width: 100%;
    max-width: 480px;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    will-change: transform;
  }

  .group {
    display: flex;
    flex-direction: column;
    background: var(--fx-surface-elevated);
    border: 1px solid var(--fx-border-strong);
    border-radius: var(--fx-radius-lg, 14px);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    overflow: hidden;
  }

  .handle {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 24px;
    padding: 8px 0 4px;
    cursor: grab;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
  }

  .grip {
    width: 40px;
    height: 4px;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-border-strong);
  }

  .header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 8px 16px 12px;
    text-align: center;
    border-bottom: 1px solid var(--fx-border);
  }

  .heading {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink);
  }

  .description {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    line-height: 1.4;
  }

  .actions {
    display: flex;
    flex-direction: column;
  }

  .action-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    min-height: 48px;
    padding: 12px 16px;
    border: 0;
    background: transparent;
    color: var(--fx-accent-text);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-medium, 500);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 140ms ease;
  }

  .action-btn + .action-btn {
    border-top: 1px solid var(--fx-border);
  }

  .action-btn:hover:not(:disabled) {
    background: var(--fx-surface-hover);
  }

  .action-btn[data-destructive="true"] {
    color: var(--fx-danger-text);
  }

  .action-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .cancel-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 48px;
    margin-top: 8px;
    padding: 12px 16px;
    border: 1px solid var(--fx-border-strong);
    border-radius: var(--fx-radius-lg, 14px);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    cursor: pointer;
    box-shadow: var(--fx-shadow-sm);
    -webkit-tap-highlight-color: transparent;
    transition: background-color 140ms ease;
  }

  .cancel-btn:hover {
    background: var(--fx-surface-hover);
  }

  .action-btn:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
    position: relative;
    z-index: 1;
  }

  .cancel-btn:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring), var(--fx-shadow-sm);
  }

  @media (prefers-reduced-motion: reduce) {
    .dialog::backdrop,
    .dialog[data-closing]::backdrop {
      animation: none;
      opacity: 1;
      backdrop-filter: blur(3px);
    }
  }
`;

const content = `
  <dialog class="dialog" part="dialog">
    <div class="sheet" part="sheet">
      <div class="group" part="group">
        <div class="handle" part="handle"><span class="grip"></span></div>
        <div class="header" part="header" hidden>
          <h2 class="heading" part="heading" hidden></h2>
          <p class="description" part="description" hidden></p>
        </div>
        <div class="actions" part="actions"></div>
      </div>
      <button type="button" class="cancel-btn" part="cancel"></button>
    </div>
  </dialog>
`;

export class FxActionSheet extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['open', 'heading', 'description', 'cancel-label', 'actions'];
  }

  private dialog!: HTMLDialogElement;
  private sheetEl!: HTMLDivElement;
  private handleEl!: HTMLDivElement;
  private headerEl!: HTMLDivElement;
  private headingEl!: HTMLHeadingElement;
  private descriptionEl!: HTMLParagraphElement;
  private actionsEl!: HTMLDivElement;
  private cancelBtn!: HTMLButtonElement;

  private readonly uid = nextUid('fx-action-sheet');
  private items: ActionSheetItem[] = [];
  private itemsSig = '';
  private isOpenState = false;
  private closing = false;
  private didInit = false;
  private previousFocus: HTMLElement | null = null;

  private dragging = false;
  private dragStartY = 0;
  private dragOffset = 0;
  private dragSamples: DragSample[] = [];
  private dragSpring: SpringValue | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.dialog = this.query<HTMLDialogElement>('.dialog');
    this.sheetEl = this.query<HTMLDivElement>('.sheet');
    this.handleEl = this.query<HTMLDivElement>('.handle');
    this.headerEl = this.query<HTMLDivElement>('.header');
    this.headingEl = this.query<HTMLHeadingElement>('.heading');
    this.descriptionEl = this.query<HTMLParagraphElement>('.description');
    this.actionsEl = this.query<HTMLDivElement>('.actions');
    this.cancelBtn = this.query<HTMLButtonElement>('.cancel-btn');

    this.headingEl.id = `${this.uid}-heading`;

    this.actionsEl.addEventListener('click', this.onActionClick);
    this.cancelBtn.addEventListener('click', this.onCancelBtnClick);
    this.dialog.addEventListener('cancel', this.onNativeCancel);
    this.dialog.addEventListener('click', this.onBackdropClick);
    this.dialog.addEventListener('close', this.onNativeClose);

    this.handleEl.addEventListener('pointerdown', this.onPointerDown);
    this.handleEl.addEventListener('pointermove', this.onPointerMove);
    this.handleEl.addEventListener('pointerup', this.onPointerUp);
    this.handleEl.addEventListener('pointercancel', this.onPointerUp);
  }

  public get open(): boolean {
    return this.isOpenState;
  }

  public set open(val: boolean) {
    if (val) this.setAttribute('open', '');
    else this.removeAttribute('open');
  }

  public get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  public set heading(val: string) {
    if (val) this.setAttribute('heading', val);
    else this.removeAttribute('heading');
  }

  public get description(): string {
    return this.getAttribute('description') ?? '';
  }

  public set description(val: string) {
    if (val) this.setAttribute('description', val);
    else this.removeAttribute('description');
  }

  public get cancelLabel(): string {
    return this.getAttribute('cancel-label') ?? 'Cancel';
  }

  public set cancelLabel(val: string) {
    this.setAttribute('cancel-label', val);
  }

  public get actions(): ActionSheetItem[] {
    return this.items;
  }

  public set actions(val: ActionSheetItem[]) {
    this.items = Array.isArray(val) ? val : [];
    this.setAttribute('actions', JSON.stringify(this.items));
  }

  public show(): void {
    if (this.isOpenState && !this.closing) return;
    this.setAttribute('open', '');
  }

  public close(reason = 'api'): void {
    if (!this.isOpenState) return;
    this.requestClose(reason, false);
  }

  protected sync(): void {
    if (!this.dialog) return;

    const heading = this.getAttribute('heading') ?? '';
    const description = this.getAttribute('description') ?? '';
    const cancelLabel = this.getAttribute('cancel-label') ?? 'Cancel';

    this.headingEl.textContent = heading;
    this.headingEl.hidden = heading.length === 0;
    this.descriptionEl.textContent = description;
    this.descriptionEl.hidden = description.length === 0;
    this.headerEl.hidden = heading.length === 0 && description.length === 0;
    this.cancelBtn.textContent = cancelLabel;

    if (heading) this.dialog.setAttribute('aria-labelledby', this.headingEl.id);
    else this.dialog.removeAttribute('aria-labelledby');

    this.items = parseItems(this.getAttribute('actions'));
    const nextSig = JSON.stringify(this.items);
    if (nextSig !== this.itemsSig) {
      this.itemsSig = nextSig;
      this.renderActions();
    }

    const want = this.flag('open');
    if (!this.didInit) {
      this.didInit = true;
      if (want) this.openUp(false);
      return;
    }

    if (want) {
      if (this.closing) {
        this.closing = false;
        this.dialog.removeAttribute('data-closing');
      } else if (!this.isOpenState) {
        this.openUp(true);
      }
    } else if (this.isOpenState && !this.closing) {
      this.requestClose('programmatic', false);
    }
  }

  private renderActions(): void {
    const nodes = this.items.map((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn';
      btn.setAttribute('part', `action-${item.id}`);
      btn.dataset.actionId = item.id;
      if (item.ariaLabel) btn.setAttribute('aria-label', item.ariaLabel);
      if (item.destructive) btn.dataset.destructive = 'true';
      if (item.disabled) btn.disabled = true;

      if (item.icon) {
        const icon = document.createElement('fx-icon');
        icon.setAttribute('name', item.icon);
        icon.setAttribute('size', 'sm');
        icon.setAttribute('aria-hidden', 'true');
        btn.append(icon);
      }

      const label = document.createElement('span');
      label.textContent = item.label;
      btn.append(label);
      return btn;
    });
    this.actionsEl.replaceChildren(...nodes);
  }

  private openUp(animate: boolean): void {
    if (this.isOpenState) return;
    this.isOpenState = true;
    this.dragging = false;
    this.dragOffset = 0;
    this.previousFocus = deepActiveElement();
    this.dialog.removeAttribute('data-closing');

    try {
      if (!this.dialog.open) this.dialog.showModal();
    } catch {
      this.dialog.setAttribute('open', '');
    }

    gsap.killTweensOf(this.sheetEl);
    if (!animate || prefersReducedMotion()) {
      gsap.set(this.sheetEl, { y: 0, opacity: 1 });
    } else {
      const vars = actionSheetEnterVars();
      gsap.fromTo(
        this.sheetEl,
        { y: 48, opacity: 0 },
        { y: 0, opacity: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
      );
    }

    playTick();
  }

  private requestClose(reason: string, drag: boolean): void {
    if (!this.isOpenState || this.closing) return;
    this.closing = true;
    this.dialog.dataset.closing = '';

    this.dragSpring?.destroy();
    this.dragSpring = null;

    const finish = (): void => this.finishClose(reason);

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const vars = actionSheetExitVars();
    gsap.killTweensOf(this.sheetEl);
    gsap.to(this.sheetEl, {
      y: drag ? this.sheetEl.offsetHeight : 36,
      opacity: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
      onComplete: finish,
    });
  }

  private finishClose(reason: string): void {
    this.closing = false;
    this.isOpenState = false;
    this.dialog.removeAttribute('data-closing');
    gsap.set(this.sheetEl, { clearProps: 'transform,opacity' });

    // Decide before closing the native dialog: if an action handler moved focus
    // into a newly opened confirm dialog (or another control), we must not yank
    // it back to the original trigger.
    const active = deepActiveElement();
    const focusMovedAway =
      active !== null &&
      active !== document.body &&
      active !== document.documentElement &&
      !this.contains(active) &&
      !(this.shadowRoot?.contains(active) ?? false);

    if (this.dialog.open) this.dialog.close();
    if (this.hasAttribute('open')) this.removeAttribute('open');

    const restore = this.previousFocus;
    this.previousFocus = null;
    if (!focusMovedAway && restore && restore.isConnected) {
      try {
        restore.focus({ preventScroll: true });
      } catch {
        // Ignore if element is no longer focusable.
      }
    }

    this.dispatchEvent(
      new CustomEvent('fx-close', {
        detail: { reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onActionClick = (event: MouseEvent): void => {
    const btn = event
      .composedPath()
      .find(
        (node): node is HTMLButtonElement =>
          node instanceof Node && node instanceof HTMLButtonElement && node.classList.contains('action-btn'),
      );
    if (!btn || btn.disabled) return;
    const item = this.items.find((entry) => entry.id === btn.dataset.actionId);
    if (!item) return;

    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { id: item.id, action: item },
        bubbles: true,
        composed: true,
      }),
    );
    this.requestClose('select', false);
  };

  private dispatchRequestClose(reason: string): boolean {
    return this.dispatchEvent(
      new CustomEvent('fx-request-close', {
        bubbles: true,
        composed: true,
        cancelable: true,
        detail: { reason },
      }),
    );
  }

  private onCancelBtnClick = (): void => {
    if (!this.dispatchRequestClose('cancel')) return;
    this.requestClose('cancel', false);
  };

  private onNativeCancel = (event: Event): void => {
    event.preventDefault();
    if (!this.dispatchRequestClose('escape')) return;
    this.requestClose('escape', false);
  };

  private onBackdropClick = (event: MouseEvent): void => {
    if (event.target === this.dialog) {
      if (!this.dispatchRequestClose('backdrop')) return;
      this.requestClose('backdrop', false);
    }
  };

  private onNativeClose = (): void => {
    if (this.isOpenState && !this.closing) {
      this.isOpenState = false;
      if (this.hasAttribute('open')) this.removeAttribute('open');
    }
  };

  private onPointerDown = (event: PointerEvent): void => {
    if (!this.isOpenState || this.closing) return;
    this.dragging = true;
    this.dragOffset = 0;
    this.dragStartY = event.clientY;
    this.dragSamples = [{ y: event.clientY, t: performance.now() }];

    try {
      this.handleEl.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if capture is unavailable.
    }

    this.dragSpring?.destroy();
    this.dragSpring = new SpringValue(0, {
      stiffness: ACTION_SHEET_MOTION.spring.stiffness,
      damping: ACTION_SHEET_MOTION.spring.damping,
      mass: ACTION_SHEET_MOTION.spring.mass,
      restDelta: 0.5,
      restVelocity: 0.5,
      onUpdate: (value) => {
        if (this.sheetEl) {
          this.sheetEl.style.transform = `translateY(${Math.max(0, value).toFixed(2)}px)`;
        }
      },
      onRest: () => {
        if (this.sheetEl && this.dragSpring?.target === 0) {
          this.sheetEl.style.transform = '';
        }
      },
    });
    gsap.killTweensOf(this.sheetEl);
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.dragging) return;
    const now = performance.now();
    this.dragOffset = Math.max(0, event.clientY - this.dragStartY);
    this.dragSamples.push({ y: event.clientY, t: now });
    while (this.dragSamples.length > 2 && now - this.dragSamples[0].t > 90) {
      this.dragSamples.shift();
    }
    this.sheetEl.style.transform = `translateY(${this.dragOffset.toFixed(2)}px)`;
  };

  private releaseVelocity(): number {
    if (this.dragSamples.length < 2) return 0;
    const first = this.dragSamples[0];
    const last = this.dragSamples[this.dragSamples.length - 1];
    const dt = (last.t - first.t) / 1000;
    if (dt <= 0) return 0;
    return Math.max(0, (last.y - first.y) / dt);
  }

  private onPointerUp = (): void => {
    if (!this.dragging) return;
    this.dragging = false;

    const height = this.sheetEl.offsetHeight || 200;
    const velocity = this.releaseVelocity();
    const flickThreshold = ACTION_SHEET_MOTION.flickVelocity * 1000;

    if (
      this.dragOffset > height * ACTION_SHEET_MOTION.dragDismissRatio ||
      velocity > flickThreshold
    ) {
      this.dragSpring?.destroy();
      this.dragSpring = null;
      this.requestClose('drag', true);
      return;
    }

    if (prefersReducedMotion() || !this.dragSpring) {
      this.dragSpring?.destroy();
      this.dragSpring = null;
      this.sheetEl.style.transform = '';
      return;
    }

    this.dragSpring.snap(this.dragOffset);
    this.dragSpring.setTarget(0, velocity);
  };

  disconnectedCallback(): void {
    this.dragSpring?.destroy();
    this.dragSpring = null;
    this.dragging = false;
  }
}

if (!customElements.get('fx-action-sheet')) {
  customElements.define('fx-action-sheet', FxActionSheet);
}
