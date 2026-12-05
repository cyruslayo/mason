import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-button';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage } from './story-utils';

interface ButtonArgs {
  label: string;
  variant: 'primary' | 'secondary' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  magnetic: boolean;
  disabled: boolean;
  loading: boolean;
}

const create = (args: ButtonArgs): HTMLElement => {
  const node = document.createElement('fx-button');
  node.textContent = args.label;
  node.setAttribute('variant', args.variant);
  node.setAttribute('size', args.size);
  setFlag(node, 'magnetic', args.magnetic);
  setFlag(node, 'disabled', args.disabled);
  setFlag(node, 'loading', args.loading);
  return node;
};

const meta = {
  title: 'Atoms/Button',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage();
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'ghost'],
    },
    size: {
      control: { type: 'inline-radio' },
      options: ['sm', 'md', 'lg'],
    },
    magnetic: { control: 'boolean' },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
  args: {
    label: 'Deploy component',
    variant: 'primary',
    size: 'md',
    magnetic: false,
    disabled: false,
    loading: false,
  },
} satisfies Meta<ButtonArgs>;

export default meta;
type Story = StoryObj<ButtonArgs>;

export const Primary: Story = {};

export const Secondary: Story = {
  args: { variant: 'secondary', label: 'Cancel' },
};

export const Ghost: Story = {
  args: { variant: 'ghost', label: 'Learn more' },
};

export const Magnetic: Story = {
  args: { magnetic: true, label: 'Pull me in' },
};

export const Loading: Story = {
  args: { loading: true, label: 'Saving' },
};

export const Disabled: Story = {
  args: { disabled: true, label: 'Unavailable' },
};

export const AllVariants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const sizes = [
      { size: 'sm' as const, note: 'sm · 32px' },
      { size: 'md' as const, note: 'md · 40px' },
      { size: 'lg' as const, note: 'lg · 48px' },
    ];
    const variants = ['primary', 'secondary', 'ghost'] as const;

    for (const { size, note } of sizes) {
      wrapper.append(caption(note));
      const line = row();
      for (const variant of variants) {
        line.append(create({
          label: `${variant}`,
          variant,
          size,
          magnetic: false,
          disabled: false,
          loading: false,
        }));
      }
      wrapper.append(line);
    }

    wrapper.append(caption('states'));
    const states = row();
    states.append(
      create({ label: 'Loading', variant: 'primary', size: 'md', magnetic: false, disabled: false, loading: true }),
      create({ label: 'Disabled', variant: 'primary', size: 'md', magnetic: false, disabled: true, loading: false }),
      create({ label: 'Magnetic', variant: 'secondary', size: 'md', magnetic: true, disabled: false, loading: false }),
    );
    wrapper.append(states);

    return wrapper;
  },
};
