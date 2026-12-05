import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-2b';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from './story-utils';

type Orientation = 'vertical' | 'horizontal';

interface RadioArgs {
  value: string;
  orientation: Orientation;
  disabled: boolean;
}

const OPTIONS = [
  ['monthly', 'Monthly'],
  ['yearly', 'Yearly'],
  ['lifetime', 'Lifetime'],
] as const;

const createGroup = (args: RadioArgs): HTMLElement => {
  const group = document.createElement('fx-radio-group');
  group.setAttribute('name', 'billing');
  group.setAttribute('value', args.value);
  group.setAttribute('orientation', args.orientation);
  setFlag(group, 'disabled', args.disabled);

  for (const [value, label] of OPTIONS) {
    const radio = document.createElement('fx-radio');
    radio.setAttribute('value', value);
    radio.setAttribute('label', label);
    group.append(radio);
  }

  return group;
};

const meta = {
  title: 'Atoms/Radio Group',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(createGroup(args));
    wrapper.append(caption('arrows move selection · one roving tab stop'));
    return wrapper;
  },
  argTypes: {
    value: { control: { type: 'inline-radio' }, options: OPTIONS.map(([value]) => value) },
    orientation: { control: { type: 'inline-radio' }, options: ['vertical', 'horizontal'] },
    disabled: { control: 'boolean' },
  },
  args: {
    value: 'monthly',
    orientation: 'vertical',
    disabled: false,
  },
} satisfies Meta<RadioArgs>;

export default meta;
type Story = StoryObj<RadioArgs>;

export const Vertical: Story = {};

export const Horizontal: Story = {
  args: { orientation: 'horizontal', value: 'yearly' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Interactive: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('arrow down / right advances the selection'));
    wrapper.append(createGroup({ value: 'monthly', orientation: 'vertical', disabled: false }));
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix((theme) => createGroup({ value: theme === 'dark' ? 'yearly' : 'monthly', orientation: 'vertical', disabled: false })),
};
