import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { SWIPE_ROW_MOTION, swipeRowSpringOptions } from '../tokens/motion';
import { SpringValue } from '../tokens/physics';
import '../atoms/fx-icon';

export type SwipeActionVariant = 'accent' | 'danger' | 'neutral';

export interface SwipeAction {
  id: string;
  label: string;
  icon?: string;
  variant?: SwipeActionVariant;
}

type OpenSide = 'leading' | 'trailing' | null;

const parseActions = (raw: string | null): SwipeAction[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SwipeAction =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as SwipeAction).id === 'string' &&
          typeof (item as SwipeAction).label === 'string',
      )
      .map((item) => ({
        id: item.id,
        label: item.label,
        icon: typeof item.icon === 'string' ? item.icon : undefined,
        variant:
          item.variant === 'accent' || item.variant === 'danger' || item.variant === 'neutral'
            ? item.variant
            : 'neutral',
      }));
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: block;
    width: 100%;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
  }

  :host([hidden]) {
    display: none !important;
  }

  [hidden] {
    display: none !important;
  }

  .row {
    position: relative;
    width: 100%;
    overflow: hidden;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
  }

  .row:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .tray {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: stretch;
    z-index: 0;
  }

  .tray.leading {
    left: 0;
  }

  .tray.trailing {
    right: 0;
  }

  .action-btn {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 72px;
    min-height: 44px;
    padding: 0 14px;
    border: 0;
    font: inherit;
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    line-height: 1.2;
    cursor: pointer;
    white-space: nowrap;
    -webkit-tap-highlight-color: transparent;
  }

  .action-btn:focus-visible {
    outline: none;
    position: relative;
    z-index: 2;
    box-shadow: var(--fx-ring);
  }

  .action-btn[data-variant="accent"] {
    background: var(--fx-accent);
    color: var(--fx-on-accent);
  }

  .action-btn[data-variant="danger"] {
    background: var(--fx-danger);
    color: var(--fx-on-danger, #111214);
  }

  .action-btn[data-variant="neutral"] {
    background: var(--fx-surface-hover);
    color: var(--fx-ink);
  }

  .foreground {
    position: relative;
    z-index: 1;
    width: 100%;
    background: var(--fx-surface-elevated);
    touch-action: pan-y;
    will-change: transform;
  }

  :host([disabled]) .foreground {
    pointer-events: none;
  }
`;

const content = `
  <div class="row" part="row" role="group" aria-roledescription="swipeable row" tabindex="-1">
    <div class="tray leading" part="leading-actions" hidden inert aria-hidden="true"></div>
    <div class="tray trailing" part="trailing-actions" hidden inert aria-hidden="true"></div>
    <div class="foreground" part="foreground"><slot></slot></div>
  </div>
`;

export class FxSwipeRow extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'leading-actions',
      'trailing-actions',
      'threshold',
      'full-swipe',
      'disabled',
      'label',
    ];
  }

  private rowEl!: HTMLDivElement;
  private leadingTray!: HTMLDivElement;
  private trailingTray!: HTMLDivElement;
  private foregroundEl!: HTMLDivElement;

  private leadingList: SwipeAction[] = [];
  private trailingList: SwipeAction[] = [];
  private leadingSig = '';
  private trailingSig = '';

  private spring: SpringValue | null = null;
  private openSideState: OpenSide = null;
  private currentX = 0;

  private pointerActive = false;
  private axisLocked: 'x' | 'y' | null = null;
  private startX = 0;
  private startY = 0;
  private startOffset = 0;
  private didDrag = false;
  private docListening = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.rowEl = this.query<HTMLDivElement>('.row');
    this.leadingTray = this.query<HTMLDivElement>('.tray.leading');
    this.trailingTray = this.query<HTMLDivElement>('.tray.trailing');
    this.foregroundEl = this.query<HTMLDivElement>('.foreground');

    this.spring = new SpringValue(
      0,
      swipeRowSpringOptions({
        onUpdate: (x) => {
          this.currentX = x;
          if (this.foregroundEl) {
            this.foregroundEl.style.transform = `translateX(${x.toFixed(2)}px)`;
          }
        },
        onRest: (x) => {
          this.currentX = x;
          if (this.foregroundEl && Math.abs(x) < 0.5) {
            this.foregroundEl.style.transform = '';
          }
        },
      }),
    );

    this.rowEl.addEventListener('keydown', this.onKeyDown);
    this.foregroundEl.addEventListener('pointerdown', this.onPointerDown);
    this.foregroundEl.addEventListener('pointermove', this.onPointerMove);
    this.foregroundEl.addEventListener('pointerup', this.onPointerUp);
    this.foregroundEl.addEventListener('pointercancel', this.onPointerUp);
    this.foregroundEl.addEventListener('click', this.onForegroundClick);
    this.leadingTray.addEventListener('click', this.onTrayClick);
    this.trailingTray.addEventListener('click', this.onTrayClick);
  }

  public get leadingActions(): SwipeAction[] {
    return this.leadingList;
  }

  public set leadingActions(actions: SwipeAction[]) {
    this.leadingList = Array.isArray(actions) ? actions : [];
    this.setAttribute('leading-actions', JSON.stringify(this.leadingList));
  }

  public get trailingActions(): SwipeAction[] {
    return this.trailingList;
  }

  public set trailingActions(actions: SwipeAction[]) {
    this.trailingList = Array.isArray(actions) ? actions : [];
    this.setAttribute('trailing-actions', JSON.stringify(this.trailingList));
  }

  public get threshold(): number {
    const raw = Number.parseFloat(this.getAttribute('threshold') ?? '');
    return Number.isFinite(raw) && raw > 0 ? raw : SWIPE_ROW_MOTION.revealThreshold;
  }

  public set threshold(val: number) {
    this.setAttribute('threshold', String(val));
  }

  public get fullSwipe(): boolean {
    return this.flag('full-swipe');
  }

  public set fullSwipe(val: boolean) {
    if (val) this.setAttribute('full-swipe', '');
    else this.removeAttribute('full-swipe');
  }

  public get disabled(): boolean {
    return this.flag('disabled');
  }

  public set disabled(val: boolean) {
    if (val) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  /** Accessible name for the swipeable row group (e.g. the row's entity name). */
  public get label(): string {
    return this.getAttribute('label') ?? '';
  }

  public set label(val: string) {
    if (val) this.setAttribute('label', val);
    else this.removeAttribute('label');
  }

  public openLeading(): void {
    if (this.disabled || this.leadingList.length === 0) return;
    const target = this.leadingWidth();
    this.setOpenSide('leading', target);
  }

  public openTrailing(): void {
    if (this.disabled || this.trailingList.length === 0) return;
    const target = -this.trailingWidth();
    this.setOpenSide('trailing', target);
  }

  public close(): void {
    this.setOpenSide(null, 0);
  }

  protected sync(): void {
    if (!this.rowEl) return;

    const leadingRaw = this.getAttribute('leading-actions');
    const trailingRaw = this.getAttribute('trailing-actions');

    this.leadingList = parseActions(leadingRaw);
    this.trailingList = parseActions(trailingRaw);

    const nextLeadingSig = JSON.stringify(this.leadingList);
    if (nextLeadingSig !== this.leadingSig) {
      this.leadingSig = nextLeadingSig;
      this.renderTray(this.leadingTray, this.leadingList, 'leading');
    }

    const nextTrailingSig = JSON.stringify(this.trailingList);
    if (nextTrailingSig !== this.trailingSig) {
      this.trailingSig = nextTrailingSig;
      this.renderTray(this.trailingTray, this.trailingList, 'trailing');
    }

    this.leadingTray.hidden = this.leadingList.length === 0;
    this.trailingTray.hidden = this.trailingList.length === 0;

    const label = this.getAttribute('label') ?? '';
    this.rowEl.setAttribute('role', 'group');
    if (label) this.rowEl.setAttribute('aria-label', label);
    else this.rowEl.removeAttribute('aria-label');

    this.applyTrayState();

    if (this.disabled && this.openSideState !== null) {
      this.close();
    }
  }

  /**
   * Closed trays must leave both the tab order and the accessibility tree:
   * `inert` blocks focus/click, `aria-hidden` stays for AT that ignores inert.
   */
  private applyTrayState(): void {
    this.applyTray(this.leadingTray, this.openSideState === 'leading');
    this.applyTray(this.trailingTray, this.openSideState === 'trailing');
  }

  private applyTray(tray: HTMLDivElement, open: boolean): void {
    if (!tray) return;
    tray.inert = !open;
    if (open) {
      tray.removeAttribute('inert');
      tray.removeAttribute('aria-hidden');
    } else {
      tray.setAttribute('inert', '');
      tray.setAttribute('aria-hidden', 'true');
    }
  }

  private renderTray(
    tray: HTMLDivElement,
    actions: SwipeAction[],
    side: 'leading' | 'trailing',
  ): void {
    const buttons = actions.map((action) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-btn';
      btn.setAttribute('part', `action-${action.id}`);
      btn.dataset.actionId = action.id;
      btn.dataset.side = side;
      btn.dataset.variant = action.variant ?? 'neutral';
      btn.setAttribute('aria-label', action.label);

      if (action.icon) {
        const icon = document.createElement('fx-icon');
        icon.setAttribute('name', action.icon);
        icon.setAttribute('size', 'sm');
        icon.setAttribute('aria-hidden', 'true');
        btn.append(icon);
      }

      const label = document.createElement('span');
      label.textContent = action.label;
      btn.append(label);
      return btn;
    });
    tray.replaceChildren(...buttons);
  }

  private leadingWidth(): number {
    return this.leadingTray.offsetWidth || this.leadingList.length * 72;
  }

  private trailingWidth(): number {
    return this.trailingTray.offsetWidth || this.trailingList.length * 72;
  }

  private setOpenSide(side: OpenSide, targetX: number): void {
    const changed = side !== this.openSideState;
    this.openSideState = side;
    this.applyTrayState();

    if (side !== null) this.attachOutsideListener();
    else this.detachOutsideListener();

    if (prefersReducedMotion() || !this.spring) {
      this.spring?.snap(targetX);
    } else {
      this.spring.setTarget(targetX);
    }

    if (changed) {
      this.dispatchEvent(
        new CustomEvent('fx-swipe-open', {
          detail: { side },
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  private emitAction(action: SwipeAction, side: 'leading' | 'trailing'): void {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-swipe-action', {
        detail: { id: action.id, side, action },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onTrayClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const btn = event
      .composedPath()
      .find(
        (node): node is HTMLButtonElement =>
          node instanceof Node && node instanceof HTMLButtonElement && node.classList.contains('action-btn'),
      );
    if (!btn) return;

    const side = btn.dataset.side === 'leading' ? 'leading' : 'trailing';
    const list = side === 'leading' ? this.leadingList : this.trailingList;
    const action = list.find((item) => item.id === btn.dataset.actionId);
    if (!action) return;

    this.emitAction(action, side);
    this.close();
  };

  private onForegroundClick = (event: MouseEvent): void => {
    if (this.didDrag) {
      event.preventDefault();
      event.stopPropagation();
      this.didDrag = false;
      return;
    }
    if (this.openSideState !== null) {
      event.preventDefault();
      event.stopPropagation();
      this.close();
    }
  };

  private onPointerDown = (event: PointerEvent): void => {
    if (this.disabled || event.button > 0) return;
    this.pointerActive = true;
    this.axisLocked = null;
    this.didDrag = false;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.startOffset = this.currentX;
    this.spring?.stop();
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.pointerActive) return;
    const dx = event.clientX - this.startX;
    const dy = event.clientY - this.startY;

    if (this.axisLocked === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        this.pointerActive = false;
        return;
      }
      this.axisLocked = 'x';
      this.didDrag = true;
      try {
        this.foregroundEl.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if capture is unavailable.
      }
    }

    let nextX = this.startOffset + dx;
    if (nextX > 0 && this.leadingList.length === 0) nextX = 0;
    if (nextX < 0 && this.trailingList.length === 0) nextX = 0;

    const maxLead = this.leadingWidth();
    const maxTrail = this.trailingWidth();
    if (!this.fullSwipe) {
      if (nextX > maxLead) nextX = maxLead + (nextX - maxLead) * 0.25;
      if (nextX < -maxTrail) nextX = -maxTrail + (nextX + maxTrail) * 0.25;
    }

    this.currentX = nextX;
    this.foregroundEl.style.transform = `translateX(${nextX.toFixed(2)}px)`;
  };

  private onPointerUp = (): void => {
    if (!this.pointerActive) return;
    this.pointerActive = false;
    if (this.axisLocked !== 'x') return;
    this.axisLocked = null;

    const rowW = this.rowEl.offsetWidth || 320;
    const fullCutoff = rowW * SWIPE_ROW_MOTION.fullSwipeRatio;

    if (this.fullSwipe && Math.abs(this.currentX) >= fullCutoff) {
      const side = this.currentX > 0 ? 'leading' : 'trailing';
      const list = side === 'leading' ? this.leadingList : this.trailingList;
      const primary = list[0];
      if (primary) {
        this.emitAction(primary, side);
        this.close();
        return;
      }
    }

    const thresh = this.threshold;
    if (this.currentX >= thresh && this.leadingList.length > 0) {
      this.openLeading();
    } else if (this.currentX <= -thresh && this.trailingList.length > 0) {
      this.openTrailing();
    } else {
      this.close();
    }
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (this.openSideState === 'leading') this.close();
      else this.openTrailing();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (this.openSideState === 'trailing') this.close();
      else this.openLeading();
    } else if (event.key === 'Escape' && this.openSideState !== null) {
      event.preventDefault();
      this.close();
      this.rowEl.focus({ preventScroll: true });
    }
  };

  private attachOutsideListener(): void {
    if (this.docListening || typeof document === 'undefined') return;
    this.docListening = true;
    document.addEventListener('pointerdown', this.onDocumentPointerDown);
  }

  private detachOutsideListener(): void {
    if (!this.docListening || typeof document === 'undefined') return;
    this.docListening = false;
    document.removeEventListener('pointerdown', this.onDocumentPointerDown);
  }

  private onDocumentPointerDown = (event: PointerEvent): void => {
    const inside = event
      .composedPath()
      .some((node) => node instanceof Node && (node === this || node === this.rowEl));
    if (!inside) this.close();
  };

  disconnectedCallback(): void {
    this.spring?.destroy();
    this.spring = null;
    this.detachOutsideListener();
  }
}

if (!customElements.get('fx-swipe-row')) {
  customElements.define('fx-swipe-row', FxSwipeRow);
}
