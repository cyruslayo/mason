import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-slider';
import '../tokens/tokens.css';
import { caption, row, stage } from '../atoms/story-utils';

interface SliderArgs {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit: string;
  disabled: boolean;
  heat: boolean;
}

const create = (args: SliderArgs): HTMLElement => {
  const node = document.createElement('fx-slider');
  node.setAttribute('label', args.label);
  node.setAttribute('min', String(args.min));
  node.setAttribute('max', String(args.max));
  node.setAttribute('step', String(args.step));
  node.setAttribute('value', String(args.value));
  if (args.unit) node.setAttribute('unit', args.unit);
  if (args.disabled) node.setAttribute('disabled', '');
  if (args.heat) node.setAttribute('heat', '');
  node.style.maxWidth = '420px';
  return node;
};

const log = (target: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-input: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  target.addEventListener('fx-input', (event) => {
    const detail = (event as CustomEvent<{ value: number }>).detail;
    output.textContent = `fx-input: ${detail.value}`;
  });
  target.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: number }>).detail;
    output.textContent = `fx-change (commit): ${detail.value}`;
  });

  return output;
};

const meta = {
  title: 'Atoms/Slider',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage();
    wrapper.append(create(args), log(wrapper));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    step: { control: { type: 'number' } },
    value: { control: { type: 'number' } },
    unit: { control: 'text' },
    disabled: { control: 'boolean' },
    heat: { control: 'boolean' },
  },
  args: {
    label: 'Opacity',
    min: 0,
    max: 100,
    step: 1,
    value: 62,
    unit: '%',
    disabled: false,
    heat: false,
  },
} satisfies Meta<SliderArgs>;

export default meta;
type Story = StoryObj<SliderArgs>;

export const Default: Story = {};

export const HeatShiftFill: Story = {
  args: { label: 'Temperature', value: 74, unit: '°C', max: 240, heat: true },
};

export const Stepped: Story = {
  args: { label: 'Spacing', min: 0, max: 24, step: 4, value: 12, unit: 'px' },
};

export const Fractional: Story = {
  args: { label: 'Scale', min: 0, max: 2, step: 0.05, value: 1.15, unit: '×' },
};

export const Disabled: Story = {
  args: { disabled: true, value: 30 },
};

export const AllStates: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });

    const section = (title: string, node: HTMLElement): void => {
      wrapper.append(caption(title), node);
    };

    section(
      'default · 0–100',
      create({ label: 'Opacity', min: 0, max: 100, step: 1, value: 62, unit: '%', disabled: false, heat: false }),
    );
    section(
      'heat · accent warms along the track',
      create({ label: 'Temperature', min: 0, max: 240, step: 1, value: 186, unit: '°C', disabled: false, heat: true }),
    );
    section(
      'stepped · 0–24 by 4',
      create({ label: 'Spacing', min: 0, max: 24, step: 4, value: 12, unit: 'px', disabled: false, heat: false }),
    );
    section(
      'fractional · 0–2 by 0.05',
      create({ label: 'Scale', min: 0, max: 2, step: 0.05, value: 1.15, unit: '×', disabled: false, heat: false }),
    );
    section(
      'disabled',
      create({ label: 'Locked', min: 0, max: 100, step: 1, value: 30, unit: '', disabled: true, heat: false }),
    );

    const line = row();
    line.append(log(wrapper));
    wrapper.append(line);

    return wrapper;
  },
};
