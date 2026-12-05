import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2c';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from './story-utils';

type Variant = 'ring' | 'dots';
type Size = 'xs' | 'sm' | 'md' | 'lg';

interface SpinnerArgs {
  variant: Variant;
  size: Size;
  label: string;
}

const create = (args: SpinnerArgs): HTMLElement => {
  const node = document.createElement('fx-spinner');
  node.setAttribute('variant', args.variant);
  node.setAttribute('size', args.size);
  node.setAttribute('label', args.label);
  return node;
};

const meta = {
  title: 'Atoms/Spinner',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ gap: '16px' });
    wrapper.append(create(args), caption(`${args.variant} · size ${args.size}`));
    return wrapper;
  },
  argTypes: {
    variant: { control: { type: 'inline-radio' }, options: ['ring', 'dots'] },
    size: { control: { type: 'inline-radio' }, options: ['xs', 'sm', 'md', 'lg'] },
    label: { control: 'text' },
  },
  args: {
    variant: 'ring',
    size: 'md',
    label: 'Loading',
  },
} satisfies Meta<SpinnerArgs>;

export default meta;
type Story = StoryObj<SpinnerArgs>;

export const Default: Story = {};

export const Dots: Story = {
  args: { variant: 'dots', size: 'md' },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ gap: '18px' });
    for (const variant of ['ring', 'dots'] as const) {
      const line = row('20px');
      for (const size of ['xs', 'sm', 'md', 'lg'] as const) {
        line.append(create({ variant, size, label: 'Loading' }));
      }
      wrapper.append(caption(variant), line);
    }
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('18px');
      line.append(
        create({ variant: 'ring', size: 'lg', label: 'Loading' }),
        create({ variant: 'dots', size: 'lg', label: 'Loading' }),
      );
      return line;
    }),
};
