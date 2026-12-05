import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-2b';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type SwatchSize = 'sm' | 'md' | 'lg';

interface SwatchArgs {
  color: string;
  label: string;
  size: SwatchSize;
  selected: boolean;
  disabled: boolean;
}

const create = (args: SwatchArgs): HTMLElement => {
  const swatch = document.createElement('fx-color-swatch');
  swatch.setAttribute('color', args.color);
  swatch.setAttribute('label', args.label);
  swatch.setAttribute('size', args.size);
  setFlag(swatch, 'selected', args.selected);
  setFlag(swatch, 'disabled', args.disabled);
  return swatch;
};

const PALETTE = [
  ['#5e6ad2', 'Indigo'],
  ['#e5484d', 'Red'],
  ['#30a46c', 'Green'],
  ['#f5a623', 'Amber'],
  ['#0a84ff', 'Blue'],
  ['#8e4ec6', 'Violet'],
] as const;

const meta = {
  title: 'Atoms/Color Swatch',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(caption('click selects · animated outer ring'));
    return wrapper;
  },
  argTypes: {
    color: { control: 'color' },
    label: { control: 'text' },
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
    selected: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    color: '#5e6ad2',
    label: 'Indigo',
    size: 'md',
    selected: false,
    disabled: false,
  },
} satisfies Meta<SwatchArgs>;

export default meta;
type Story = StoryObj<SwatchArgs>;

export const Default: Story = {};

export const Selected: Story = {
  args: { selected: true },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('sm · md · lg'));
    const line = row('14px');
    for (const size of ['sm', 'md', 'lg'] as const) {
      line.append(create({ color: '#5e6ad2', label: size, size, selected: false, disabled: false }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Palette: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('click a swatch to select it'));
    const line = row('12px');
    for (const [color, label] of PALETTE) {
      line.append(create({ color, label, size: 'md', selected: label === 'Indigo', disabled: false }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix((theme) =>
      create({
        color: theme === 'dark' ? '#8e4ec6' : '#5e6ad2',
        label: `${theme} accent`,
        size: 'md',
        selected: true,
        disabled: false,
      }),
    ),
};
