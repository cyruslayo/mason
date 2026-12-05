import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-dropdown';
import '../tokens/tokens.css';
import { caption, row, stage } from '../atoms/story-utils';

interface DropdownArgs {
  label: string;
  placeholder: string;
  value: string;
  disabled: boolean;
  withMeta: boolean;
}

const OPTIONS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'mango', label: 'Mango' },
  { value: 'peach', label: 'Peach' },
];

const RICH = [
  {
    value: 'standard',
    label: 'Standard',
    description: 'Shared compute, burst-friendly',
    shortcut: 'S',
  },
  {
    value: 'dedicated',
    label: 'Dedicated',
    description: 'Pinned cores, predictable p99',
    shortcut: 'D',
  },
  {
    value: 'batch',
    label: 'Batch',
    description: 'Spot pricing, preemptible',
    shortcut: 'B',
  },
  {
    value: 'archive',
    label: 'Archive',
    description: 'Cold storage, minutes to warm',
    shortcut: 'A',
  },
];

const create = (args: DropdownArgs): HTMLElement => {
  const node = document.createElement('fx-dropdown');
  node.setAttribute('label', args.label);
  node.setAttribute('placeholder', args.placeholder);
  node.setAttribute('value', args.value);
  node.setAttribute('options', JSON.stringify(args.withMeta ? RICH : OPTIONS));
  if (args.disabled) node.setAttribute('disabled', '');
  return node;
};

const log = (target: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  target.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string; index: number }>).detail;
    output.textContent = `fx-change: { value: "${detail.value}", index: ${detail.index} }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Dropdown',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage();
    wrapper.style.minHeight = '420px';
    wrapper.append(create(args), log(wrapper));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'select', options: ['', ...OPTIONS.map((option) => option.value)] },
    disabled: { control: 'boolean' },
    withMeta: { control: 'boolean', name: 'Rich options' },
  },
  args: {
    label: 'Fruit',
    placeholder: 'Select…',
    value: '',
    disabled: false,
    withMeta: false,
  },
} satisfies Meta<DropdownArgs>;

export default meta;
type Story = StoryObj<DropdownArgs>;

export const Default: Story = {};

export const RichOptions: Story = {
  args: { withMeta: true, label: 'Tier', value: 'standard' },
};

export const Selected: Story = {
  args: { value: 'cherry' },
};

export const Disabled: Story = {
  args: { disabled: true, value: 'mango' },
};

/**
 * The menu is a top-layer popover, so it must escape an overflow container
 * entirely. Scroll the box and the menu stays anchored to the trigger.
 */
export const InsideOverflowContainer: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });

    const scroller = document.createElement('div');
    scroller.style.cssText =
      'width:260px;height:120px;overflow:auto;padding:12px;border:1px dashed var(--fx-border-strong);border-radius:var(--fx-radius-md);background:var(--fx-surface-elevated);';
    scroller.append(create({ label: 'Clipped?', placeholder: 'Open me', value: '', disabled: false, withMeta: true }));

    wrapper.append(
      caption('overflow:auto container · menu escapes via popover top layer'),
      scroller,
      log(wrapper),
    );
    return wrapper;
  },
};

export const AllStates: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('empty · selected · rich · disabled'));
    wrapper.append(
      row('24px').append(
        create({ label: 'Empty', placeholder: 'Select…', value: '', disabled: false, withMeta: false }),
        create({ label: 'Selected', placeholder: 'Select…', value: 'peach', disabled: false, withMeta: false }),
        create({ label: 'Tier', placeholder: 'Select…', value: 'dedicated', disabled: false, withMeta: true }),
        create({ label: 'Locked', placeholder: 'Select…', value: '', disabled: true, withMeta: false }),
      ) as unknown as HTMLElement,
    );
    return wrapper;
  },
};
