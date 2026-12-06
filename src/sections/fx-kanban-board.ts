import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playSuccess, playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { KANBAN_MOTION, kanbanCardVars } from '../tokens/motion-5c';
import '../molecules/fx-avatar-group';
import '../atoms/fx-badge';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';
import '../atoms/fx-time';

type Priority = 'low' | 'medium' | 'high';

interface Assignee {
  name: string;
  avatar?: string;
}

interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  tag?: string;
  priority?: Priority;
  assignees?: Assignee[];
  dueDate?: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  color?: string;
  limit?: number;
  cards: KanbanCard[];
}

interface Location {
  column: KanbanColumn;
  columnIndex: number;
  card: KanbanCard;
  index: number;
}

interface MoveInfo {
  fromColumnId: string;
  fromIndex: number;
  toColumnId: string;
  toIndex: number;
  card: KanbanCard;
}

interface PointerState {
  cardId: string;
  fromColumnId: string;
  fromIndex: number;
  startX: number;
  startY: number;
  pointerId: number;
  dragging: boolean;
  targetColumnId: string;
  targetIndex: number;
  ghost: HTMLDivElement | null;
}

const PRIORITY_VARIANT: Record<Priority, string> = {
  low: 'success',
  medium: 'warning',
  high: 'danger',
};

const PRIORITIES: readonly Priority[] = ['low', 'medium', 'high'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
};

const parseAssignees = (raw: unknown): Assignee[] => {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry): Assignee[] => {
    if (entry === null || typeof entry !== 'object') return [];
    const candidate = entry as Partial<Assignee>;
    if (typeof candidate.name !== 'string') return [];
    return [
      {
        name: candidate.name,
        avatar: typeof candidate.avatar === 'string' ? candidate.avatar : undefined,
      },
    ];
  });
};

const parseCards = (raw: unknown): KanbanCard[] => {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry, index): KanbanCard[] => {
    if (entry === null || typeof entry !== 'object') return [];
    const candidate = entry as Partial<KanbanCard>;
    if (typeof candidate.title !== 'string') return [];
    const priority = PRIORITIES.includes(candidate.priority as Priority)
      ? (candidate.priority as Priority)
      : undefined;
    return [
      {
        id:
          typeof candidate.id === 'string' && candidate.id
            ? candidate.id
            : `card-${index}`,
        title: candidate.title,
        description:
          typeof candidate.description === 'string' ? candidate.description : undefined,
        tag: typeof candidate.tag === 'string' ? candidate.tag : undefined,
        priority,
        assignees: parseAssignees(candidate.assignees),
        dueDate: typeof candidate.dueDate === 'string' ? candidate.dueDate : undefined,
      },
    ];
  });
};

