import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4a';
import type { FxCommandPalette } from './fx-command-palette';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface PaletteArgs {
  placeholder: string;
  emptyText: string;
  hotkey: boolean;
}

const ITEMS = [
  { id: 'new-doc', label: 'New document', group: 'Create', icon: 'plus', shortcut: '⌘N', description: 'Start a blank document' },
  { id: 'new-board', label: 'New board', group: 'Create', icon: 'folder', description: 'Open a design board' },
  { id: 'search', label: 'Search everything', group: 'Navigate', icon: 'search', shortcut: '⌘F', keywords: 'find locate' },
  { id: 'go-home', label: 'Go to Home', group: 'Navigate', icon: 'home', shortcut: 'G H' },
  { id: 'go-settings', label: 'Go to Settings', group: 'Navigate', icon: 'settings', shortcut: 'G S', keywords: 'preferences config' },
  { id: 'toggle-theme', label: 'Toggle theme', group: 'Preferences', icon: 'moon', shortcut: '⌘⇧L', keywords: 'dark light mode' },
  { id: 'invite', label: 'Invite teammate', group: 'Collaborate', icon: 'users', description: 'Send an invite link' },
  { id: 'archive', label: 'Archive project', group: 'Manage', icon: 'trash', disabled: true, keywords: 'delete remove' },
];

const buildPalette = (args: PaletteArgs): FxCommandPalette => {
  const palette = document.createElement('fx-command-palette') as FxCommandPalette;
  palette.setAttribute('items', JSON.stringify(ITEMS));
  palette.setAttribute('placeholder', args.placeholder);
  palette.setAttribute('empty-text', args.emptyText);
  if (!args.hotkey) palette.setAttribute('hotkey', 'false');
  return palette;
};

const makeButton = (label: string): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 16px;border-radius:var(--fx-radius-pill);border:1px solid var(--fx-accent);background:color-mix(in srgb, var(--fx-accent) 14%, transparent);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);font-weight:500;cursor:pointer;';
  return button;
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-open / fx-select / fx-close: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-open', () => {
    output.textContent = 'fx-open';
  });
  host.addEventListener('fx-select', (event) => {
    const detail = (event as CustomEvent<{ id: string }>).detail;
    output.textContent = `fx-select: { id: "${detail.id}" }`;
  });
  host.addEventListener('fx-close', (event) => {
    const detail = (event as CustomEvent<{ reason: string }>).detail;
    output.textContent = `fx-close: { reason: "${detail.reason}" }`;
  });

  return output;
};

const meta = {
  title: 'Organisms/Command Palette',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const palette = buildPalette(args);
    const trigger = makeButton('Open palette');
    trigger.addEventListener('click', () => palette.show());

    const hint = caption('⌘K / Ctrl+K · ↑↓ navigate · ↵ select · Esc close');

    wrapper.append(hint, trigger, palette, attachLog(palette));
    return wrapper;
  },
  argTypes: {
    placeholder: { control: 'text' },
    emptyText: { control: 'text' },
    hotkey: { control: 'boolean' },
  },
  args: {
    placeholder: 'Type a command or search...',
    emptyText: 'No matching commands',
    hotkey: true,
  },
} satisfies Meta<PaletteArgs>;

export default meta;
type Story = StoryObj<PaletteArgs>;

export const Default: Story = {};

export const OpenOnMount: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const palette = buildPalette(args);
    wrapper.append(caption('show() on connect · fuzzy filter · grouped sections'), palette, attachLog(palette));
    queueMicrotask(() => palette.show());
    return wrapper;
  },
};

export const HotkeyDisabled: Story = {
  args: { hotkey: false },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const palette = buildPalette(args);
    const trigger = makeButton('Open palette');
    trigger.addEventListener('click', () => palette.show());
    wrapper.append(
      caption('hotkey="false" · Ctrl+K unbound · open via API only'),
      trigger,
      palette,
      attachLog(palette),
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      // The palette is a modal overlay, so a side-by-side matrix cannot open
      // two at once. Show the themed trigger; open it to inspect the resolved
      // theme (it inherits from the surrounding `data-theme` panel).
      const palette = buildPalette({ ...args, hotkey: false });
      const trigger = makeButton('Open palette');
      trigger.addEventListener('click', () => palette.show());
      const holder = document.createElement('div');
      holder.style.display = 'flex';
      holder.style.flexDirection = 'column';
      holder.style.gap = '8px';
      holder.append(trigger, palette);
      return holder;
    }),
};
