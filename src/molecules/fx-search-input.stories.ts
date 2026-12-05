import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3a';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface SearchArgs {
  placeholder: string;
  shortcut: string;
  loading: boolean;
  clearable: boolean;
  disabled: boolean;
  value: string;
}

const create = (args: SearchArgs): HTMLElement => {
  const node = document.createElement('fx-search-input');
  node.setAttribute('placeholder', args.placeholder);
  if (args.shortcut) node.setAttribute('shortcut', args.shortcut);
  if (args.value) node.setAttribute('value', args.value);
  if (!args.clearable) node.setAttribute('clearable', 'false');
  setFlag(node, 'loading', args.loading);
  setFlag(node, 'disabled', args.disabled);
  node.style.maxWidth = '380px';
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'events: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  node.addEventListener('fx-input', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    output.textContent = `fx-input: "${detail.value}"`;
  });
  node.addEventListener('fx-submit', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    output.textContent = `fx-submit: "${detail.value}"`;
  });
  node.addEventListener('fx-clear', () => {
    output.textContent = 'fx-clear';
  });

  return output;
};

const meta = {
  title: 'Molecules/SearchInput',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const node = create(args);
    wrapper.append(node, log(node), caption('type to swap the shortcut for a clear button'));
    return wrapper;
  },
  argTypes: {
    placeholder: { control: 'text' },
    shortcut: { control: 'text' },
    loading: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    value: { control: 'text' },
  },
  args: {
    placeholder: 'Search...',
    shortcut: '⌘K',
    loading: false,
    clearable: true,
    disabled: false,
    value: '',
  },
} satisfies Meta<SearchArgs>;

export default meta;
type Story = StoryObj<SearchArgs>;

export const Default: Story = {};

export const Filled: Story = {
  args: { value: 'design system' },
};

export const Loading: Story = {
  args: { loading: true, placeholder: 'Searching…' },
};

export const NoShortcut: Story = {
  args: { shortcut: '' },
};

export const NotClearable: Story = {
  args: { clearable: false, value: 'fixed query' },
};

export const Disabled: Story = {
  args: { disabled: true, value: 'locked' },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        placeholder: 'Search...',
        shortcut: '⌘K',
        loading: false,
        clearable: true,
        disabled: false,
        value: '',
      }),
    ),
};