const parseColumns = (raw: string | null): KanbanColumn[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index): KanbanColumn[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<KanbanColumn>;
      if (typeof candidate.title !== 'string') return [];
      const limit = Number(candidate.limit);
      return [
        {
          id:
            typeof candidate.id === 'string' && candidate.id
              ? candidate.id
              : `column-${index}`,
          title: candidate.title,
          color: typeof candidate.color === 'string' ? candidate.color : undefined,
          limit: Number.isFinite(limit) && limit > 0 ? limit : undefined,
          cards: parseCards(candidate.cards),
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
    --_col-w: 288px;

    color: var(--fx-ink);
  }

  [hidden] { display: none !important; }

  .board {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    padding: 4px 2px 10px;
    scrollbar-width: thin;
  }

  .column {
    flex: 0 0 var(--_col-w);
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface);
    transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
  }

  .column[data-drop] {
    border-color: color-mix(in srgb, var(--fx-accent) 60%, var(--fx-border));
    background: color-mix(in srgb, var(--fx-accent) 6%, var(--fx-surface));
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--fx-accent) 36%, transparent);
  }

  .column.over-limit {
    border-color: color-mix(in srgb, #f5a623 44%, var(--fx-border));
  }

  .col-head {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 26px;
    padding: 0 2px;
  }

  .col-dot {
    width: 8px;
    height: 8px;
    flex: none;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent);
  }

  .col-title {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .col-badges {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .col-badges fx-badge[hidden] { display: none; }

  .add[hidden] { display: none; }

  .cards {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: 14px;
  }

  .cards[data-drop-empty] {
    min-height: 72px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px dashed color-mix(in srgb, var(--fx-accent) 60%, var(--fx-border));
    background: color-mix(in srgb, var(--fx-accent) 5%, transparent);
  }

  .empty-hint {
    margin: 0;
    padding: 10px 4px;
    text-align: center;
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: 0.02em;
    color: var(--fx-ink-muted);
    user-select: none;
  }

  .empty-hint[hidden] { display: none !important; }

  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18));
    cursor: grab;
    user-select: none;
    touch-action: pan-y;
    transition:
      border-color 140ms ease,
      box-shadow 140ms ease,
      transform 140ms ease,
      opacity 140ms ease;
    will-change: transform;
  }

  :host([draggable-cards="false"]) .card { cursor: default; }

  .card:hover { border-color: var(--fx-border-strong); }

  .card:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
    border-color: color-mix(in srgb, var(--fx-accent) 50%, var(--fx-border));
  }

  .card.grabbing {
    border-color: var(--fx-accent);
    box-shadow:
      var(--fx-ring),
      var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.24));
    cursor: grabbing;
  }

  .card.dragging { opacity: 0.4; }

  .card[data-drop-before] { box-shadow: 0 -2px 0 0 var(--fx-accent); }
  .card[data-drop-after] { box-shadow: 0 2px 0 0 var(--fx-accent); }

  .card-top {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .card-title {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.4;
    color: var(--fx-ink);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .card-desc {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.5;
    color: var(--fx-ink-muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .card-desc:empty { display: none; }

  .card-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 20px;
  }

  .card-meta:empty { display: none; }

  .card-due {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    white-space: nowrap;
  }

  .card-due:empty { display: none; }

  .card-due fx-icon { color: var(--fx-ink-muted); }

  .drag-ghost {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000;
    width: 220px;
    padding: 12px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-accent);
    background: var(--fx-surface-elevated);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    color: var(--fx-ink);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    pointer-events: none;
    will-change: transform;
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .column,
    .card { transition: none; }
  }
`;

const content = `
  <div class="board" part="board" role="list" aria-label="Kanban board"></div>
  <p class="sr status" part="status" role="status" aria-live="assertive" aria-atomic="true"></p>
`;

export class FxKanbanBoard extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['columns', 'draggable-cards', 'show-add'];
  }

  private boardEl!: HTMLDivElement;
  private statusEl!: HTMLParagraphElement;

  private state: KanbanColumn[] = [];
  private columnsRaw: string | null = null;

  private grabbing = false;
  private grabCardId: string | null = null;
  private grabFrom: { columnId: string; index: number } | null = null;
  private grabSnapshot = '';

  private pointer: PointerState | null = null;
  private suppressClickUntil = 0;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.boardEl = this.query<HTMLDivElement>('.board');
    this.statusEl = this.query<HTMLParagraphElement>('.status');

    this.boardEl.addEventListener('pointerdown', this.onPointerDown);
    this.boardEl.addEventListener('pointermove', this.onPointerMove);
    this.boardEl.addEventListener('pointerup', this.onPointerUp);
    this.boardEl.addEventListener('pointercancel', this.onPointerUp);
    this.boardEl.addEventListener('keydown', this.onKeyDown);
    this.boardEl.addEventListener('click', this.onClick);
  }

  private cardsDraggable(): boolean {
    return this.getAttribute('draggable-cards') !== 'false';
  }

  private showAdd(): boolean {
    return this.getAttribute('show-add') !== 'false';
  }

  protected sync(): void {
    if (!this.boardEl) return;

    const raw = this.getAttribute('columns');
    if (raw !== this.columnsRaw) {
      this.columnsRaw = raw;
      this.state = parseColumns(raw);
      this.clearGrab();
      this.pointer = null;
    }

    this.renderBoard();
  }

  /* ---------------------------------------------------------------- *
   * Rendering
   * ---------------------------------------------------------------- */

  private renderBoard(): void {
    const focusedId = this.focusedCardId();
    const fragment = document.createDocumentFragment();

    this.state.forEach((column, index) => {
      fragment.append(this.buildColumn(column, index));
    });

    this.boardEl.replaceChildren(fragment);

    if (focusedId) this.focusCard(focusedId);
    if (this.grabbing) this.applyGrabVisual();
  }

  private buildColumn(column: KanbanColumn, index: number): HTMLElement {
    const section = el('section', 'column');
    section.setAttribute('part', 'column');
    section.setAttribute('role', 'listitem');
    section.setAttribute('aria-label', `${column.title}, ${column.cards.length} cards`);
    section.dataset.columnId = column.id;
    section.dataset.columnIndex = String(index);

    const count = column.cards.length;
    const overLimit = typeof column.limit === 'number' && count > column.limit;
    if (overLimit) section.classList.add('over-limit');

    const head = el('div', 'col-head');
    const dot = el('span', 'col-dot');
    if (column.color) dot.style.background = column.color;
    const title = el('h3', 'col-title');
    title.textContent = column.title;

    const badges = el('span', 'col-badges');
    const countBadge = document.createElement('fx-badge');
    countBadge.className = 'count';
    countBadge.setAttribute('size', 'sm');
    countBadge.setAttribute('variant', overLimit ? 'warning' : 'default');
    countBadge.textContent = String(count);
    badges.append(countBadge);

    if (overLimit) {
      const wip = document.createElement('fx-badge');
      wip.className = 'wip';
      wip.setAttribute('size', 'sm');
      wip.setAttribute('variant', 'warning');
      wip.textContent = 'WIP';
      wip.setAttribute('title', `Over WIP limit of ${column.limit}`);
      badges.append(wip);
    }

    const add = document.createElement('fx-icon-button');
    add.className = 'add';
    add.setAttribute('size', 'sm');
    add.setAttribute('variant', 'ghost');
    add.setAttribute('label', `Add card to ${column.title}`);
    add.dataset.addColumn = column.id;
    if (!this.showAdd()) add.hidden = true;
    const addIcon = document.createElement('fx-icon');
    addIcon.setAttribute('name', 'plus');
    addIcon.setAttribute('size', 'sm');
    add.append(addIcon);

    head.append(dot, title, badges, add);

    const cardsEl = el('div', 'cards');
    cardsEl.setAttribute('role', 'list');
    cardsEl.setAttribute('part', 'cards');

    if (column.cards.length === 0) {
      const hint = el('p', 'empty-hint');
      hint.textContent = 'Drop cards here';
      cardsEl.append(hint);
    }

    for (const card of column.cards) {
      cardsEl.append(this.buildCard(card, column.id));
    }

    section.append(head, cardsEl);
    return section;
  }

  private buildCard(card: KanbanCard, columnId: string): HTMLElement {
    const article = el('article', 'card');
    article.setAttribute('part', 'card');
    article.setAttribute('role', 'listitem');
    article.setAttribute('tabindex', '0');
    article.setAttribute('aria-roledescription', 'Draggable card');
    article.setAttribute('aria-label', card.title);
    article.setAttribute('aria-pressed', 'false');
    article.dataset.cardId = card.id;
    article.dataset.columnId = columnId;

    if (card.tag || card.priority) {
      const top = el('div', 'card-top');
      if (card.tag) {
        const tag = document.createElement('fx-badge');
        tag.setAttribute('size', 'sm');
        tag.setAttribute('variant', 'accent');
        tag.textContent = card.tag;
        top.append(tag);
      }
      if (card.priority) {
        const priority = document.createElement('fx-badge');
        priority.setAttribute('size', 'sm');
        priority.setAttribute('variant', PRIORITY_VARIANT[card.priority]);
        priority.textContent = card.priority;
        top.append(priority);
      }
      article.append(top);
    }

    const title = el('p', 'card-title');
    title.textContent = card.title;
    article.append(title);

    if (card.description) {
      const desc = el('p', 'card-desc');
      desc.textContent = card.description;
      article.append(desc);
    }

    const due = this.buildDue(card);
    const assignees = this.buildAssignees(card);
    if (due || assignees) {
      const meta = el('div', 'card-meta');
      if (due) meta.append(due);
      else meta.append(el('span'));
      if (assignees) meta.append(assignees);
      article.append(meta);
    }

    return article;
  }

  private buildDue(card: KanbanCard): HTMLElement | null {
    if (!card.dueDate) return null;
    const wrap = el('span', 'card-due');
    const icon = document.createElement('fx-icon');
    icon.setAttribute('name', 'calendar');
    icon.setAttribute('size', 'xs');
    const time = document.createElement('fx-time');
    time.setAttribute('datetime', card.dueDate);
    time.setAttribute('format', 'short');
    wrap.append(icon, time);
    return wrap;
  }

  private buildAssignees(card: KanbanCard): HTMLElement | null {
    const assignees = card.assignees ?? [];
    if (assignees.length === 0) return null;
    const group = document.createElement('fx-avatar-group');
    group.setAttribute('size', 'xs');
    group.setAttribute('max', '3');
    group.setAttribute('interactive', 'false');
    group.setAttribute(
      'items',
      JSON.stringify(
        assignees.map((person) => ({
          name: person.name,
          ...(person.avatar ? { src: person.avatar } : {}),
        })),
      ),
    );
    return group;
  }

  /* ---------------------------------------------------------------- *
   * State helpers
   * ---------------------------------------------------------------- */

  private cloneState(): KanbanColumn[] {
    return JSON.parse(JSON.stringify(this.state)) as KanbanColumn[];
  }

  private findCard(cardId: string): Location | null {
    for (let c = 0; c < this.state.length; c += 1) {
      const column = this.state[c];
      const index = column.cards.findIndex((card) => card.id === cardId);
      if (index >= 0) {
        return { column, columnIndex: c, card: column.cards[index], index };
      }
    }
    return null;
  }

  private relocateCard(
    cardId: string,
    targetColumnId: string,
    finalIndex: number,
  ): MoveInfo | null {
    const from = this.findCard(cardId);
    if (!from) return null;
    const target = this.state.find((column) => column.id === targetColumnId);
    if (!target) return null;

    const [card] = from.column.cards.splice(from.index, 1);
    const index = clamp(finalIndex, 0, target.cards.length);
    target.cards.splice(index, 0, card);

    return {
      fromColumnId: from.column.id,
      fromIndex: from.index,
      toColumnId: target.id,
      toIndex: index,
      card,
    };
  }

  private cardEl(cardId: string): HTMLElement | null {
    const cards = this.boardEl.querySelectorAll<HTMLElement>('.card');
    for (const node of cards) {
      if (node.dataset.cardId === cardId) return node;
    }
    return null;
  }

  private focusedCardId(): string | null {
    const active = this.root.activeElement as Element | null;
    if (!active) return null;
    const card = active.closest?.('.card');
    if (card instanceof HTMLElement) return card.dataset.cardId ?? null;
    return null;
  }

  private focusCard(cardId: string): void {
    const node = this.cardEl(cardId);
    node?.focus();
  }

  private announce(text: string): void {
    this.statusEl.textContent = text;
  }

  private positionText(column: KanbanColumn, index: number): string {
    return `${column.title}, position ${index + 1} of ${column.cards.length}`;
  }

  /* ---------------------------------------------------------------- *
   * Keyboard grab / drop
   * ---------------------------------------------------------------- */

  private startGrab(cardId: string): void {
    const location = this.findCard(cardId);
    if (!location) return;

    this.grabbing = true;
    this.grabCardId = cardId;
    this.grabFrom = { columnId: location.column.id, index: location.index };
    this.grabSnapshot = JSON.stringify(this.state);

    this.applyGrabVisual();
    playTick();
    this.announce(
      `Picked up ${location.card.title}. Use the arrow keys to move, Space or Enter to drop, Escape to cancel.`,
    );
  }

  private applyGrabVisual(): void {
    if (!this.grabbing || !this.grabCardId) return;
    const node = this.cardEl(this.grabCardId);
    if (!node) return;
    node.setAttribute('aria-pressed', 'true');
    node.classList.add('grabbing');
  }

  private clearGrab(): void {
    this.grabbing = false;
    this.grabCardId = null;
    this.grabFrom = null;
    this.grabSnapshot = '';
  }

  private commitGrab(): void {
    if (!this.grabbing || !this.grabCardId) return;
    const cardId = this.grabCardId;
    const origin = this.grabFrom;
    const location = this.findCard(cardId);

    this.clearGrab();
    this.renderBoard();
    this.focusCard(cardId);
    this.pulseCard(cardId);

    if (!location || !origin) return;

    const moved =
      origin.columnId !== location.column.id || origin.index !== location.index;

    if (moved) {
      playSuccess();
      this.announce(
        `Dropped ${location.card.title} in ${this.positionText(location.column, location.index)}.`,
      );
      this.emitMove({
        fromColumnId: origin.columnId,
        fromIndex: origin.index,
        toColumnId: location.column.id,
        toIndex: location.index,
        card: location.card,
      });
    } else {
      playTick();
      this.announce(`Dropped ${location.card.title} in place.`);
    }
  }

  private cancelGrab(): void {
    if (!this.grabbing) return;
    const cardId = this.grabCardId;
    const snapshot = this.grabSnapshot;

    this.clearGrab();
    const restored = parseColumns(snapshot);
    if (restored.length > 0) this.state = restored;

    this.renderBoard();
    if (cardId) this.focusCard(cardId);
    playTick();
    this.announce('Move cancelled.');
  }

  private moveByColumn(delta: number): void {
    if (!this.grabCardId) return;
    const location = this.findCard(this.grabCardId);
    if (!location) return;

    const targetIndex = location.columnIndex + delta;
    if (targetIndex < 0 || targetIndex >= this.state.length) {
      this.announce(`Already at the ${delta < 0 ? 'first' : 'last'} column.`);
      return;
    }

    const target = this.state[targetIndex];
    const finalIndex = Math.min(location.index, target.cards.length);
    const info = this.relocateCard(this.grabCardId, target.id, finalIndex);
    if (!info) return;

    this.renderBoard();
    this.focusCard(this.grabCardId);
    playTick();
    const moved = this.findCard(this.grabCardId);
    if (moved) {
      this.announce(`Moved ${moved.card.title} to ${this.positionText(moved.column, moved.index)}.`);
    }
  }

  private reorderBy(delta: number): void {
    if (!this.grabCardId) return;
    const location = this.findCard(this.grabCardId);
    if (!location) return;

    const nextIndex = location.index + delta;
    if (nextIndex < 0 || nextIndex >= location.column.cards.length) {
      this.announce(`Already at the ${delta < 0 ? 'top' : 'bottom'} of ${location.column.title}.`);
      return;
    }

    this.relocateCard(this.grabCardId, location.column.id, nextIndex);
    this.renderBoard();
    this.focusCard(this.grabCardId);
    playTick();
    const moved = this.findCard(this.grabCardId);
    if (moved) {
      this.announce(`Moved ${moved.card.title} to ${this.positionText(moved.column, moved.index)}.`);
    }
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    const path = event
      .composedPath()
      .filter((node): node is Node => node instanceof Node);
    const cardEl = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.classList.contains('card'),
    );
    if (!cardEl) return;
    const cardId = cardEl.dataset.cardId;
    if (!cardId) return;
    // Only the card itself owns grab mode; nested controls keep their keys.
    if (event.target !== cardEl) return;

    const toggleKey = event.key === ' ' || event.key === 'Enter';

    if (toggleKey) {
      if (!this.cardsDraggable()) return;
      event.preventDefault();
      if (!this.grabbing) this.startGrab(cardId);
      else this.commitGrab();
      return;
    }

    if (!this.grabbing) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.cancelGrab();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.moveByColumn(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.moveByColumn(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.reorderBy(-1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.reorderBy(1);
    }
  };

  /* ---------------------------------------------------------------- *
   * Pointer drag / drop
   * ---------------------------------------------------------------- */

  private onPointerDown = (event: PointerEvent): void => {
    if (!this.cardsDraggable() || event.button !== 0) return;
    if (this.grabbing) return;

    const path = event
      .composedPath()
      .filter((node): node is Node => node instanceof Node);
    const cardEl = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.classList.contains('card'),
    );
    if (!cardEl) return;

    const cardId = cardEl.dataset.cardId;
    if (!cardId) return;
    const location = this.findCard(cardId);
    if (!location) return;

    this.pointer = {
      cardId,
      fromColumnId: location.column.id,
      fromIndex: location.index,
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId,
      dragging: false,
      targetColumnId: location.column.id,
      targetIndex: location.index,
      ghost: null,
    };
  };

  private onPointerMove = (event: PointerEvent): void => {
    const pointer = this.pointer;
    if (!pointer || event.pointerId !== pointer.pointerId) return;

    const dx = event.clientX - pointer.startX;
    const dy = event.clientY - pointer.startY;

    if (!pointer.dragging) {
      if (Math.hypot(dx, dy) < 4) return;
      pointer.dragging = true;
      // Capture only once a real drag begins, so a plain click still targets
      // the card and its `click` event reaches the handler unchanged.
      try {
        this.boardEl.setPointerCapture(event.pointerId);
      } catch {
        // best-effort
      }
      this.beginDragVisual(pointer);
    }

    if (event.cancelable) event.preventDefault();
    this.positionGhost(pointer, event.clientX, event.clientY);
    this.updateDropTarget(pointer, event.clientX, event.clientY);
  };

  private onPointerUp = (event: PointerEvent): void => {
    const pointer = this.pointer;
    if (!pointer || event.pointerId !== pointer.pointerId) return;
    this.pointer = null;

    try {
      if (this.boardEl.hasPointerCapture(event.pointerId)) {
        this.boardEl.releasePointerCapture(event.pointerId);
      }
    } catch {
      // ignore
    }

    this.clearDropIndicators();
    this.removeGhost();
    const node = this.cardEl(pointer.cardId);
    node?.classList.remove('dragging');

    if (!pointer.dragging) return;

    this.suppressClickUntil = performance.now() + 80;

    const targetColumnId = pointer.targetColumnId ?? pointer.fromColumnId;
    const targetColumn = this.state.find((column) => column.id === targetColumnId);
    if (!targetColumn) return;

    let finalIndex = pointer.targetIndex;
    if (targetColumnId === pointer.fromColumnId && finalIndex > pointer.fromIndex) {
      finalIndex -= 1;
    }

    const info = this.relocateCard(pointer.cardId, targetColumnId, finalIndex);
    this.renderBoard();
    this.focusCard(pointer.cardId);
    this.pulseCard(pointer.cardId);

    if (!info) return;

    const moved =
      info.fromColumnId !== info.toColumnId || info.fromIndex !== info.toIndex;
    const location = this.findCard(pointer.cardId);

    if (moved) {
      playSuccess();
      if (location) {
        this.announce(
          `Moved ${location.card.title} to ${this.positionText(location.column, location.index)}.`,
        );
      }
      this.emitMove(info);
    } else {
      playTick();
    }
  };

  private beginDragVisual(pointer: PointerState): void {
    const node = this.cardEl(pointer.cardId);
    node?.classList.add('dragging');

    const ghost = el('div', 'drag-ghost');
    const card = this.findCard(pointer.cardId)?.card;
    ghost.textContent = card?.title ?? '';
    ghost.style.width = node
      ? `${Math.min(240, Math.max(160, node.getBoundingClientRect().width))}px`
      : '220px';
    this.boardEl.append(ghost);
    pointer.ghost = ghost;
  }

  private positionGhost(pointer: PointerState, x: number, y: number): void {
    if (!pointer.ghost) return;
    pointer.ghost.style.transform = `translate3d(${x - 24}px, ${y - 22}px, 0) rotate(1.5deg) scale(${KANBAN_MOTION.ghostScale})`;
  }

  private removeGhost(): void {
    const ghost = this.boardEl.querySelector<HTMLElement>('.drag-ghost');
    ghost?.remove();
  }

  private updateDropTarget(pointer: PointerState, x: number, y: number): void {
    const columns = Array.from(this.boardEl.querySelectorAll<HTMLElement>('.column'));
    if (columns.length === 0) return;

    let target: HTMLElement | null = null;
    for (const column of columns) {
      const rect = column.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right) {
        target = column;
        break;
      }
    }

    if (!target) {
      // Fall back to the horizontally nearest column.
      let bestDistance = Number.POSITIVE_INFINITY;
      for (const column of columns) {
        const rect = column.getBoundingClientRect();
        const distance = Math.abs(x - (rect.left + rect.width / 2));
        if (distance < bestDistance) {
          bestDistance = distance;
          target = column;
        }
      }
    }

    if (!target) return;

    const cardsEl = target.querySelector<HTMLElement>('.cards');
    if (!cardsEl) return;

    const cardNodes = Array.from(cardsEl.querySelectorAll<HTMLElement>('.card'));
    let index = cardNodes.length;
    for (let i = 0; i < cardNodes.length; i += 1) {
      const rect = cardNodes[i].getBoundingClientRect();
      if (y < rect.top + rect.height / 2) {
        index = i;
        break;
      }
    }

    pointer.targetColumnId = target.dataset.columnId ?? pointer.targetColumnId;
    pointer.targetIndex = index;
    this.showDropIndicator(columns, target, cardsEl, cardNodes, index);
  }

  private showDropIndicator(
    columns: HTMLElement[],
    target: HTMLElement,
    cardsEl: HTMLElement,
    cardNodes: HTMLElement[],
    index: number,
  ): void {
    for (const column of columns) column.removeAttribute('data-drop');
    for (const node of this.boardEl.querySelectorAll<HTMLElement>('.cards')) {
      node.removeAttribute('data-drop-empty');
    }
    for (const node of this.boardEl.querySelectorAll<HTMLElement>('.card')) {
      node.removeAttribute('data-drop-before');
      node.removeAttribute('data-drop-after');
    }

    target.setAttribute('data-drop', '');

    if (cardNodes.length === 0) {
      cardsEl.setAttribute('data-drop-empty', '');
      return;
    }

    if (index >= cardNodes.length) {
      cardNodes[cardNodes.length - 1].setAttribute('data-drop-after', '');
    } else {
      cardNodes[index].setAttribute('data-drop-before', '');
    }
  }

  private clearDropIndicators(): void {
    for (const node of this.boardEl.querySelectorAll<HTMLElement>('.column')) {
      node.removeAttribute('data-drop');
    }
    for (const node of this.boardEl.querySelectorAll<HTMLElement>('.cards')) {
      node.removeAttribute('data-drop-empty');
    }
    for (const node of this.boardEl.querySelectorAll<HTMLElement>('.card')) {
      node.removeAttribute('data-drop-before');
      node.removeAttribute('data-drop-after');
    }
  }

  private onClick = (event: MouseEvent): void => {
    const path = event
      .composedPath()
      .filter((node): node is Node => node instanceof Node);

    const add = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.classList.contains('add'),
    );
    if (add) {
      const column = add.closest('.column') as HTMLElement | null;
      const columnId = column?.dataset.columnId;
      if (columnId) {
        playTick();
        this.dispatchEvent(
          new CustomEvent('fx-add-card', {
            detail: { columnId },
            bubbles: true,
            composed: true,
          }),
        );
      }
      return;
    }

    if (performance.now() < this.suppressClickUntil) return;
    if (this.grabbing) return;

    const cardEl = path.find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.classList.contains('card'),
    );
    if (!cardEl) return;

    const cardId = cardEl.dataset.cardId;
    if (!cardId) return;
    const location = this.findCard(cardId);
    if (!location) return;

    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-card-click', {
        detail: { card: location.card, columnId: location.column.id },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private emitMove(info: MoveInfo): void {
    this.dispatchEvent(
      new CustomEvent('fx-card-move', {
        detail: {
          cardId: info.card.id,
          fromColumnId: info.fromColumnId,
          toColumnId: info.toColumnId,
          toIndex: info.toIndex,
          columns: this.cloneState(),
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private pulseCard(cardId: string): void {
    if (prefersReducedMotion()) return;
    const node = this.cardEl(cardId);
    if (!node) return;
    const vars = kanbanCardVars();
    gsap.fromTo(
      node,
      { scale: 0.985 },
      { scale: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );
  }

  disconnectedCallback(): void {
    this.pointer = null;
    const ghost = this.boardEl?.querySelector<HTMLElement>('.drag-ghost');
    ghost?.remove();
    gsap.killTweensOf(this.boardEl?.querySelectorAll('.card') ?? []);
  }
}

if (!customElements.get('fx-kanban-board')) {
  customElements.define('fx-kanban-board', FxKanbanBoard);
}
