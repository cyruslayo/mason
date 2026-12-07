import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { BULK_BAR_MOTION, bulkBarExitVars } from '../tokens/motion-8b';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-icon';
import '../atoms/fx-number-flow';

export type BulkBarActionVariant = 'default' | 'accent' | 'danger';
export type BulkBarPosition = 'floating' | 'inline';

export interface BulkBarAction {
  id: string;
  label: string;
  icon?: string;
  variant?: BulkBarActionVariant;
  disabled?: boolean;
}

const VARIANTS: readonly BulkBarActionVariant[] = ['default', 'accent', 'danger'];
const POSITIONS: readonly BulkBarPosition[] = ['floating', 'inline'];

const normalizeActions = (raw: unknown): BulkBarAction[] => {
  if (!Array.isArray(raw)) return [];
  const out: BulkBarAction[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<BulkBarAction>;
    if (typeof item.id !== 'string' || typeof item.label !== 'string') continue;
    out.push({
      id: item.id,
      label: item.label,
      icon: typeof item.icon === 'string' && item.icon.length > 0 ? item.icon : undefined,
      variant: VARIANTS.includes(item.variant as BulkBarActionVariant)
        ? item.variant
        : 'default',
      disabled: item.disabled === true,
    });
  }
  return out;
};

const parseActionsAttr = (raw: string | null): BulkBarAction[] => {
  if (!raw) return [];
  try {
    return normalizeActions(JSON.parse(raw));
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_nav-offset: 0px;
    --_ty: 0px;

    display: block;
  }

  :host([hidden]) { display: none !important; }
  [hidden] { display: none !important; }

  .bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 12px;
    padding: 10px 12px 10px 14px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    box-shadow: var(--fx-shadow-md);
    will-change: transform, opacity;
    max-width: 100%;
    box-sizing: border-box;
  }

  :host(:not([position="inline"])) .bar {
    position: fixed;
    left: 50%;
    bottom: calc(max(16px, env(safe-area-inset-bottom, 0px)) + var(--_nav-offset, 0px));
    z-index: 40;
    width: max-content;
    max-width: calc(100vw - 24px);
    transform: translate3d(-50%, var(--_ty, 0px), 0);
  }

  :host([position="inline"]) .bar {
    position: relative;
    width: 100%;
    transform: translate3d(0, var(--_ty, 0px), 0);
  }

  .status {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
    padding: 0 2px;
    white-space: nowrap;
    flex: none;
  }

  .count-flow {
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-accent-text);
  }

  .count-label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink);
  }

  .divider {
    width: 1px;
    height: 20px;
    background: var(--fx-border-strong);
    flex: none;
  }

  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 0;
  }

  .custom-slot {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .custom-slot:empty {
    display: none;
  }

  .action-btn,
  .clear-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 34px;
    padding: 0 12px;
    border-radius: var(--fx-radius-sm, 6px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface);
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
  }

  .action-btn:hover:not(:disabled),
  .clear-btn:hover:not(:disabled) {
    background: var(--fx-surface-hover);
  }

  .action-btn:focus-visible,
  .clear-btn:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .action-btn[data-variant="accent"] {
    background: var(--fx-accent);
    border-color: var(--fx-accent);
    color: var(--fx-on-accent);
  }

  .action-btn[data-variant="accent"]:hover:not(:disabled) {
    filter: brightness(1.06);
    background: var(--fx-accent);
  }

  .action-btn[data-variant="danger"] {
    color: var(--fx-danger-text);
    border-color: color-mix(in oklch, var(--fx-danger) 32%, var(--fx-border-strong));
    background: color-mix(in oklch, var(--fx-danger) 10%, var(--fx-surface));
  }

  .action-btn[data-variant="danger"]:hover:not(:disabled) {
    background: color-mix(in oklch, var(--fx-danger) 16%, var(--fx-surface));
  }

  .action-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .clear-btn {
    margin-left: auto;
    border-color: transparent;
    background: transparent;
    color: var(--fx-ink-muted);
  }

  .clear-btn:hover {
    color: var(--fx-ink);
    background: var(--fx-surface-hover);
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  @media (max-width: 640px), (pointer: coarse) {
    .action-btn,
    .clear-btn {
      min-height: 44px;
      padding: 0 14px;
    }

    .divider {
      display: none;
    }
  }
`;

const content = `
  <div class="bar" part="bar" role="region" aria-label="Bulk actions" hidden>
    <div class="status" part="status">
      <fx-number-flow class="count-flow" value="0" duration="0.28"></fx-number-flow>
      <span class="count-label"></span>
    </div>
    <span class="divider" aria-hidden="true"></span>
    <div class="actions" part="actions"></div>
    <div class="custom-slot" part="slot"><slot></slot></div>
    <button type="button" class="clear-btn" part="clear"></button>
  </div>
  <span class="sr" role="status" aria-live="polite" aria-atomic="true"></span>
`;

export class FxBulkBar extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'count',
      'open',
      'position',
      'actions',
      'clear-label',
      'singular-label',
      'plural-label',
      'nav-offset',
    ];
  }

  private barEl!: HTMLDivElement;
  private countFlowEl!: HTMLElement & { value: number };
  private countLabelEl!: HTMLSpanElement;
  private actionsEl!: HTMLDivElement;
  private clearBtn!: HTMLButtonElement;
  private liveEl!: HTMLSpanElement;

  private _count = 0;
  private countFromProp = false;
  private _actions: BulkBarAction[] = [];
  private actionsFromProp = false;
  private actionMap = new Map<string, HTMLButtonElement>();
  private renderedActionsSig = '';

  private visibleState = false;
  private hasSyncedOnce = false;
  private lastAnnouncedCount = -1;
  private enterSpring: SpringValue | null = null;
  private exitTween: gsap.core.Tween | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.barEl = this.query<HTMLDivElement>('.bar');
    this.countFlowEl = this.query<HTMLElement & { value: number }>('.count-flow');
    this.countLabelEl = this.query<HTMLSpanElement>('.count-label');
    this.actionsEl = this.query<HTMLDivElement>('.actions');
    this.clearBtn = this.query<HTMLButtonElement>('.clear-btn');
    this.liveEl = this.query<HTMLSpanElement>('.sr');

    this.actionsEl.addEventListener('click', this.onActionClick);
    this.clearBtn.addEventListener('click', this.onClearClick);
    this.barEl.addEventListener('keydown', this.onBarKeydown);

    // Reconcile pre-connect property assignments.
    if (Object.prototype.hasOwnProperty.call(this, 'count')) {
      const preCount = (this as unknown as { count?: unknown }).count;
      delete (this as unknown as { count?: unknown }).count;
      const num = Number(preCount);
      this._count = Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
      this.countFromProp = true;
    } else if (this.hasAttribute('count')) {
      const num = Number(this.getAttribute('count'));
      this._count = Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
    }

    if (Object.prototype.hasOwnProperty.call(this, 'actions')) {
      const preActions = (this as unknown as { actions?: unknown }).actions;
      delete (this as unknown as { actions?: unknown }).actions;
      this._actions = normalizeActions(preActions);
      this.actionsFromProp = true;
    } else if (this.hasAttribute('actions')) {
      this._actions = parseActionsAttr(this.getAttribute('actions'));
    }

    this.enterSpring = new SpringValue(0, {
      ...BULK_BAR_MOTION.spring,
      onUpdate: (p) => {
        if (!this.barEl || !this.visibleState) return;
        const ty = (1 - p) * BULK_BAR_MOTION.enterY;
        this.style.setProperty('--_ty', `${ty.toFixed(2)}px`);
        this.barEl.style.opacity = String(Math.max(0, Math.min(1, p)));
      },
      onRest: (p) => {
        if (!this.barEl || !this.visibleState) return;
        if (p >= 0.999) {
          this.style.setProperty('--_ty', '0px');
          this.barEl.style.opacity = '1';
        }
      },
    });
  }

  disconnectedCallback(): void {
    this.enterSpring?.destroy();
    this.enterSpring = null;
    this.exitTween?.kill();
    this.exitTween = null;
  }

  override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if (oldValue === newValue) return;
    if (name === 'count') {
      this.countFromProp = false;
      const num = Number(newValue);
      this._count = Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
    } else if (name === 'actions') {
      this.actionsFromProp = false;
      this._actions = parseActionsAttr(newValue);
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  public get count(): number {
    return this._count;
  }

  public set count(val: number) {
    const num = Number(val);
    const next = Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
    this._count = next;
    this.countFromProp = true;
    setAttr(this, 'count', String(next));
    if (this.barEl) this.sync();
  }

  public get open(): boolean {
    return this.flag('open');
  }

  public set open(val: boolean) {
    this.toggleAttribute('open', Boolean(val));
  }

  public get position(): BulkBarPosition {
    const raw = this.getAttribute('position');
    return POSITIONS.includes(raw as BulkBarPosition) ? (raw as BulkBarPosition) : 'floating';
  }

  public set position(val: BulkBarPosition) {
    const safe = POSITIONS.includes(val) ? val : 'floating';
    setAttr(this, 'position', safe);
  }

  public get actions(): BulkBarAction[] {
    return this._actions;
  }

  public set actions(val: BulkBarAction[]) {
    this._actions = normalizeActions(val);
    this.actionsFromProp = true;
    if (this.barEl) this.sync();
  }

  public get clearLabel(): string {
    return this.getAttribute('clear-label') ?? 'Clear';
  }

  public set clearLabel(val: string) {
    setAttr(this, 'clear-label', val || 'Clear');
  }

  public get singularLabel(): string {
    return this.getAttribute('singular-label') ?? 'item selected';
  }

  public set singularLabel(val: string) {
    setAttr(this, 'singular-label', val || 'item selected');
  }

  public get pluralLabel(): string {
    return this.getAttribute('plural-label') ?? 'items selected';
  }

  public set pluralLabel(val: string) {
    setAttr(this, 'plural-label', val || 'items selected');
  }

  public get navOffset(): string {
    return this.getAttribute('nav-offset') ?? '0px';
  }

  public set navOffset(val: string) {
    if (val) setAttr(this, 'nav-offset', val);
    else this.removeAttribute('nav-offset');
  }

  protected sync(): void {
    if (!this.barEl) return;

    if (!this.countFromProp && this.hasAttribute('count')) {
      const num = Number(this.getAttribute('count'));
      this._count = Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
    }

    if (!this.actionsFromProp && this.hasAttribute('actions')) {
      this._actions = parseActionsAttr(this.getAttribute('actions'));
    }

    setAttr(this, 'position', this.position);
    const navOffset = this.getAttribute('nav-offset');
    this.style.setProperty('--_nav-offset', navOffset ? navOffset : '0px');

    const unitLabel = this._count === 1 ? this.singularLabel : this.pluralLabel;
    this.countFlowEl.setAttribute('value', String(this._count));
    this.countLabelEl.textContent = unitLabel;
    this.clearBtn.textContent = this.clearLabel;

    if (this._count !== this.lastAnnouncedCount) {
      this.lastAnnouncedCount = this._count;
      this.liveEl.textContent = this._count > 0 ? `${this._count} ${unitLabel}` : 'Selection cleared';
    }

    this.reconcileActions();

    const nextVisible = this._count > 0 || this.flag('open');
    this.applyVisibility(nextVisible);
  }

  private reconcileActions(): void {
    const sig = JSON.stringify(this._actions);
    if (sig === this.renderedActionsSig) return;
    this.renderedActionsSig = sig;

    const nextIds = new Set(this._actions.map((a) => a.id));
    for (const [id, btn] of this.actionMap) {
      if (!nextIds.has(id)) {
        btn.remove();
        this.actionMap.delete(id);
      }
    }

    this._actions.forEach((action, index) => {
      let btn = this.actionMap.get(action.id);
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'action-btn';
        btn.setAttribute('part', 'action');
        btn.dataset.actionId = action.id;
        this.actionMap.set(action.id, btn);
      }

      btn.dataset.variant = action.variant ?? 'default';
      btn.disabled = Boolean(action.disabled);

      // Update icon + label in place without replacing the button element itself.
      const existingIcon = btn.querySelector('fx-icon');
      if (action.icon) {
        const iconEl = existingIcon ?? document.createElement('fx-icon');
        iconEl.setAttribute('name', action.icon);
        iconEl.setAttribute('size', 'sm');
        if (!existingIcon) btn.prepend(iconEl);
      } else if (existingIcon) {
        existingIcon.remove();
      }

      let labelSpan = btn.querySelector<HTMLSpanElement>('.action-label');
      if (!labelSpan) {
        labelSpan = document.createElement('span');
        labelSpan.className = 'action-label';
        btn.append(labelSpan);
      }
      labelSpan.textContent = action.label;

      const currentAtIndex = this.actionsEl.children[index];
      if (currentAtIndex !== btn) {
        this.actionsEl.insertBefore(btn, currentAtIndex ?? null);
      }
    });
  }

  private applyVisibility(nextVisible: boolean): void {
    if (!this.hasSyncedOnce) {
      this.hasSyncedOnce = true;
      this.visibleState = nextVisible;
      this.barEl.hidden = !nextVisible;
      if (nextVisible) {
        this.enterSpring?.snap(1);
        this.style.setProperty('--_ty', '0px');
        this.barEl.style.opacity = '1';
      } else {
        this.enterSpring?.snap(0);
        this.style.setProperty('--_ty', `${BULK_BAR_MOTION.enterY}px`);
        this.barEl.style.opacity = '0';
      }
      return;
    }

    if (nextVisible === this.visibleState) return;
    this.visibleState = nextVisible;

    if (nextVisible) {
      this.exitTween?.kill();
      this.exitTween = null;
      this.barEl.hidden = false;
      if (prefersReducedMotion()) {
        this.enterSpring?.snap(1);
        this.style.setProperty('--_ty', '0px');
        this.barEl.style.opacity = '1';
      } else {
        this.enterSpring?.snap(0);
        this.enterSpring?.setTarget(1);
      }
    } else {
      this.enterSpring?.stop();
      if (prefersReducedMotion()) {
        this.style.setProperty('--_ty', `${BULK_BAR_MOTION.enterY}px`);
        this.barEl.style.opacity = '0';
        this.barEl.hidden = true;
        return;
      }

      const vars = bulkBarExitVars();
      const proxy = {
        ty: 0,
        opacity: Number(this.barEl.style.opacity || '1'),
      };
      this.exitTween?.kill();
      this.exitTween = gsap.to(proxy, {
        ty: BULK_BAR_MOTION.enterY,
        opacity: 0,
        duration: vars.duration,
        ease: vars.ease,
        onUpdate: () => {
          this.style.setProperty('--_ty', `${proxy.ty.toFixed(2)}px`);
          this.barEl.style.opacity = String(proxy.opacity);
        },
        onComplete: () => {
          this.exitTween = null;
          if (!this.visibleState) {
            this.barEl.hidden = true;
          }
        },
      });
    }
  }

  private emitClear(): void {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-clear', {
        detail: { count: this._count },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onActionClick = (event: MouseEvent): void => {
    const path = event.composedPath().filter((node): node is Node => node instanceof Node);
    const btn = path.find(
      (node): node is HTMLButtonElement =>
        node instanceof HTMLButtonElement && node.classList.contains('action-btn'),
    );
    if (!btn || btn.disabled) return;

    const id = btn.dataset.actionId;
    if (!id) return;
    const action = this._actions.find((a) => a.id === id);
    if (!action) return;

    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-action', {
        detail: { id: action.id, action, count: this._count },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onClearClick = (): void => {
    this.emitClear();
  };

  private onBarKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.emitClear();
    }
  };
}

if (!customElements.get('fx-bulk-bar')) {
  customElements.define('fx-bulk-bar', FxBulkBar);
}
