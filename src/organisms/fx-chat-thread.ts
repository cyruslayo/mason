import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import { chatJumpVars } from '../tokens/motion';
import './fx-message-bubble';
import '../atoms/fx-icon';
import '../atoms/fx-icon-button';

type ChatRole = 'user' | 'assistant' | 'system';
type ChatStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'error';

interface ChatReaction {
  emoji: string;
  count: number;
  active?: boolean;
}

export interface ChatMessage {
  id?: string;
  role: ChatRole;
  author?: string;
  avatar?: string;
  timestamp?: string;
  status?: ChatStatus;
  text: string;
  replyTo?: string;
  reactions?: ChatReaction[];
  streaming?: boolean;
}

const ROLES: readonly ChatRole[] = ['user', 'assistant', 'system'];
const STATUSES: readonly ChatStatus[] = ['sending', 'sent', 'delivered', 'read', 'error'];

const parseMessages = (raw: string | null): ChatMessage[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): ChatMessage[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<ChatMessage>;
      if (typeof candidate.text !== 'string') return [];
      const role = ROLES.includes(candidate.role as ChatRole) ? (candidate.role as ChatRole) : 'assistant';
      return [
        {
          id: typeof candidate.id === 'string' ? candidate.id : undefined,
          role,
          author: typeof candidate.author === 'string' ? candidate.author : undefined,
          avatar: typeof candidate.avatar === 'string' ? candidate.avatar : undefined,
          timestamp: typeof candidate.timestamp === 'string' ? candidate.timestamp : undefined,
          status: STATUSES.includes(candidate.status as ChatStatus)
            ? (candidate.status as ChatStatus)
            : undefined,
          text: candidate.text,
          replyTo: typeof candidate.replyTo === 'string' ? candidate.replyTo : undefined,
          reactions: Array.isArray(candidate.reactions) ? candidate.reactions : undefined,
          streaming: candidate.streaming === true,
        },
      ];
    });
  } catch {
    return [];
  }
};

const STICK_THRESHOLD = 24;

const styles = `
  :host {
    --_composer-min: 44px;
    --_gap: 14px;

    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    height: 100%;
    min-height: 0;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface, #08090a);
    color: var(--fx-ink);
    overflow: hidden;
  }

  :host([hidden]) { display: none; }

  .viewport {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }

  .messages {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    padding: 18px 16px;
    min-height: 100%;
    justify-content: flex-end;
  }

  .messages.no-scroll {
    overflow: visible;
  }

  .generated {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
  }

  .generated:empty { display: none; }

  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 40px 20px;
    text-align: center;
    color: var(--fx-ink-muted);
  }

  .empty[hidden] { display: none !important; }

  .empty-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    border-radius: var(--fx-radius-lg, 14px);
    background: color-mix(in srgb, var(--fx-accent) 12%, var(--fx-surface-elevated, #121316));
    border: 1px solid color-mix(in srgb, var(--fx-accent) 24%, var(--fx-border));
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .empty-title {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink);
  }

  .empty-hint {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    max-width: 34ch;
    line-height: 1.45;
  }

  .jump {
    position: absolute;
    left: 50%;
    bottom: 12px;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    padding: 0 12px 0 10px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    line-height: 1;
    box-shadow: var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.32));
    cursor: pointer;
    transform: translateX(-50%);
    will-change: transform, opacity;
    transition: background-color 140ms ease, border-color 140ms ease;
  }

  .jump:hover { background: var(--fx-surface-hover); }
  .jump:focus-visible { outline: none; box-shadow: var(--fx-ring); }
  .jump[hidden] { display: none !important; }
  .jump fx-icon { color: var(--fx-accent-text, var(--fx-accent)); }

  .composer {
    flex: none;
    border-top: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated, #121316);
    padding: 10px;
  }

  .composer[hidden] { display: none !important; }

  .composer-shell {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    padding: 7px 7px 7px 8px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface, #08090a);
    transition: border-color 160ms ease, box-shadow 160ms ease;
  }

  .composer-shell:focus-within {
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  :host([disabled]) .composer-shell { opacity: 0.6; }

  .input {
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--_composer-min);
    max-height: 160px;
    padding: 10px 4px;
    border: 0;
    outline: none;
    resize: none;
    background: transparent;
    color: var(--fx-ink);
    font-family: var(--fx-font-sans, system-ui, sans-serif);
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.5;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    caret-color: var(--fx-accent);
  }

  .input::placeholder {
    color: var(--fx-ink-muted);
    opacity: 0.85;
  }

  .input:disabled { cursor: not-allowed; }

  .attach { flex: none; }

  .send, .stop {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid transparent;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 160ms ease, opacity 160ms ease, color 160ms ease;
  }

  .send {
    background: var(--fx-accent);
    color: var(--fx-on-accent, #fff);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18)), inset 0 1px 0 rgba(255, 255, 255, 0.22);
  }

  .send:hover:not(:disabled) { background: color-mix(in srgb, var(--fx-accent) 88%, var(--fx-ink) 4%); }
  .send:disabled { cursor: not-allowed; opacity: 0.4; }
  .send:focus-visible { outline: none; box-shadow: var(--fx-ring); }
  .send[hidden] { display: none !important; }

  .stop {
    background: var(--fx-surface-hover);
    color: var(--fx-ink);
    border-color: var(--fx-border-strong);
  }

  .stop:hover { background: color-mix(in srgb, var(--fx-danger) 16%, var(--fx-surface-hover)); }
  .stop:focus-visible { outline: none; box-shadow: var(--fx-ring); }
  .stop[hidden] { display: none !important; }

  .stop-glyph {
    width: 10px;
    height: 10px;
    border-radius: 2px;
    background: currentColor;
  }

  @media (prefers-reduced-motion: reduce) {
    .jump, .send, .stop, .composer-shell { transition: none; }
  }
`;

