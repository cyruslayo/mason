import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-tabs';
import '../tokens/tokens.css';
import { caption, row, stage } from '../atoms/story-utils';

interface TabsArgs {
  variant: 'segmented' | 'underline';
  value: string;
  disabled: boolean;
}

const ITEMS = [
  { value: 'overview', label: 'Overview' },
  { value: 'activity', label: 'Activity' },
  { value: 'settings', label: 'Settings' },
  { value: 'billing', label: 'Billing' },
];

/** Deliberately unequal labels: the pill must follow real measured widths. */
const UNEQUAL = [
  { value: 'in', label: 'In' },
  { value: 'throughput', label: 'Throughput' },
  { value: 'latency', label: 'p99 latency' },
  { value: 'errors', label: 'Errors & retries' },
];

const create = (args: TabsArgs, items = ITEMS): HTMLElement => {
  const node = document.createElement('fx-tabs');
  node.setAttribute('items', JSON.stringify(items));
  node.setAttribute('value', args.value);
  node.setAttribute('variant', args.variant);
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
  title: 'Molecules/Tabs',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage();
    wrapper.append(create(args), log(wrapper));
    return wrapper;
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['segmented', 'underline'] },
    value: { control: 'select', options: ITEMS.map((item) => item.value) },
    disabled: { control: 'boolean' },
  },
  args: {
    variant: 'segmented',
    value: 'overview',
    disabled: false,
  },
} satisfies Meta<TabsArgs>;

export default meta;
type Story = StoryObj<TabsArgs>;

export const Segmented: Story = {};

export const Underline: Story = {
  args: { variant: 'underline' },
};

export const UnequalWidths: Story = {
  render: (args) => {
    const wrapper = stage();
    wrapper.append(
      caption('unequal tabs · ArrowRight / ArrowLeft / Home / End'),
      create({ ...args, value: 'throughput' }, UNEQUAL),
      log(wrapper),
    );
    return wrapper;
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const SlottedButtons: Story = {
  render: () => {
    const wrapper = stage();
    wrapper.append(caption('slotted <button role="tab"> children'));

    const node = document.createElement('fx-tabs');
    node.setAttribute('value', 'day');

    for (const [value, label] of [
      ['day', 'Day'],
      ['week', 'Week'],
      ['month', 'Month'],
    ]) {
      const button = document.createElement('button');
      button.setAttribute('role', 'tab');
      button.dataset.value = value;
      button.textContent = label;
      button.style.cssText =
        'height:36px;padding:0 14px;border:0;border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:0.8125rem;cursor:pointer;';
      node.append(button);
    }

    wrapper.append(node, log(wrapper));
    return wrapper;
  },
};

export const AllVariants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });

    const section = (title: string, node: HTMLElement): void => {
      const line = row();
      line.append(node);
      wrapper.append(caption(title), line);
    };

    section('segmented · default', create({ variant: 'segmented', value: 'activity', disabled: false }));
    section('underline · Billing selected', create({ variant: 'underline', value: 'billing', disabled: false }));
    section(
      'unequal widths · segmented',
      create({ variant: 'segmented', value: 'throughput', disabled: false }, UNEQUAL),
    );
    section('disabled', create({ variant: 'segmented', value: 'settings', disabled: true }));

    return wrapper;
  },
};
