import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3z';
import type { FxContextMenu } from '../molecules/fx-context-menu';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface ContextArgs {
  items: string;
  disabled: boolean;
}

const MENU_ITEMS = [
  { id: 'copy', label: 'Copy', icon: 'copy', shortcut: '⌘C' },
  { id: 'duplicate', label: 'Duplicate', icon: 'plus', shortcut: '⌘D' },
  { id: 'rename', label: 'Rename…', icon: 'edit', shortcut: 'F2' },
  { id: 'archive', label: 'Archive', icon: 'folder' },
  { divider: true, id: 'd1' },
  { id: 'share', label: 'Share…', icon: 'share' },
  { id: 'delete', label: 'Delete', icon: 'trash', shortcut: '⌫', danger: true },
];

const targetZone = (label: string): HTMLElement => {
  const zone = document.createElement('div');
  zone.style.display = 'flex';
  zone.style.alignItems = 'center';
  zone.style.justifyContent = 'center';
  zone.style.width = '100%';
  zone.style.minHeight = '200px';
  zone.style.padding = '24px';
  zone.style.borderRadius = 'var(--fx-radius-lg, 14px)';
  zone.style.border = '1px dashed var(--fx-border-strong)';
  zone.style.background = 'var(--fx-surface-elevated)';
  zone.style.color = 'var(--fx-ink-muted)';
  zone.style.fontSize = '0.8125rem';
  zone.style.textAlign = 'center';
  zone.textContent = label;
  return zone;
};

const create = (args: ContextArgs): FxContextMenu => {
  const node = document.createElement('fx-context-menu') as FxContextMenu;
  node.setAttribute('items', args.items);
  if (args.disabled) node.setAttribute('disabled', '');
  node.style.width = '100%';
  node.append(targetZone('Right-click anywhere in this region — or focus it and press Shift+F10'));
  return node;
};

const base: ContextArgs = {
  items: JSON.stringify(MENU_ITEMS),
  disabled: false,
};

const meta = {
  title: 'Molecules/Context Menu',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '560px';
    const node = create(args);

    const out = document.createElement('p');
    out.textContent = 'fx-select: —';
    out.style.margin = '0';
    out.style.fontFamily = 'var(--fx-font-mono)';
    out.style.fontSize = '0.6875rem';
    out.style.color = 'var(--fx-ink-muted)';
    node.addEventListener('fx-select', (event) => {
      out.textContent = `fx-select: ${JSON.stringify((event as CustomEvent).detail)}`;
    });

    wrapper.append(
      caption('cursor-anchored · clamped to viewport · Arrow/Home/End/Enter/Escape'),
      node,
      out,
    );
    return wrapper;
  },
  argTypes: {
    items: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<ContextArgs>;

export default meta;
type Story = StoryObj<ContextArgs>;

export const Default: Story = {};

export const Minimal: Story = {
  args: {
    items: JSON.stringify([
      { id: 'cut', label: 'Cut', shortcut: '⌘X' },
      { id: 'copy', label: 'Copy', shortcut: '⌘C' },
      { id: 'paste', label: 'Paste', shortcut: '⌘V', disabled: true },
    ]),
  },
};

export const WithDanger: Story = {
  args: {
    items: JSON.stringify([
      { id: 'open', label: 'Open', icon: 'external' },
      { id: 'download', label: 'Download', icon: 'download' },
      { divider: true, id: 'd1' },
      { id: 'delete', label: 'Delete permanently', icon: 'trash', danger: true },
    ]),
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '560px';
    const node = create(args);
    wrapper.append(caption('disabled — right-click is a no-op, no popover opens'), node);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const node = create({ items: base.items, disabled: false });
      node.style.width = '100%';
      return node;
    }),
};
