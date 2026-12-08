import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { nextUid } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  COMMAND_PALETTE_MOTION,
  commandPaletteEnterVars,
  commandPaletteExitVars,
  commandPaletteRowVars,
} from '../tokens/motion';
import '../atoms/fx-icon';
import '../atoms/fx-kbd';

interface CommandItem {
  id: string;
  label: string;
  group?: string;
  description?: string;
  icon?: string;
  shortcut?: string;
  keywords?: string;
  disabled?: boolean;
}

interface RankedMatch {
  item: CommandItem;
  index: number;
  score: number;
  /** Matched character indices within `label`, for highlighting. */
  indices: number[];
}

interface GroupBucket {
  name: string;
  label: string;
  matches: RankedMatch[];
  score: number;
}

const parseItems = (raw: string | null): CommandItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): CommandItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<CommandItem>;
      if (typeof candidate.id !== 'string' || typeof candidate.label !== 'string') {
        return [];
      }
      return [
        {
          id: candidate.id,
          label: candidate.label,
          group: typeof candidate.group === 'string' ? candidate.group : undefined,
          description:
            typeof candidate.description === 'string' ? candidate.description : undefined,
          icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
          shortcut:
            typeof candidate.shortcut === 'string' ? candidate.shortcut : undefined,
          keywords: typeof candidate.keywords === 'string' ? candidate.keywords : undefined,
          disabled: candidate.disabled === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

/** Case-insensitive subsequence match; returns matched indices or null. */
const subsequence = (haystack: string, needle: string): number[] | null => {
  if (!needle) return [];
  const lower = haystack.toLowerCase();
  const indices: number[] = [];
  let from = 0;
  for (const char of needle.toLowerCase()) {
    const found = lower.indexOf(char, from);
    if (found === -1) return null;
    indices.push(found);
    from = found + 1;
  }
  return indices;
};

/**
 * Score one field against the query. Returns `0` when there is no match so the
 * caller can fall through to the next field. Higher is better.
 */
const scoreField = (
  text: string,
  query: string,
): { score: number; indices: number[] } => {
  if (!text) return { score: 0, indices: [] };
  const lower = text.toLowerCase();
  const q = query.toLowerCase();

  const at = lower.indexOf(q);
  if (at !== -1) {
    // Substring wins: earlier and tighter matches rank higher.
    const density = q.length / text.length;
    const indices: number[] = [];
    for (let i = at; i < at + q.length; i += 1) indices.push(i);
    return { score: 1000 + density * 200 - at * 2, indices };
  }

  const seq = subsequence(text, q);
  if (seq) {
    const span = seq[seq.length - 1] - seq[0] + 1;
    const density = q.length / Math.max(1, span);
    return { score: 200 + density * 120 + (q.length / text.length) * 60, indices: seq };
  }

  return { score: 0, indices: [] };
};

const rankItems = (items: CommandItem[], rawQuery: string): GroupBucket[] => {
  const query = rawQuery.trim();

  if (!query) {
    const buckets = new Map<string, GroupBucket>();
    items.forEach((item, index) => {
      const name = item.group ?? '';
      let bucket = buckets.get(name);
      if (!bucket) {
        bucket = { name, label: name || 'Commands', matches: [], score: 0 };
        buckets.set(name, bucket);
      }
      bucket.matches.push({ item, index, score: 0, indices: [] });
    });
    return Array.from(buckets.values());
  }

  const buckets = new Map<string, GroupBucket>();

  items.forEach((item, index) => {
    const label = scoreField(item.label, query);
    const keywords = scoreField(item.keywords ?? '', query);
    const description = scoreField(item.description ?? '', query);
    const group = scoreField(item.group ?? '', query);

    let score = label.score;
    let indices = label.indices;
    const best = Math.max(keywords.score, description.score, group.score);
    if (best > score) {
      score = best;
      indices = [];
    }
    if (score <= 0) return;

    const name = item.group ?? '';
    let bucket = buckets.get(name);
    if (!bucket) {
      bucket = { name, label: name || 'Commands', matches: [], score: 0 };
      buckets.set(name, bucket);
    }
    bucket.matches.push({ item, index, score, indices });
    bucket.score = Math.max(bucket.score, score);
  });

  const result = Array.from(buckets.values());
  result.sort((a, b) => b.score - a.score);
  for (const bucket of result) {
    bucket.matches.sort((a, b) => b.score - a.score || a.index - b.index);
  }
  return result;
};

const styles = `
  :host {
    display: contents;
  }

  :host([hidden]) {
    display: none;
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
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--fx-ink);
    overflow: hidden;
  }

  .dialog::backdrop {
    background: color-mix(in srgb, #050608 52%, transparent);
    backdrop-filter: blur(0px);
    animation: fx-cmd-backdrop-in 460ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
  }

  .dialog[data-closing]::backdrop {
    animation: fx-cmd-backdrop-out 180ms ease forwards;
  }

  @keyframes fx-cmd-backdrop-in {
    from { opacity: 0; backdrop-filter: blur(0px); }
    to { opacity: 1; backdrop-filter: blur(${COMMAND_PALETTE_MOTION.backdropBlur}px); }
  }

  @keyframes fx-cmd-backdrop-out {
    from { opacity: 1; backdrop-filter: blur(${COMMAND_PALETTE_MOTION.backdropBlur}px); }
    to { opacity: 0; backdrop-filter: blur(0px); }
  }

  .scrim {
    display: flex;
    align-items: flex-start;
    justify-content: center;
    width: 100%;
    height: 100%;
    padding: 12vh 16px 16px;
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: min(94vw, 620px);
    max-height: min(70vh, 560px);
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    box-shadow: var(--fx-shadow-md, 0 12px 32px rgba(0, 0, 0, 0.4));
    overflow: hidden;
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    will-change: transform, opacity;
  }

  .search-row {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 15px 16px;
    border-bottom: 1px solid var(--fx-border);
  }

  .search-icon {
    flex: none;
    color: var(--fx-ink-muted);
  }

  .input {
    flex: 1;
    min-width: 0;
    height: 26px;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-md, 0.9375rem);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    caret-color: var(--fx-accent);
  }

  .input::placeholder {
    color: var(--fx-ink-muted);
    opacity: 0.8;
  }

  .esc-hint {
    flex: none;
  }

  .results {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    padding: 8px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .active-indicator {
    position: absolute;
    top: 0;
    right: 8px;
    left: 8px;
    height: 0;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-hover);
    pointer-events: none;
    opacity: 0;
    will-change: transform, height;
  }

  .group {
    position: relative;
  }

  .group + .group {
    margin-top: 4px;
  }

  .group-label {
    padding: 10px 10px 6px;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--fx-ink-muted);
  }

  .row {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 11px;
    width: 100%;
    padding: 9px 10px;
    border: 0;
    border-radius: var(--fx-radius-md, 10px);
    background: transparent;
    color: var(--fx-ink);
    font: inherit;
    font-size: var(--fx-text-sm, 0.8125rem);
    text-align: left;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  .row:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }

  .row[data-active]:not(:disabled) {
    color: var(--fx-ink);
  }

  .row:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .row-icon {
    flex: none;
    color: var(--fx-ink-muted);
  }

  .row-text {
    display: flex;
    flex-direction: column;
    gap: 1px;
    flex: 1;
    min-width: 0;
  }

  .row-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1.3;
  }

  .row-desc {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    line-height: 1.3;
  }

  .hl {
    background: transparent;
    color: var(--fx-accent-text, var(--fx-accent));
    font-weight: var(--fx-weight-semibold, 600);
  }

  .row-shortcut {
    flex: none;
  }

  .empty {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 34px 16px;
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-ink-muted);
  }

  .footer {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 16px;
    border-top: 1px solid var(--fx-border);
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
  }

  .hint {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .hint .key {
    font-family: var(--fx-font-mono);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink);
  }

  .footer-spacer {
    flex: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .dialog::backdrop {
      animation: none;
      opacity: 1;
      backdrop-filter: blur(4px);
    }

    .dialog[data-closing]::backdrop {
      animation: none;
    }
  }
`;

const content = `
  <dialog class="dialog" part="dialog">
    <div class="scrim">
      <div class="panel" part="panel">
        <div class="search-row">
          <fx-icon class="search-icon" name="search" size="md" aria-hidden="true"></fx-icon>
          <input class="input" part="input" type="text" role="combobox"
            aria-expanded="true" aria-autocomplete="list" autocomplete="off"
            spellcheck="false" />
          <fx-kbd class="esc-hint" size="sm">esc</fx-kbd>
        </div>
        <div class="results" part="results" role="listbox">
          <div class="active-indicator" part="active-indicator" aria-hidden="true"></div>
        </div>
        <div class="empty" part="empty" hidden></div>
        <div class="footer" part="footer">
          <span class="hint"><span class="key">↑↓</span> Navigate</span>
          <span class="hint"><span class="key">↵</span> Select</span>
          <span class="hint"><span class="key">Esc</span> Close</span>
        </div>
      </div>
    </div>
  </dialog>
`;

export class FxCommandPalette extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['open', 'placeholder', 'items', 'hotkey', 'empty-text'];
  }

  private dialog!: HTMLDialogElement;
  private panel!: HTMLDivElement;
  private input!: HTMLInputElement;
  private results!: HTMLDivElement;
  private indicator!: HTMLDivElement;
  private emptyEl!: HTMLDivElement;
  private listboxId = '';

  private items: CommandItem[] = [];
  private lastItemsRaw: string | null = null;
  private rows: HTMLButtonElement[] = [];
  private activeIndex = -1;
  private isOpenState = false;
  private closing = false;
  private didInit = false;
  private movedIndicator = false;
  private previousFocus: HTMLElement | null = null;

  private readonly uid = nextUid('fx-command-palette');

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.dialog = this.query<HTMLDialogElement>('.dialog');
    this.panel = this.query<HTMLDivElement>('.panel');
    this.input = this.query<HTMLInputElement>('.input');
    this.results = this.query<HTMLDivElement>('.results');
    this.indicator = this.query<HTMLDivElement>('.active-indicator');
    this.emptyEl = this.query<HTMLDivElement>('.empty');

    this.listboxId = `${this.uid}-listbox`;
    this.results.id = this.listboxId;
    this.input.setAttribute('aria-controls', this.listboxId);

    this.input.addEventListener('input', this.onInput);
    this.input.addEventListener('keydown', this.onInputKeyDown);
    this.dialog.addEventListener('cancel', this.onCancel);
    this.dialog.addEventListener('click', this.onBackdropClick);
    this.dialog.addEventListener('close', this.onNativeClose);
    this.results.addEventListener('click', this.onResultsClick as EventListener);
    this.results.addEventListener('pointermove', this.onResultsPointerMove);

    document.addEventListener('keydown', this.onGlobalKeyDown);
  }

  disconnectedCallback(): void {
    document.removeEventListener('keydown', this.onGlobalKeyDown);
    gsap.killTweensOf([this.panel, this.indicator, ...this.rows]);
  }

  public get isOpen(): boolean {
    return this.isOpenState;
  }

  public show(): void {
    if (this.isOpenState && !this.closing) return;
    this.setAttribute('open', '');
  }

  public hide(reason = 'api'): void {
    if (!this.isOpenState) return;
    this.closeDown(reason);
  }

  public toggle(): void {
    if (this.isOpenState && !this.closing) this.hide('toggle');
    else this.show();
  }

  private hotkeyEnabled(): boolean {
    return this.getAttribute('hotkey') !== 'false';
  }

  protected sync(): void {
    if (!this.dialog) return;

    const raw = this.getAttribute('items');
    if (raw !== this.lastItemsRaw) {
      this.lastItemsRaw = raw;
      this.items = parseItems(raw);
    }

    this.input.placeholder =
      this.getAttribute('placeholder') ?? 'Type a command or search...';
    this.emptyEl.textContent = this.getAttribute('empty-text') ?? 'No matching commands';

    const want = this.flag('open');

    if (!this.didInit) {
      this.didInit = true;
      this.render('');
      if (want) this.openUp(false);
      return;
    }

    if (want) {
      if (this.closing) this.cancelClose();
      else if (!this.isOpenState) this.openUp(true);
    } else if (this.isOpenState && !this.closing) {
      this.closeDown('programmatic');
    }
  }

  /* ---------------------------------------------------------------- *
   * Rendering
   * ---------------------------------------------------------------- */

  private render(query: string): void {
    // Rebuilding rows is safe: focus lives on the <input>, never the list.
    // Active state is then repainted in place by `setActive`.
    this.results.querySelectorAll('.group').forEach((node) => node.remove());
    this.rows = [];
    this.indicator.style.opacity = '0';

    const buckets = rankItems(this.items, query);
    let total = 0;

    for (const bucket of buckets) {
      if (bucket.matches.length === 0) continue;

      const group = document.createElement('div');
      group.className = 'group';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', bucket.label);

      const heading = document.createElement('div');
      heading.className = 'group-label';
      heading.setAttribute('role', 'presentation');
      heading.textContent = bucket.label;
      group.append(heading);

      for (const match of bucket.matches) {
        const row = this.buildRow(match);
        group.append(row);
        this.rows.push(row);
        total += 1;
      }

      this.results.append(group);
    }

    this.emptyEl.hidden = total > 0;

    if (total === 0) {
      this.input.removeAttribute('aria-activedescendant');
      this.activeIndex = -1;
      return;
    }

    this.setActive(this.firstEnabledIndex(), false);
  }

  private buildRow(match: RankedMatch): HTMLButtonElement {
    const { item } = match;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'row';
    row.setAttribute('role', 'option');
    row.id = `${this.uid}-opt-${match.index}`;
    row.dataset.id = item.id;
    row.dataset.index = String(match.index);
    if (item.disabled) {
      row.disabled = true;
      row.setAttribute('aria-disabled', 'true');
    }

    if (item.icon) {
      const icon = document.createElement('fx-icon');
      icon.className = 'row-icon';
      icon.setAttribute('name', item.icon);
      icon.setAttribute('size', 'sm');
      icon.setAttribute('aria-hidden', 'true');
      row.append(icon);
    }

    const text = document.createElement('span');
    text.className = 'row-text';

    const label = document.createElement('span');
    label.className = 'row-label';
    label.append(this.highlight(item.label, match.indices));
    text.append(label);

    if (item.description) {
      const desc = document.createElement('span');
      desc.className = 'row-desc';
      desc.textContent = item.description;
      text.append(desc);
    }

    row.append(text);

    if (item.shortcut) {
      const kbd = document.createElement('fx-kbd');
      kbd.className = 'row-shortcut';
      kbd.setAttribute('size', 'sm');
      kbd.textContent = item.shortcut;
      row.append(kbd);
    }

    return row;
  }

  private highlight(label: string, indices: number[]): DocumentFragment {
    const frag = document.createDocumentFragment();
    if (indices.length === 0) {
      frag.append(document.createTextNode(label));
      return frag;
    }
    const set = new Set(indices);
    let i = 0;
    while (i < label.length) {
      const matched = set.has(i);
      let j = i;
      while (j < label.length && set.has(j) === matched) j += 1;
      const chunk = label.slice(i, j);
      if (matched) {
        const mark = document.createElement('span');
        mark.className = 'hl';
        mark.textContent = chunk;
        frag.append(mark);
      } else {
        frag.append(document.createTextNode(chunk));
      }
      i = j;
    }
    return frag;
  }

  /* ---------------------------------------------------------------- *
   * Active selection
   * ---------------------------------------------------------------- */

  private firstEnabledIndex(): number {
    return this.rows.findIndex((row) => !row.disabled);
  }

  private lastEnabledIndex(): number {
    for (let i = this.rows.length - 1; i >= 0; i -= 1) {
      if (!this.rows[i].disabled) return i;
    }
    return -1;
  }

  private step(from: number, delta: number): number {
    const count = this.rows.length;
    if (count === 0) return -1;
    let next = from < 0 ? (delta > 0 ? -1 : 0) : from;
    for (let i = 0; i < count; i += 1) {
      next = (next + delta + count) % count;
      if (!this.rows[next].disabled) return next;
    }
    return from;
  }

  private setActive(index: number, animate: boolean): void {
    this.activeIndex = index;
    for (const row of this.rows) row.removeAttribute('data-active');
    const row = this.rows[index];
    if (!row) {
      this.input.removeAttribute('aria-activedescendant');
      gsap.to(this.indicator, { opacity: 0, duration: 0.12, overwrite: 'auto' });
      return;
    }

    row.setAttribute('data-active', '');
    this.input.setAttribute('aria-activedescendant', row.id);
    row.scrollIntoView({ block: 'nearest' });
    this.placeIndicator(row, animate);
  }

  private placeIndicator(row: HTMLButtonElement, animate: boolean): void {
    const rowRect = row.getBoundingClientRect();
    const boxRect = this.results.getBoundingClientRect();
    const y = rowRect.top - boxRect.top + this.results.scrollTop;
    const height = rowRect.height;

    const vars = commandPaletteRowVars();
    gsap.killTweensOf(this.indicator);

    if (!animate || prefersReducedMotion() || !this.movedIndicator) {
      gsap.set(this.indicator, { y, height, opacity: 1 });
    } else {
      gsap.to(this.indicator, {
        y,
        height,
        opacity: 1,
        duration: vars.duration,
        ease: vars.ease,
        overwrite: 'auto',
      });
    }
    this.movedIndicator = true;
  }

  /* ---------------------------------------------------------------- *
   * Open / close
   * ---------------------------------------------------------------- */

  private captureDeepActiveElement(): HTMLElement | null {
    let active: Element | null = document.activeElement;
    while (active && active.shadowRoot && active.shadowRoot.activeElement) {
      active = active.shadowRoot.activeElement;
    }
    return active instanceof HTMLElement ? active : null;
  }

  private openUp(animate: boolean): void {
    if (this.isOpenState) return;
    this.previousFocus = this.captureDeepActiveElement();
    this.isOpenState = true;
    this.closing = false;
    this.movedIndicator = false;
    this.dialog.removeAttribute('data-closing');

    try {
      if (!this.dialog.open) this.dialog.showModal();
    } catch {
      this.dialog.setAttribute('open', '');
    }

    this.input.value = '';
    this.render('');
    this.emptyEl.hidden = true;

    gsap.killTweensOf(this.panel);
    if (!animate || prefersReducedMotion()) {
      gsap.set(this.panel, { opacity: 1, scale: 1, y: 0 });
    } else {
      const vars = commandPaletteEnterVars();
      gsap.fromTo(
        this.panel,
        { opacity: 0, scale: COMMAND_PALETTE_MOTION.scaleFrom, y: COMMAND_PALETTE_MOTION.yFrom },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: vars.duration,
          ease: vars.ease,
          overwrite: 'auto',
        },
      );
    }

    // Keep focus on the input; the list is driven by aria-activedescendant.
    this.input.focus({ preventScroll: true });
    playTick();

    this.dispatchEvent(new CustomEvent('fx-open', { bubbles: true, composed: true }));
  }

  private closeDown(reason: string): void {
    if (!this.isOpenState || this.closing) return;
    this.closing = true;
    this.dialog.dataset.closing = '';

    if (prefersReducedMotion()) {
      this.finishClose(reason);
      return;
    }

    const vars = commandPaletteExitVars();
    gsap.killTweensOf(this.panel);
    gsap.to(this.panel, {
      opacity: 0,
      scale: 0.98,
      y: 6,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
      onComplete: () => this.finishClose(reason),
    });
  }

  private cancelClose(): void {
    this.closing = false;
    this.dialog.removeAttribute('data-closing');
    gsap.killTweensOf(this.panel);
    const vars = commandPaletteEnterVars();
    gsap.to(this.panel, {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: vars.duration,
      ease: vars.ease,
      overwrite: 'auto',
    });
  }

  private finishClose(reason: string): void {
    this.closing = false;
    this.isOpenState = false;
    this.dialog.removeAttribute('data-closing');
    gsap.set(this.panel, { clearProps: 'opacity,transform' });

    if (this.dialog.open) this.dialog.close();
    if (this.hasAttribute('open')) this.removeAttribute('open');

    const prev = this.previousFocus;
    this.previousFocus = null;
    if (reason !== 'select' && prev && prev.isConnected) {
      prev.focus({ preventScroll: true });
    }

    this.dispatchEvent(
      new CustomEvent('fx-close', {
        detail: { reason },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /* ---------------------------------------------------------------- *
   * Selection
   * ---------------------------------------------------------------- */

  private commit(row: HTMLButtonElement): void {
    if (row.disabled) return;
    const index = Number(row.dataset.index);
    const item = this.items.find((_entry, i) => i === index);
    if (!item) return;

    playTick();
    this.closeDown('select');

    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { id: item.id, item },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /* ---------------------------------------------------------------- *
   * Events
   * ---------------------------------------------------------------- */

  private onInput = (): void => {
    this.movedIndicator = false;
    this.render(this.input.value);
  };

  private onInputKeyDown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.setActive(this.step(this.activeIndex, 1), true);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.setActive(this.step(this.activeIndex, -1), true);
        break;
      case 'Home':
        event.preventDefault();
        this.setActive(this.firstEnabledIndex(), true);
        break;
      case 'End':
        event.preventDefault();
        this.setActive(this.lastEnabledIndex(), true);
        break;
      case 'Enter': {
        event.preventDefault();
        const row = this.rows[this.activeIndex];
        if (row) this.commit(row);
        break;
      }
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.closeDown('escape');
        break;
      default:
        break;
    }
  };

  private onResultsClick = (event: MouseEvent): void => {
    const row = event
      .composedPath()
      .find(
        (node): node is HTMLButtonElement =>
          node instanceof HTMLButtonElement && node.classList.contains('row'),
      );
    if (!row) return;
    this.commit(row);
  };

  private onResultsPointerMove = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    const row = event
      .composedPath()
      .find(
        (node): node is HTMLButtonElement =>
          node instanceof HTMLButtonElement && node.classList.contains('row'),
      );
    if (!row || row.disabled) return;
    const index = this.rows.indexOf(row);
    if (index >= 0 && index !== this.activeIndex) this.setActive(index, true);
  };

  private onCancel = (event: Event): void => {
    event.preventDefault();
    this.closeDown('escape');
  };

  private onBackdropClick = (event: MouseEvent): void => {
    if (event.target === this.dialog) this.closeDown('backdrop');
  };

  private onNativeClose = (): void => {
    if (this.isOpenState && !this.closing) {
      this.isOpenState = false;
      this.previousFocus = null;
      if (this.hasAttribute('open')) this.removeAttribute('open');
    }
  };

  private onGlobalKeyDown = (event: KeyboardEvent): void => {
    if (!this.hotkeyEnabled()) return;
    if (event.key.toLowerCase() !== 'k') return;
    if (!(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    this.toggle();
  };
}

if (!customElements.get('fx-command-palette')) {
  customElements.define('fx-command-palette', FxCommandPalette);
}
