import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2c';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from './story-utils';

interface MeterArgs {
  value: number;
  min: number;
  max: number;
  segments: number;
  low: number;
  high: number;
  label: string;
}

const create = (args: MeterArgs): HTMLElement => {
  const node = document.createElement('fx-meter');
  node.setAttribute('value', String(args.value));
  node.setAttribute('min', String(args.min));
  node.setAttribute('max', String(args.max));
  node.setAttribute('segments', String(args.segments));
  node.setAttribute('low', String(args.low));
  node.setAttribute('high', String(args.high));
  if (args.label) node.setAttribute('label', args.label);
  return node;
};

const meta = {
  title: 'Atoms/Meter',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '420px';
    wrapper.append(create(args), caption(`value ${args.value} · ${args.segments} segments`));
    return wrapper;
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    segments: { control: { type: 'range', min: 1, max: 10, step: 1 } },
    low: { control: { type: 'range', min: 0, max: 0.5, step: 0.01 } },
    high: { control: { type: 'range', min: 0.5, max: 1, step: 0.01 } },
    label: { control: 'text' },
  },
  args: {
    value: 62,
    min: 0,
    max: 100,
    segments: 4,
    low: 0.33,
    high: 0.66,
    label: 'Password strength',
  },
} satisfies Meta<MeterArgs>;

export default meta;
type Story = StoryObj<MeterArgs>;

export const Default: Story = {};

export const Thresholds: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = '420px';
    for (const [value, label] of [
      [15, 'Too short'],
      [50, 'Getting there'],
      [88, 'Strong'],
    ] as const) {
      wrapper.append(create({ value, min: 0, max: 100, segments: 4, low: 0.33, high: 0.66, label }));
    }
    return wrapper;
  },
};

export const SegmentCounts: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '420px';
    for (const segments of [3, 5, 8]) {
      wrapper.append(create({ value: 60, min: 0, max: 100, segments, low: 0.33, high: 0.66, label: `${segments} segments` }));
    }
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const col = document.createElement('div');
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.gap = '14px';
      col.style.width = '100%';
      col.append(
        create({ value: 20, min: 0, max: 100, segments: 4, low: 0.33, high: 0.66, label: 'low' }),
        create({ value: 80, min: 0, max: 100, segments: 4, low: 0.33, high: 0.66, label: 'high' }),
      );
      return col;
    }),
};
