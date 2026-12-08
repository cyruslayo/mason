import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from '../atoms/story-utils';

type Trend = 'up' | 'down' | 'neutral';

interface StatArgs {
  label: string;
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
  delta: string;
  trend: Trend;
  sparkline: string;
}

const create = (args: StatArgs): HTMLElement => {
  const node = document.createElement('fx-stat-card');
  node.setAttribute('label', args.label);
  node.setAttribute('value', String(args.value));
  if (args.prefix) node.setAttribute('value-prefix', args.prefix);
  if (args.suffix) node.setAttribute('suffix', args.suffix);
  node.setAttribute('decimals', String(args.decimals));
  if (args.delta) node.setAttribute('delta', args.delta);
  if (args.trend) node.setAttribute('trend', args.trend);
  if (args.sparkline) node.setAttribute('sparkline', args.sparkline);
  node.style.width = '260px';
  return node;
};

const control = (label: string, onClick: () => void): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', 'secondary');
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
};

const base: StatArgs = {
  label: 'Monthly recurring revenue',
  value: 128400,
  prefix: '$',
  suffix: '',
  decimals: 0,
  delta: '+12.4%',
  trend: 'up',
  sparkline: '42,48,46,58,55,68,64,79,86,92,88,104,118,126',
};

const meta = {
  title: 'Molecules/Stat Card',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(create(args), caption('value rolls through fx-number-flow · sparkline draws on mount'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: { type: 'number' } },
    prefix: { control: 'text' },
    suffix: { control: 'text' },
    decimals: { control: { type: 'range', min: 0, max: 3, step: 1 } },
    delta: { control: 'text' },
    trend: { control: 'inline-radio', options: ['up', 'down', 'neutral'] },
    sparkline: { control: 'text' },
  },
  args: base,
} satisfies Meta<StatArgs>;

export default meta;
type Story = StoryObj<StatArgs>;

export const Default: Story = {};

export const TrendDown: Story = {
  args: {
    label: 'Churned accounts',
    value: 42,
    prefix: '',
    suffix: '',
    decimals: 0,
    delta: '-4.8%',
    trend: 'down',
    sparkline: '18,24,22,31,29,38,35,42,40,47,44,52,49,42',
  },
};

export const Percent: Story = {
  args: {
    label: 'Error budget remaining',
    value: 68.4,
    prefix: '',
    suffix: '%',
    decimals: 1,
    delta: '+3.1%',
    trend: 'up',
    sparkline: '54,58,57,63,61,66,64,68,67,70,69,71,68,68',
  },
};

export const NoSparkline: Story = {
  args: { sparkline: '', delta: '', trend: 'neutral' },
};

export const Interactive: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const card = create(base);
    const output = caption('value 128400');

    const set = (next: number): void => {
      card.setAttribute('value', String(next));
      output.textContent = `value ${next}`;
    };

    const controls = row('8px');
    controls.append(
      control('+ 4,200', () => set(Number(card.getAttribute('value')) + 4200)),
      control('+ 12,000', () => set(Number(card.getAttribute('value')) + 12000)),
      control('− 3,500', () => set(Number(card.getAttribute('value')) - 3500)),
      control('Reset', () => set(128400)),
    );

    wrapper.append(
      caption('live value updates roll the number and pulse the hairline border'),
      card,
      controls,
      output,
    );
    return wrapper;
  },
};

export const Dashboard: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    const line = row('14px');
    line.append(
      create(base),
      create({
        label: 'Active users',
        value: 8420,
        prefix: '',
        suffix: '',
        decimals: 0,
        delta: '+6.2%',
        trend: 'up',
        sparkline: '30,34,33,38,36,41,39,44,42,47,45,49,52,54',
      }),
      create({
        label: 'p95 latency',
        value: 182,
        prefix: '',
        suffix: 'ms',
        decimals: 0,
        delta: '-8.7%',
        trend: 'down',
        sparkline: '240,232,238,221,228,214,209,216,201,198,192,188,184,182',
      }),
    );
    wrapper.append(caption('three KPI tiles'), line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '14px';
      column.style.width = '260px';
      column.append(create(base), create({ ...base, trend: 'down', delta: '-2.1%', value: 98400 }));
      return column;
    }),
};
