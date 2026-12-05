import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4c';
import type { FxChatThread } from './fx-chat-thread';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface ChatArgs {
  placeholder: string;
  streaming: boolean;
  disabled: boolean;
  showComposer: boolean;
  emptyTitle: string;
}

const seedMessages = [
  {
    role: 'assistant',
    author: 'Mason',
    text: 'Hi! I can help you review this pull request, summarise a thread, or draft a migration plan. What are we working on?',
    timestamp: new Date(Date.now() - 120_000).toISOString(),
    reactions: [{ emoji: '👋', count: 2, active: true }],
  },
  {
    role: 'user',
    author: 'You',
    text: 'Summarise the open review comments on PR #482.',
    timestamp: new Date(Date.now() - 90_000).toISOString(),
    status: 'read',
  },
  {
    role: 'assistant',
    author: 'Mason',
    text: 'Three suggestions, all in autoscroll.ts. Devon wants the jump pill to spring in, Priya flagged a stale closure in the scroll listener, and Sam asked for reduced-motion parity. Nothing blocking.',
    timestamp: new Date(Date.now() - 60_000).toISOString(),
    reactions: [
      { emoji: '👍', count: 4 },
      { emoji: '🎯', count: 1, active: true },
    ],
  },
];

const createThread = (args: ChatArgs): HTMLElement => {
  const el = document.createElement('fx-chat-thread');
  el.setAttribute('placeholder', args.placeholder);
  el.setAttribute('empty-title', args.emptyTitle);
  setFlag(el, 'streaming', args.streaming);
  setFlag(el, 'disabled', args.disabled);
  el.setAttribute('show-composer', String(args.showComposer));
  el.setAttribute('messages', JSON.stringify(seedMessages));
  el.style.width = '100%';
  el.style.height = '440px';
  return el;
};

const meta = {
  title: 'Organisms/ChatThread',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '680px';
    const thread = createThread(args);
    wrapper.append(caption('Enter to send · Shift+Enter for newline'), thread);
    return wrapper;
  },
  argTypes: {
    placeholder: { control: 'text' },
    streaming: { control: 'boolean' },
    disabled: { control: 'boolean' },
    showComposer: { control: 'boolean' },
    emptyTitle: { control: 'text' },
  },
  args: {
    placeholder: 'Ask anything...',
    streaming: false,
    disabled: false,
    showComposer: true,
    emptyTitle: 'Start a conversation',
  },
} satisfies Meta<ChatArgs>;

export default meta;
type Story = StoryObj<ChatArgs>;

export const Default: Story = {};

export const Empty: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '680px';
    const thread = document.createElement('fx-chat-thread');
    thread.setAttribute('placeholder', args.placeholder);
    thread.setAttribute('empty-title', args.emptyTitle);
    thread.style.width = '100%';
    thread.style.height = '420px';
    wrapper.append(caption('empty state · composer ready'), thread);
    return wrapper;
  },
};

export const Streaming: Story = {
  args: { streaming: true },
};

export const LiveSendAndStream: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '680px';

    const thread = document.createElement('fx-chat-thread') as FxChatThread;
    thread.setAttribute('placeholder', 'Ask anything...');
    thread.setAttribute('empty-title', 'Ask Mason a question');
    thread.setAttribute('messages', JSON.stringify(seedMessages.slice(0, 1)));
    thread.style.width = '100%';
    thread.style.height = '460px';

    const status = document.createElement('p');
    status.style.margin = '0';
    status.style.fontFamily = 'var(--fx-font-mono)';
    status.style.fontSize = '0.6875rem';
    status.style.color = 'var(--fx-ink-muted)';
    status.textContent = 'fx-send: —';

    let streamingTimer: number | null = null;

    const streamReply = (prompt: string): void => {
      const full = `Here is a quick take on “${prompt.trim()}”: the change is safe to ship, but I would add a reduced-motion test before merging.`;
      thread.setAttribute('streaming', '');
      const bubble = thread.appendMessage({
        role: 'assistant',
        author: 'Mason',
        text: '',
        timestamp: new Date().toISOString(),
      });
      bubble.setAttribute('streaming', '');
      const target = bubble;
      let index = 0;
      const type = (): void => {
        index += 2;
        target.textContent = full.slice(0, index);
        if (index < full.length) {
          streamingTimer = window.setTimeout(type, 16);
        } else {
          target.removeAttribute('streaming');
          bubble.setAttribute('status', 'read');
          thread.removeAttribute('streaming');
          streamingTimer = null;
        }
      };
      streamingTimer = window.setTimeout(type, 240);
    };

    thread.addEventListener('fx-send', (event) => {
      const detail = (event as CustomEvent<{ text: string }>).detail;
      status.textContent = `fx-send: { text: "${detail.text}" }`;
      streamReply(detail.text);
    });

    thread.addEventListener('fx-stop', () => {
      if (streamingTimer !== null) {
        window.clearTimeout(streamingTimer);
        streamingTimer = null;
      }
      thread.removeAttribute('streaming');
      const bubbles = thread.querySelectorAll('fx-message-bubble[streaming]');
      for (const bubble of bubbles) bubble.removeAttribute('streaming');
      status.textContent = 'fx-stop: generation halted';
    });

    thread.addEventListener('fx-attach', () => {
      status.textContent = 'fx-attach: attachment requested';
    });

    const controls = row('10px');
    const toggleStream = document.createElement('fx-button');
    toggleStream.setAttribute('variant', 'secondary');
    toggleStream.setAttribute('size', 'sm');
    toggleStream.textContent = 'Toggle streaming';
    toggleStream.addEventListener('click', () => {
      thread.toggleAttribute('streaming');
    });

    const clear = document.createElement('fx-button');
    clear.setAttribute('variant', 'ghost');
    clear.setAttribute('size', 'sm');
    clear.textContent = 'Clear thread';
    clear.addEventListener('click', () => thread.clear());

    controls.append(toggleStream, clear);

    wrapper.append(caption('live send + streaming demo'), thread, controls, status);
    return wrapper;
  },
};

export const MessageBubbleReactions: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '680px';
    const thread = document.createElement('fx-chat-thread');
    thread.setAttribute('messages', JSON.stringify(seedMessages));
    thread.setAttribute('show-composer', 'false');
    thread.style.width = '100%';
    thread.style.height = '380px';

    const status = document.createElement('p');
    status.style.margin = '0';
    status.style.fontFamily = 'var(--fx-font-mono)';
    status.style.fontSize = '0.6875rem';
    status.style.color = 'var(--fx-ink-muted)';
    status.textContent = 'fx-react / fx-copy: —';
    thread.addEventListener('fx-react', (event) => {
      status.textContent = `fx-react: { emoji: "${(event as CustomEvent<{ emoji: string }>).detail.emoji}" }`;
    });
    thread.addEventListener('fx-copy', (event) => {
      const detail = (event as CustomEvent<{ copied: boolean }>).detail;
      status.textContent = `fx-copy: { copied: ${detail.copied} }`;
    });

    wrapper.append(caption('click a reaction or the copy action'), thread, status);
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.display = 'flex';
      box.style.flexDirection = 'column';
      box.style.gap = '16px';
      box.style.width = '100%';
      const thread = createThread({
        placeholder: 'Ask anything...',
        streaming: false,
        disabled: false,
        showComposer: true,
        emptyTitle: 'Start a conversation',
      });
      thread.style.height = '360px';
      box.append(thread);
      return box;
    }),
};
