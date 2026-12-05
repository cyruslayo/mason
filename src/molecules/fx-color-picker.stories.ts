import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3y';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface ColorPickerArgs {
  value: string;
  mode: 'solid' | 'gradient';
  alpha: boolean;
  format: 'hex' | 'rgb' | 'hsl';
  disabled: boolean;
}

const create = (args: ColorPickerArgs): HTMLElement => {
  const node = document.createElement('fx-color-picker');
  node.setAttribute('value', args.value);
  node.setAttribute('mode', args.mode);
  node.setAttribute('format', args.format);
  setFlag(node, 'alpha', args.alpha);
  setFlag(node, 'disabled', args.disabled);
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.maxWidth = '320px';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  output.style.wordBreak = 'break-all';

  node.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string; hex: string }>).detail;
    output.textContent = `fx-change: { value: "${detail.value}", hex: "${detail.hex}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Color Picker',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const node = create(args);
    wrapper.append(
      node,
      log(node),
      caption('drag the SV canvas · hue + alpha bars · presets · text input · copy'),
    );
    return wrapper;
  },
  argTypes: {
    value: { control: 'text' },
    mode: { control: 'inline-radio' },
    alpha: { control: 'boolean' },
    format: { control: 'inline-radio' },
    disabled: { control: 'boolean' },
  },
  args: {
    value: '#6366f1',
    mode: 'solid',
    alpha: true,
    format: 'hex',
    disabled: false,
  },
} satisfies Meta<ColorPickerArgs>;

export default meta;
type Story = StoryObj<ColorPickerArgs>;

export const Default: Story = {};

export const RgbReadout: Story = {
  args: { format: 'rgb', value: '#10b981' },
};

export const HslReadout: Story = {
  args: { format: 'hsl', value: '#ec4899' },
};

export const NoAlpha: Story = {
  args: { alpha: false, value: '#f59e0b' },
};

export const Gradient: Story = {
  args: {
    mode: 'gradient',
    value: 'linear-gradient(135deg, #6366f1, #06b6d4)',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({ value: '#8b5cf6', mode: 'solid', alpha: true, format: 'hex', disabled: false }),
    ),
};