const content = `
  <div class="viewport" part="viewport">
    <div class="messages" part="messages" role="log" aria-live="polite" aria-relevant="additions">
      <div class="empty" part="empty">
        <span class="empty-icon" part="empty-icon" aria-hidden="true"><fx-icon name="sparkles" size="lg"></fx-icon></span>
        <span class="empty-title" part="empty-title"></span>
        <span class="empty-hint" part="empty-hint"></span>
      </div>
      <slot></slot>
      <div class="generated" part="generated"></div>
    </div>
  </div>
  <button class="jump" part="jump" type="button" hidden>
    <fx-icon name="arrow-down" size="sm"></fx-icon>
    <span>Jump to latest</span>
  </button>
  <div class="composer" part="composer">
    <div class="composer-shell" part="composer-shell">
      <fx-icon-button class="attach" part="attach" label="Attach file" size="sm">
        <fx-icon name="paperclip" size="sm"></fx-icon>
      </fx-icon-button>
      <textarea class="input" part="input" rows="1"></textarea>
      <button class="send" part="send" type="button" aria-label="Send message">
        <fx-icon name="arrow-up" size="md"></fx-icon>
      </button>
      <button class="stop" part="stop" type="button" aria-label="Stop generating" hidden>
        <span class="stop-glyph" aria-hidden="true"></span>
      </button>
    </div>
  </div>
`;

