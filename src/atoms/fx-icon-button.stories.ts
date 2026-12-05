import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-icon';
import './fx-icon-button';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';
type Shape = 'square' | 'circle';

interface IconButtonArgs {
  label: string;
  icon: string;
  variant: Variant;
  size: Size;
  shape: Shape;
  magnetic: boolean;
  disabled: boolean;
  loading: boolean;
}

const iconSizeFor = (size: Size): 'sm' | 'md' | 'lg' => size;

const create = (args: IconButtonArgs): HTMLElement => {
  const node = document.createElement('fx-icon-button');
  node.setAttribute('label', args.label);
  node.setAttribute('variant', args.variant);
  node.setAttribute('size', args.size);
  node.setAttribute('shape', args.shape);
  setFlag(node, 'magnetic', args.magnetic);
  setFlag(node, 'disabled', args.disabled);
  setFlag(node, 'loading', args.loading);

  const icon = document.createElement('fx-icon');
  icon.setAttribute('name', args.icon);
  icon.setAttribute('size', iconSizeFor(args.size));
  node.append(icon);

  return node;
};

const base: IconButtonArgs = {
  label: 'Add item',
  icon: 'plus',
  variant: 'ghost',
  size: 'md',
  shape: 'square',
  magnetic: false,
  disabled: false,
  loading: false,
};

const meta = {
  title: 'Atoms/IconButton',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(caption(`aria-label “${args.label}” · ${args.size} size`));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    icon: {
      control: { type: 'select' },
      options: ['plus', 'search', 'copy', 'close', 'sparkles', 'chevron-down'],
    },
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'ghost'],
    },
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
    shape: { control: { type: 'inline-radio' }, options: ['square', 'circle'] },
    magnetic: { control: 'boolean' },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<IconButtonArgs>;

export default meta;
type Story = StoryObj<IconButtonArgs>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('primary · secondary · ghost'));
    const line = row();
    for (const variant of ['primary', 'secondary', 'ghost'] as const) {
      line.append(create({ ...base, variant, label: `${variant} action` }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('sm · 28px · md · 34px · lg · 40px'));
    const line = row();
    for (const size of ['sm', 'md', 'lg'] as const) {
      line.append(create({ ...base, size, variant: 'secondary', label: `${size} action` }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Shapes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('square · circle'));
    const line = row();
    line.append(
      create({ ...base, shape: 'square', variant: 'secondary', label: 'Square' }),
      create({ ...base, shape: 'circle', variant: 'secondary', label: 'Circle' }),
      create({ ...base, shape: 'circle', variant: 'primary', icon: 'sparkles', label: 'Generate' }),
    );
    wrapper.append(line);
    return wrapper;
  },
};

export const States: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '22px' });

    wrapper.append(caption('idle / loading / disabled / magnetic'));
    const line = row();
    line.append(
      create({ ...base, variant: 'secondary', label: 'Idle' }),
      create({ ...base, variant: 'secondary', loading: true, label: 'Loading' }),
      create({ ...base, variant: 'secondary', disabled: true, label: 'Disabled' }),
      create({ ...base, variant: 'secondary', magnetic: true, label: 'Magnetic' }),
    );
    wrapper.append(line);

    wrapper.append(caption('loading and disabled stay visually distinct'));
    const line2 = row();
    line2.append(
      create({ ...base, variant: 'primary', loading: true, label: 'Busy primary' }),
      create({ ...base, variant: 'primary', disabled: true, label: 'Disabled primary' }),
    );
    wrapper.append(line2);

    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('12px');
      for (const variant of ['primary', 'secondary', 'ghost'] as const) {
        line.append(create({ ...base, variant, label: `${variant} themed` }));
      }
      return line;
    }),
};
