import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { chatMessageVars } from '../tokens/motion';
import '../atoms/fx-avatar';
import '../atoms/fx-time';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';
import '../atoms/fx-spinner';

type Role = 'user' | 'assistant' | 'system';
type Status = 'sending' | 'sent' | 'delivered' | 'read' | 'error';

interface Reaction {
  emoji: string;
  count: number;
  active?: boolean;
}

const ROLES: readonly Role[] = ['user', 'assistant', 'system'];
const STATUSES: readonly Status[] = ['sending', 'sent', 'delivered', 'read', 'error'];

const STATUS_ICON: Record<Exclude<Status, 'sending' | 'error'>, string> = {
  sent: 'check',
  delivered: 'check-check',
  read: 'check-check',
};

const parseReactions = (raw: string | null): Reaction[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): Reaction[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<Reaction>;
      if (typeof candidate.emoji !== 'string') return [];
      const count = Number(candidate.count);
      return [
        {
          emoji: candidate.emoji,
          count: Number.isFinite(count) && count > 0 ? Math.round(count) : 1,
          active: candidate.active === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_max: 78%;

    display: flex;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  :host([role="user"]) { justify-content: flex-end; }

  .bubble {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    max-width: var(--_max);
    min-width: 0;
    will-change: transform, opacity;
  }

  :host([role="user"]) .bubble {
    flex-direction: row-reverse;
  }

  .avatar { flex: none; margin-top: 1px; }
  .avatar[hidden] { display: none !important; }

  .column {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
    align-items: flex-start;
  }

  :host([role="user"]) .column { align-items: flex-end; }

  .head {
    display: flex;
    align-items: baseline;
    gap: 8px;
    flex-wrap: wrap;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
  }

  :host([role="user"]) .head { flex-direction: row-reverse; }

  .author {
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink);
    font-size: var(--fx-text-sm, 0.8125rem);
  }

  .author:empty { display: none; }

  .time:empty { display: none; }

  .reply {
    display: flex;
    gap: 8px;
    max-width: 100%;
    padding: 6px 10px;
    border-radius: var(--fx-radius-md, 10px);
    border-left: 2px solid var(--fx-accent);
    background: color-mix(in srgb, var(--fx-accent) 8%, transparent);
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.4;
  }

  .reply[hidden] { display: none !important; }

  .reply-text {
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .surface {
    position: relative;
    isolation: isolate;
    padding: 10px 13px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink);
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.55;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    overflow-wrap: anywhere;
    min-width: 0;
  }

  :host([role="user"]) .surface {
    background: color-mix(in srgb, var(--fx-accent) 16%, var(--fx-surface-elevated, #121316));
    border-color: color-mix(in srgb, var(--fx-accent) 28%, var(--fx-border));
    border-bottom-right-radius: var(--fx-radius-sm, 6px);
  }

  :host([role="assistant"]) .surface {
    border-bottom-left-radius: var(--fx-radius-sm, 6px);
  }

  :host([role="system"]) .bubble { max-width: 100%; }

  :host([role="system"]) .surface {
    background: transparent;
    border-style: dashed;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
    text-align: center;
  }

  .content ::slotted(*) { margin: 0; }

  .content ::slotted(p + p) { margin-top: 8px; }

  .content[data-streaming] {
    display: inline;
  }

  .caret {
    display: inline-block;
    width: 2px;
    height: 1.05em;
    margin-left: 2px;
    vertical-align: text-bottom;
    border-radius: var(--fx-radius-pill, 999px);
    background: var(--fx-accent);
    animation: fx-chat-caret 1s step-end infinite;
  }

  .caret[hidden] { display: none !important; }

  @keyframes fx-chat-caret {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }

  .empty-spinner { display: inline-flex; }
  .empty-spinner[hidden] { display: none !important; }

  .footer {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    min-height: 18px;
  }

  :host([role="user"]) .footer { flex-direction: row-reverse; }

  .reactions {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
  }

  .reactions[hidden] { display: none !important; }

  .reaction {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 24px;
    padding: 0 8px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    line-height: 1;
    cursor: pointer;
    transition: background-color 140ms ease, border-color 140ms ease, transform 120ms ease;
  }

  .reaction:hover { border-color: var(--fx-border-strong); background: var(--fx-surface-hover); }

  .reaction:focus-visible { outline: none; box-shadow: var(--fx-ring); }

  .reaction[data-active] {
    border-color: color-mix(in srgb, var(--fx-accent) 46%, var(--fx-border));
    background: color-mix(in srgb, var(--fx-accent) 16%, transparent);
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .reaction-emoji { font-size: 0.8125rem; line-height: 1; }

  .status {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: var(--fx-ink-muted);
    font-size: var(--fx-text-xs, 0.6875rem);
  }

  .status[hidden] { display: none !important; }

  .status[data-status="read"] { color: var(--fx-accent-text, var(--fx-accent)); }
  .status[data-status="error"] { color: var(--fx-danger); }

  .actions {
    display: flex;
    align-items: center;
    gap: 2px;
    opacity: 0;
    transition: opacity 140ms ease;
  }

  .bubble:hover .actions,
  .bubble:focus-within .actions {
    opacity: 1;
  }

  .actions[hidden] { display: none !important; }

  .copy {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted);
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .copy:hover { background: var(--fx-highlight); color: var(--fx-ink); }
  .copy:focus-visible { outline: none; box-shadow: var(--fx-ring); }
  .copy[data-copied] { color: var(--fx-success); }

  @media (prefers-reduced-motion: reduce) {
    .caret { animation: none; opacity: 1; }
    .reaction, .copy, .actions { transition: none; }
  }
`;

const content = `
  <div class="bubble" part="bubble">
    <fx-avatar class="avatar" part="avatar" size="sm"></fx-avatar>
    <div class="column">
      <div class="head" part="head">
        <span class="author" part="author"></span>
        <fx-time class="time" part="time" format="relative"></fx-time>
      </div>
      <div class="reply" part="reply" hidden><span class="reply-text"></span></div>
      <div class="surface" part="surface">
        <span class="content" part="content"><slot></slot></span>
        <span class="caret" part="caret" aria-hidden="true" hidden></span>
        <fx-spinner class="empty-spinner" part="stream-spinner" variant="dots" size="xs" hidden></fx-spinner>
      </div>
      <div class="footer" part="footer">
        <div class="reactions" part="reactions" hidden></div>
        <span class="status" part="status" hidden>
          <span class="status-text"></span>
        </span>
        <div class="actions" part="actions">
          <button class="copy" part="copy" type="button" aria-label="Copy message">
            <fx-icon name="copy" size="sm"></fx-icon>
          </button>
          <slot name="actions"></slot>
        </div>
      </div>
    </div>
  </div>
`;

export class FxMessageBubble extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['role', 'author', 'avatar', 'timestamp', 'status', 'streaming', 'reply-to', 'reactions', 'copyable'];
  }

  private bubble!: HTMLDivElement;
  private avatar!: HTMLElement;
  private authorEl!: HTMLSpanElement;
  private timeEl!: HTMLElement;
  private replyEl!: HTMLDivElement;
  private replyText!: HTMLSpanElement;
  private contentEl!: HTMLSpanElement;
  private slotEl!: HTMLSlotElement;
  private caret!: HTMLSpanElement;
  private spinner!: HTMLElement;
  private reactionsEl!: HTMLDivElement;
  private statusEl!: HTMLSpanElement;
  private statusText!: HTMLSpanElement;
  private actionsEl!: HTMLDivElement;
  private copyBtn!: HTMLButtonElement;

  private hasContent = false;
  private copyResetTimer: number | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.bubble = this.query<HTMLDivElement>('.bubble');
    this.avatar = this.query<HTMLElement>('.avatar');
    this.authorEl = this.query<HTMLSpanElement>('.author');
    this.timeEl = this.query<HTMLElement>('.time');
    this.replyEl = this.query<HTMLDivElement>('.reply');
    this.replyText = this.query<HTMLSpanElement>('.reply-text');
    this.contentEl = this.query<HTMLSpanElement>('.content');
    this.slotEl = this.query<HTMLSlotElement>('slot:not([name])');
    this.caret = this.query<HTMLSpanElement>('.caret');
    this.spinner = this.query<HTMLElement>('.empty-spinner');
    this.reactionsEl = this.query<HTMLDivElement>('.reactions');
    this.statusEl = this.query<HTMLSpanElement>('.status');
    this.statusText = this.query<HTMLSpanElement>('.status-text');
    this.actionsEl = this.query<HTMLDivElement>('.actions');
    this.copyBtn = this.query<HTMLButtonElement>('.copy');

    this.slotEl.addEventListener('slotchange', this.onSlotChange);
    this.reactionsEl.addEventListener('click', this.onReactionClick);
    this.copyBtn.addEventListener('click', this.onCopy);
  }

  private safeRole(): Role {
    const raw = this.getAttribute('role');
    return ROLES.includes(raw as Role) ? (raw as Role) : 'assistant';
  }

  private safeStatus(): Status | null {
    const raw = this.getAttribute('status');
    return STATUSES.includes(raw as Status) ? (raw as Status) : null;
  }

  private onSlotChange = (): void => {
    this.hasContent = this.slotEl
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.updateStreaming();
  };

  protected sync(): void {
    if (!this.bubble) return;

    const role = this.safeRole();
    if (this.getAttribute('role') !== role) setAttr(this, 'role', role);

    const author = this.getAttribute('author') ?? '';
    this.authorEl.textContent = author;

    const avatarSrc = this.getAttribute('avatar') ?? '';
    const showAvatar = role !== 'system' && (author.length > 0 || avatarSrc.length > 0);
    this.avatar.hidden = !showAvatar;
    if (showAvatar) {
      this.avatar.setAttribute('name', author);
      if (avatarSrc) this.avatar.setAttribute('src', avatarSrc);
      else this.avatar.removeAttribute('src');
    }

    const timestamp = this.getAttribute('timestamp') ?? '';
    if (timestamp) {
      this.timeEl.hidden = false;
      this.timeEl.setAttribute('datetime', timestamp);
    } else {
      this.timeEl.hidden = true;
    }

    const replyTo = this.getAttribute('reply-to') ?? '';
    this.replyEl.hidden = replyTo.length === 0;
    this.replyText.textContent = replyTo;

    this.renderStatus();
    this.renderReactions();

    const copyable = this.getAttribute('copyable') !== 'false' && role !== 'system';
    this.copyBtn.hidden = !copyable;
    this.actionsEl.hidden = !copyable && !this.hasSlotActions();

    // Streaming role is spoken, not just shown.
    this.setAttribute('aria-busy', String(this.flag('streaming')));

    this.updateStreaming();
  }

  private renderStatus(): void {
    const status = this.safeStatus();
    if (!status || this.safeRole() !== 'user') {
      this.statusEl.hidden = true;
      this.statusText.textContent = '';
      return;
    }

    this.statusEl.hidden = false;
    this.statusEl.setAttribute('data-status', status);
    this.statusEl.replaceChildren();
    this.statusText.textContent = '';

    if (status === 'sending') {
      const label = document.createElement('span');
      label.textContent = 'Sending';
      this.statusEl.append(label);
      return;
    }

    if (status === 'error') {
      const icon = document.createElement('fx-icon');
      icon.setAttribute('name', 'alert');
      icon.setAttribute('size', 'xs');
      const label = document.createElement('span');
      label.textContent = 'Not sent';
      this.statusEl.append(icon, label);
      return;
    }

    const icon = document.createElement('fx-icon');
    icon.setAttribute('name', STATUS_ICON[status]);
    icon.setAttribute('size', 'xs');
    this.statusEl.append(icon);
    if (status === 'read') {
      const label = document.createElement('span');
      label.textContent = 'Read';
      this.statusEl.append(label);
    }
  }

  private renderReactions(): void {
    const reactions = parseReactions(this.getAttribute('reactions'));
    if (reactions.length === 0) {
      this.reactionsEl.hidden = true;
      this.reactionsEl.replaceChildren();
      return;
    }

    this.reactionsEl.hidden = false;
    // Repaint in place: reuse existing buttons keyed by emoji so focus stays.
    const existing = new Map<string, HTMLButtonElement>();
    for (const node of this.reactionsEl.querySelectorAll<HTMLButtonElement>('.reaction')) {
      existing.set(node.dataset.emoji ?? '', node);
    }

    const frag = document.createDocumentFragment();
    for (const reaction of reactions) {
      let button = existing.get(reaction.emoji);
      existing.delete(reaction.emoji);
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'reaction';
        button.dataset.emoji = reaction.emoji;
        const emoji = document.createElement('span');
        emoji.className = 'reaction-emoji';
        emoji.textContent = reaction.emoji;
        const count = document.createElement('span');
        count.className = 'reaction-count';
        button.append(emoji, count);
        button.addEventListener('click', () => this.emitReact(reaction.emoji));
      }
      button.setAttribute('aria-pressed', String(Boolean(reaction.active)));
      button.setAttribute('aria-label', `${reaction.emoji} ${reaction.count}`);
      if (reaction.active) button.setAttribute('data-active', '');
      else button.removeAttribute('data-active');
      const countEl = button.querySelector('.reaction-count');
      if (countEl) countEl.textContent = String(reaction.count);
      frag.append(button);
    }

    // Remove stale reactions, then reorder to match data.
    this.reactionsEl.replaceChildren(frag);
  }

  private updateStreaming(): void {
    const streaming = this.flag('streaming');
    const empty = !this.hasContent;
    const showCaret = streaming && !empty;
    const showSpinner = streaming && empty;

    this.caret.hidden = !showCaret;
    this.spinner.hidden = !showSpinner;
    this.contentEl.toggleAttribute('data-streaming', streaming);
  }

  private hasSlotActions(): boolean {
    const slot = this.root.querySelector<HTMLSlotElement>('slot[name="actions"]');
    return Boolean(
      slot &&
        slot.assignedNodes({ flatten: true }).some(
          (node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0,
        ),
    );
  }

  private emitReact(emoji: string): void {
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-react', { detail: { emoji }, bubbles: true, composed: true }),
    );
  }

  private plainText(): string {
    return this.slotEl
      .assignedNodes({ flatten: true })
      .map((node) => node.textContent ?? '')
      .join('')
      .trim();
  }

  private async copyToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* fall through */
    }
    try {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.top = '-9999px';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(helper);
      return ok;
    } catch {
      return false;
    }
  }

  private onCopy = (): void => {
    const text = this.plainText();
    void this.copyToClipboard(text).then((ok) => {
      if (ok) {
        playTick();
        this.copyBtn.setAttribute('data-copied', '');
        if (this.copyResetTimer !== null) window.clearTimeout(this.copyResetTimer);
        this.copyResetTimer = window.setTimeout(() => {
          this.copyBtn.removeAttribute('data-copied');
          this.copyResetTimer = null;
        }, 1600);
      }
      this.dispatchEvent(
        new CustomEvent('fx-copy', { detail: { value: text, copied: ok }, bubbles: true, composed: true }),
      );
    });
  };

  private onReactionClick = (event: MouseEvent): void => {
    const path = event.composedPath().filter((node): node is Node => node instanceof Node);
    const button = path.find(
      (node): node is HTMLButtonElement =>
        node instanceof HTMLButtonElement && node.classList.contains('reaction'),
    );
    if (!button) return;
    this.emitReact(button.dataset.emoji ?? '');
  };

  /** Animate the bubble in on first paint (used by chat thread). */
  public playEnter(): void {
    if (prefersReducedMotion()) return;
    const vars = chatMessageVars();
    gsap.fromTo(
      this.bubble,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );
  }

  disconnectedCallback(): void {
    if (this.copyResetTimer !== null) window.clearTimeout(this.copyResetTimer);
    gsap.killTweensOf(this.bubble);
  }
}

if (!customElements.get('fx-message-bubble')) {
  customElements.define('fx-message-bubble', FxMessageBubble);
}
