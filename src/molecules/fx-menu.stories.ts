import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3b';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

type Placement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

interface MenuArgs {
  placement: Placement;
}

const ITEMS = [
  { id: 'edit', label: 'Edit details', icon: 'sparkles', shortcut: '⌘E' },
  { id: 'duplicate', label: 'Duplicate', icon: 'copy', shortcut: '⌘D' },
  { id: 'search', label: 'Find similar', icon: 'search' },
  { id: 'mark', label: 'Mark as reviewed', icon: 'check' },
  { id: 'divider', divider: true },
  { id: 'archive', label: 'Archive', icon: 'alert' },
  { id: 'delete', label: 'Delete', icon: 'close', shortcut: '⌫', danger: true },
];

const makeTrigger = (label: string): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('slot', 'trigger');
  button.textContent = label;
  button.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;';
  return button;
};

const create = (args: MenuArgs): HTMLElement => {
  const node = document.createElement('fx-menu');
  node.setAttribute('items', JSON.stringify(ITEMS));
  node.setAttribute('placement', args.placement);
  node.append(makeTrigger('Actions'));
  return node;
};

const log = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-select: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-select', (event) => {
    const detail = (event as CustomEvent<{ id: string }>).detail;
    output.textContent = `fx-select: { id: "${detail.id}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Menu',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.minHeight = '360px';
    wrapper.append(caption('ArrowDown / ArrowUp / Home / End · Enter selects · Esc closes'), create(args), log(wrapper));
    return wrapper;
  },
  argTypes: {
    placement: {
      control: 'inline-radio',
      options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'],
    },
  },
  args: {
    placement: 'bottom-start',
  },
} satisfies Meta<MenuArgs>;

export default meta;
type Story = StoryObj<MenuArgs>;

export const Default: Story = {};

export const BottomEnd: Story = {
  args: { placement: 'bottom-end' },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.alignItems = 'flex-end';
    wrapper.append(caption('bottom-end alignment'), create(args), log(wrapper));
    return wrapper;
  },
};

export const TopStart: Story = {
  args: { placement: 'top-start' },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.paddingTop = '220px';
    wrapper.append(caption('top-start · opens above the trigger'), create(args), log(wrapper));
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.paddingBottom = '8px';
      box.append(create({ placement: 'bottom-start' }));
      return box;
    }),
};
