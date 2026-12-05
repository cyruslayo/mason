import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3a';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface ComboboxArgs {
  label: string;
  placeholder: string;
  value: string;
  clearable: boolean;
  disabled: boolean;
  grouped: boolean;
  emptyText: string;
}

const FRUITS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'mango', label: 'Mango' },
  { value: 'peach', label: 'Peach' },
  { value: 'pear', label: 'Pear' },
];

const GROUPED = [
  {
    group: 'Compute',
    value: 'standard',
    label: 'Standard',
    description: 'Shared cores, burst-friendly',
  },
  {
    group: 'Compute',
    value: 'dedicated',
    label: 'Dedicated',
    description: 'Pinned cores, predictable p99',
  },
  {
    group: 'Storage',
    value: 'block',
    label: 'Block storage',
    description: 'Attached volumes, low latency',
  },
  {
    group: 'Storage',
    value: 'object',
    label: 'Object storage',
    description: 'Durable buckets, eventual reads',
  },
  {
    group: 'Storage',
    value: 'archive',
    label: 'Archive',
    description: 'Cold tier, minutes to warm',
    disabled: true,
  },
];

const create = (args: ComboboxArgs): HTMLElement => {
  const node = document.createElement('fx-combobox');
  node.setAttribute('label', args.label);
  node.setAttribute('placeholder', args.placeholder);
  node.setAttribute('options', JSON.stringify(args.grouped ? GROUPED : FRUITS));
  if (args.value) node.setAttribute('value', args.value);
  if (args.clearable) node.setAttribute('clearable', '');
  if (args.emptyText) node.setAttribute('empty-text', args.emptyText);
  setFlag(node, 'disabled', args.disabled);
  node.style.maxWidth = '360px';
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  node.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string; option: { label: string } | null }>)
      .detail;
    output.textContent = detail.option
      ? `fx-change: { value: "${detail.value}", label: "${detail.option.label}" }`
      : 'fx-change: { value: "" }';
  });

  return output;
};

const meta = {
  title: 'Molecules/Combobox',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.minHeight = '360px';
    const node = create(args);
    wrapper.append(node, log(node), caption('type to filter · arrows navigate · enter selects'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'text' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    grouped: { control: 'boolean', name: 'Grouped options' },
    emptyText: { control: 'text' },
  },
  args: {
    label: 'Fruit',
    placeholder: 'Search fruit…',
    value: '',
    clearable: false,
    disabled: false,
    grouped: false,
    emptyText: 'No results found',
  },
} satisfies Meta<ComboboxArgs>;

export default meta;
type Story = StoryObj<ComboboxArgs>;

export const Default: Story = {};

export const Grouped: Story = {
  args: { grouped: true, label: 'Instance type', value: 'dedicated' },
};

export const Clearable: Story = {
  args: { clearable: true, value: 'cherry' },
};

export const Disabled: Story = {
  args: { disabled: true, value: 'mango' },
};

export const EmptyState: Story = {
  args: { emptyText: 'No fruit matches that', placeholder: 'Try "zzz"' },
};

/** The listbox is a top-layer popover, so it escapes overflow containers. */
export const InsideOverflowContainer: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });

    const scroller = document.createElement('div');
    scroller.style.cssText =
      'width:280px;height:110px;overflow:auto;padding:12px;border:1px dashed var(--fx-border-strong);border-radius:var(--fx-radius-md);background:var(--fx-surface-elevated);';
    const node = create({
      label: 'Clipped?',
      placeholder: 'Open me',
      value: '',
      clearable: false,
      disabled: false,
      grouped: true,
      emptyText: 'No results found',
    });
    scroller.append(node);

    wrapper.append(
      caption('overflow:auto container · listbox escapes via popover top layer'),
      scroller,
      log(node),
    );
    return wrapper;
  },
};

export const AllStates: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('empty · selected · grouped · disabled'));

    const items = row('24px');
    items.append(
      create({
        label: 'Empty',
        placeholder: 'Search…',
        value: '',
        clearable: false,
        disabled: false,
        grouped: false,
        emptyText: 'No results found',
      }),
      create({
        label: 'Selected',
        placeholder: 'Search…',
        value: 'peach',
        clearable: true,
        disabled: false,
        grouped: false,
        emptyText: 'No results found',
      }),
      create({
        label: 'Tier',
        placeholder: 'Search…',
        value: 'dedicated',
        clearable: false,
        disabled: false,
        grouped: true,
        emptyText: 'No results found',
      }),
      create({
        label: 'Locked',
        placeholder: 'Search…',
        value: '',
        clearable: false,
        disabled: true,
        grouped: false,
        emptyText: 'No results found',
      }),
    );
    wrapper.append(items as unknown as HTMLElement);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        label: 'Instance type',
        placeholder: 'Search…',
        value: 'dedicated',
        clearable: true,
        disabled: false,
        grouped: true,
        emptyText: 'No results found',
      }),
    ),
};
