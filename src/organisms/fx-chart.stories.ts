import type { Meta, StoryObj } from '@storybook/html-vite';

import '../../src/organisms/batch-4b';
import '../../src/tokens/tokens.css';
import { caption, row, stage, themeMatrix } from '../../src/atoms/story-utils';

type ChartType = 'line' | 'area' | 'bar' | 'donut';

interface ChartArgs {
  type: ChartType;
  title: string;
  height: number;
  showGrid: boolean;
  showLegend: boolean;
  valuePrefix: string;
  valueSuffix: string;
  interactive: boolean;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const seriesFor = (): unknown[] => [
  {
    name: 'Revenue',
    data: MONTHS.map((label, i) => ({ label, value: 42 + Math.round(Math.sin(i / 2) * 18 + i * 3) })),
  },
  {
    name: 'Expenses',
    data: MONTHS.map((label, i) => ({ label, value: 30 + Math.round(Math.cos(i / 2) * 10 + i * 1.4) })),
  },
];

const donutSeries = (): unknown[] => [
  {
    name: 'Traffic',
    data: [
      { label: 'Organic', value: 4820 },
      { label: 'Direct', value: 3120 },
      { label: 'Referral', value: 1980 },
      { label: 'Social', value: 1240 },
      { label: 'Email', value: 880 },
    ],
  },
];

const create = (args: ChartArgs): HTMLElement => {
  const chart = document.createElement('fx-chart');
  chart.setAttribute('type', args.type);
  chart.setAttribute('title', args.title);
  chart.setAttribute('series', JSON.stringify(args.type === 'donut' ? donutSeries() : seriesFor()));
  chart.setAttribute('height', String(args.height));
  if (!args.showGrid) chart.setAttribute('show-grid', 'false');
  if (!args.showLegend) chart.setAttribute('show-legend', 'false');
  if (args.valuePrefix) chart.setAttribute('value-prefix', args.valuePrefix);
  if (args.valueSuffix) chart.setAttribute('value-suffix', args.valueSuffix);
  if (!args.interactive) chart.setAttribute('interactive', 'false');
  chart.style.width = '100%';
  chart.style.maxWidth = '640px';
  return chart;
};

const base: ChartArgs = {
  type: 'area',
  title: 'Monthly revenue',
  height: 240,
  showGrid: true,
  showLegend: true,
  valuePrefix: '$',
  valueSuffix: 'k',
  interactive: true,
};

const meta = {
  title: 'Organisms/Chart',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.maxWidth = '720px';
    const chart = create(args);
    const output = caption('pointer scrub · arrow keys · click to select');

    const events = document.createElement('pre');
    events.style.margin = '0';
    events.style.fontSize = '0.6875rem';
    events.style.fontFamily = 'var(--fx-font-mono)';
    events.style.color = 'var(--fx-ink-muted)';
    events.textContent = '—';

    chart.addEventListener('fx-hover', (event) => {
      events.textContent = `fx-hover ${JSON.stringify((event as CustomEvent).detail)}`;
    });
    chart.addEventListener('fx-select', (event) => {
      events.textContent = `fx-select ${JSON.stringify((event as CustomEvent).detail)}`;
    });

    wrapper.append(chart, output, events);
    return wrapper;
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['line', 'area', 'bar', 'donut'] },
    title: { control: 'text' },
    height: { control: { type: 'range', min: 180, max: 360, step: 20 } },
    showGrid: { control: 'boolean' },
    showLegend: { control: 'boolean' },
    valuePrefix: { control: 'text' },
    valueSuffix: { control: 'text' },
    interactive: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<ChartArgs>;

export default meta;
type Story = StoryObj<ChartArgs>;

export const Area: Story = {};

export const Line: Story = {
  args: { type: 'line', title: 'Engagement', valuePrefix: '', valueSuffix: '' },
};

export const Bar: Story = {
  args: { type: 'bar', title: 'Active users', valuePrefix: '', valueSuffix: '' },
};

export const Donut: Story = {
  args: { type: 'donut', title: 'Traffic sources', valuePrefix: '', valueSuffix: '' },
};

export const NoGrid: Story = {
  args: { showGrid: false, showLegend: false },
};

export const LiveUpdate: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.maxWidth = '720px';

    const chart = create({ ...base, title: 'Live revenue feed' });
    let tick = 0;

    const timer = window.setInterval(() => {
      tick += 1;
      const data = MONTHS.map((label, i) => ({
        label,
        value: 40 + Math.round(Math.sin((i + tick) / 2) * 18 + i * 3),
      }));
      chart.setAttribute('series', JSON.stringify([{ name: 'Revenue', data }]));
    }, 1600);

    wrapper.addEventListener('DOMNodeRemoved', () => window.clearInterval(timer));

    const control = row('8px');
    const pause = document.createElement('fx-button');
    pause.setAttribute('variant', 'secondary');
    pause.setAttribute('size', 'sm');
    pause.textContent = 'Pause / resume';
    let paused = false;
    pause.addEventListener('click', () => {
      paused = !paused;
      if (paused) window.clearInterval(timer);
    });

    control.append(pause);
    wrapper.append(caption('path redraws + number-flow rolls every 1.6s'), chart, control);
    return wrapper;
  },
};

export const Dashboard: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '1000px';
    const grid = row('16px');
    grid.style.alignItems = 'stretch';

    const cards: HTMLElement[] = [
      create({ ...base, type: 'area', title: 'Revenue', height: 200 }),
      create({ ...base, type: 'bar', title: 'Signups', height: 200, valuePrefix: '', valueSuffix: '' }),
    ];
    for (const card of cards) {
      card.style.flex = '1 1 300px';
      card.style.maxWidth = '480px';
      grid.append(card);
    }

    wrapper.append(caption('two chart tiles side by side'), grid);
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
      column.style.width = '100%';
      const chart = create({ ...base, height: 200 });
      chart.style.maxWidth = '100%';
      column.append(chart);
      return column;
    }),
};