export class FxChatThread extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['placeholder', 'streaming', 'disabled', 'show-composer', 'empty-title', 'messages'];
  }

  private viewport!: HTMLDivElement;
  private messagesEl!: HTMLDivElement;
  private generated!: HTMLDivElement;
  private emptyEl!: HTMLDivElement;
  private emptyTitle!: HTMLSpanElement;
  private slotEl!: HTMLSlotElement;
  private jumpBtn!: HTMLButtonElement;
  private composer!: HTMLDivElement;
  private attachBtn!: HTMLElement;
  private input!: HTMLTextAreaElement;
  private sendBtn!: HTMLButtonElement;
  private stopBtn!: HTMLButtonElement;

  private stick = true;
  private lastMessagesRaw = '';
  private pinFrame = 0;
  private readonly observer: MutationObserver | null;

  constructor() {
    super();
    this.observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => this.schedulePin())
        : null;
  }

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.viewport = this.query<HTMLDivElement>('.viewport');
    this.messagesEl = this.query<HTMLDivElement>('.messages');
    this.generated = this.query<HTMLDivElement>('.generated');
    this.emptyEl = this.query<HTMLDivElement>('.empty');
    this.emptyTitle = this.query<HTMLSpanElement>('.empty-title');
    this.slotEl = this.query<HTMLSlotElement>('slot:not([name])');
    this.jumpBtn = this.query<HTMLButtonElement>('.jump');
    this.composer = this.query<HTMLDivElement>('.composer');
    this.attachBtn = this.query<HTMLElement>('.attach');
    this.input = this.query<HTMLTextAreaElement>('.input');
    this.sendBtn = this.query<HTMLButtonElement>('.send');
    this.stopBtn = this.query<HTMLButtonElement>('.stop');

    this.viewport.addEventListener('scroll', this.onScroll, { passive: true });
    this.jumpBtn.addEventListener('click', this.onJump);
    this.input.addEventListener('keydown', this.onKeyDown);
    this.input.addEventListener('input', this.onInput);
    this.sendBtn.addEventListener('click', this.onSend);
    this.stopBtn.addEventListener('click', this.onStop);
    this.attachBtn.addEventListener('click', this.onAttach);
    this.slotEl.addEventListener('slotchange', this.refreshEmpty);

    this.observer?.observe(this.messagesEl, { childList: true, subtree: true, characterData: true });
  }

  /** Public: append a message object (renders an <fx-message-bubble>). */
  public appendMessage(message: ChatMessage): HTMLElement {
    const bubble = this.buildBubble(message);
    this.generated.append(bubble);
    this.refreshEmpty();
    if (message.role === 'user' || message.role === 'assistant') {
      (bubble as unknown as { playEnter?: () => void }).playEnter?.();
    }
    this.schedulePin();
    return bubble;
  }

  public clear(): void {
    this.generated.replaceChildren();
    this.refreshEmpty();
    this.updateJump(false);
  }

  private buildBubble(message: ChatMessage): HTMLElement {
    const bubble = document.createElement('fx-message-bubble');
    bubble.setAttribute('role', message.role);
    if (message.author) bubble.setAttribute('author', message.author);
    if (message.avatar) bubble.setAttribute('avatar', message.avatar);
    if (message.timestamp) bubble.setAttribute('timestamp', message.timestamp);
    if (message.status) bubble.setAttribute('status', message.status);
    if (message.replyTo) bubble.setAttribute('reply-to', message.replyTo);
    if (message.reactions && message.reactions.length > 0) {
      bubble.setAttribute('reactions', JSON.stringify(message.reactions));
    }
    if (message.streaming) bubble.setAttribute('streaming', '');
    bubble.textContent = message.text;
    return bubble;
  }

  private renderList(messages: ChatMessage[]): void {
    this.generated.replaceChildren();
    const frag = document.createDocumentFragment();
    for (const message of messages) frag.append(this.buildBubble(message));
    this.generated.append(frag);
    this.refreshEmpty();
  }

  private safePlaceholder(): string {
    return this.getAttribute('placeholder') ?? 'Ask anything...';
  }

  protected sync(): void {
    if (!this.input) return;

    const messagesRaw = this.getAttribute('messages') ?? '';
    if (messagesRaw !== this.lastMessagesRaw) {
      this.lastMessagesRaw = messagesRaw;
      this.renderList(parseMessages(messagesRaw));
    }

    this.input.placeholder = this.safePlaceholder();
    this.emptyTitle.textContent = this.getAttribute('empty-title') ?? 'Start a conversation';

    const streaming = this.flag('streaming');
    const disabled = this.flag('disabled');

    this.composer.hidden = this.getAttribute('show-composer') === 'false';
    this.input.disabled = disabled;
    this.attachBtn.toggleAttribute('disabled', disabled);
    this.sendBtn.hidden = streaming;
    this.stopBtn.hidden = !streaming;
    this.sendBtn.disabled = disabled || this.input.value.trim().length === 0;

    // `empty-title` doubles as the empty hint only when no messages exist.
    this.emptyEl.querySelector<HTMLElement>('.empty-hint')!.textContent =
      streaming ? 'Generating a response…' : 'Send a message to begin.';

    this.refreshEmpty();
    this.schedulePin();
  }

  private refreshEmpty = (): void => {
    const hasGenerated = this.generated.childElementCount > 0;
    const hasSlotted = this.slotEl
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.emptyEl.hidden = hasGenerated || hasSlotted;
  };

  private schedulePin(): void {
    if (!this.stick) return;
    if (this.pinFrame) return;
    this.pinFrame = requestAnimationFrame(() => {
      this.pinFrame = 0;
      this.scrollToBottom(false);
    });
  }

  private onScroll = (): void => {
    const distance = this.viewport.scrollHeight - this.viewport.scrollTop - this.viewport.clientHeight;
    const atBottom = distance <= STICK_THRESHOLD;
    this.stick = atBottom;
    this.updateJump(!atBottom);
  };

  private scrollToBottom(smooth: boolean): void {
    const top = this.viewport.scrollHeight;
    if (prefersReducedMotion() || !smooth) {
      this.viewport.scrollTop = top;
    } else {
      this.viewport.scrollTo({ top, behavior: 'smooth' });
    }
    this.updateJump(false);
  }

  private updateJump(show: boolean): void {
    if (this.jumpBtn.hidden === !show) return;
    if (show) {
      this.jumpBtn.hidden = false;
      if (!prefersReducedMotion()) {
        const vars = chatJumpVars();
        gsap.fromTo(
          this.jumpBtn,
          { opacity: 0, y: 10, scale: 0.9, xPercent: -50 },
          { opacity: 1, y: 0, scale: 1, xPercent: -50, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
        );
      }
    } else {
      this.jumpBtn.hidden = true;
      gsap.killTweensOf(this.jumpBtn);
    }
  }

  private onJump = (): void => {
    this.stick = true;
    this.scrollToBottom(true);
  };

  private autoGrow(): void {
    this.input.style.height = 'auto';
    this.input.style.height = `${Math.min(this.input.scrollHeight, 160)}px`;
  }

  private onInput = (): void => {
    this.autoGrow();
    this.sendBtn.disabled = this.flag('disabled') || this.input.value.trim().length === 0;
  };

  private send(): void {
    if (this.flag('disabled') || this.flag('streaming')) return;
    const text = this.input.value.trim();
    if (text.length === 0) return;

    // Optimistically append the user's message and keep the view pinned.
    this.stick = true;
    this.appendMessage({ role: 'user', author: 'You', text, timestamp: new Date().toISOString(), status: 'sent' });
    this.input.value = '';
    this.autoGrow();
    this.sendBtn.disabled = true;
    playTick();

    this.dispatchEvent(new CustomEvent('fx-send', { detail: { text }, bubbles: true, composed: true }));
    this.schedulePin();
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter') return;
    if (event.shiftKey) {
      // Shift+Enter inserts a newline: let the textarea handle it natively.
      return;
    }
    if (event.isComposing) return;
    event.preventDefault();
    this.send();
  };

  private onSend = (): void => {
    this.send();
  };

  private onStop = (): void => {
    this.dispatchEvent(new CustomEvent('fx-stop', { bubbles: true, composed: true }));
  };

  private onAttach = (): void => {
    if (this.flag('disabled')) return;
    this.dispatchEvent(new CustomEvent('fx-attach', { bubbles: true, composed: true }));
  };

  disconnectedCallback(): void {
    this.observer?.disconnect();
    if (this.pinFrame) cancelAnimationFrame(this.pinFrame);
    gsap.killTweensOf(this.jumpBtn);
  }
}

if (!customElements.get('fx-chat-thread')) {
  customElements.define('fx-chat-thread', FxChatThread);
}
