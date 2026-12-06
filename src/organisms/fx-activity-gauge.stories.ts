import type { Meta, StoryObj } from '@storybook/html-vite';

import '../../src/organisms/batch-4b';
import '../../src/tokens/tokens.css';
import { caption, row, stage, themeMatrix } from '../../src/atoms/story-utils';

interface GaugeArgs {
  size: number;
  thickness: number;
  centerLabel: string;
  centerValue: string;
  centerSuffix: string;
  showLegend: boolean;
  ringCount: number;
}

const ALL_RINGS = [
  { id: 'score', label: 'Health score', value: 78, max: 100, color: 'var(--fx-accent)' },
  { id: 'usage', label: 'Seat usage', value: 64, max: 100, color: '#34d399' },
  { id: 'budget', label: 'Budget spent', value: 42, max: 100, color: '#f5a623' },
  { id: 'nps', label: 'NPS', value: 52, max: 100, color: '#a78bfa' },
];

const create = (args: GaugeArgs): HTMLElement => {
  const gauge = document.createElement('fx-activity-gauge');
  gauge.setAttribute('rings', JSON.stringify(ALL_RINGS.slice(0, Math.max(1, Math.min(4, args.ringCount)))));
  gauge.setAttribute('size', String(args.size));
  gauge.setAttribute('thickness', String(args.thickness));
  if (args.centerLabel) gauge.setAttribute('center-label', args.centerLabel);
  if (args.centerValue) gauge.setAttribute('center-value', args.centerValue);
  if (args.centerSuffix) gauge.setAttribute('center-suffix', args.centerSuffix);
  if (!args.showLegend) gauge.setAttribute('show-legend', 'false');
  return gauge;
};

const base: GaugeArgs = {
  size: 180,
  thickness: 10,
  centerLabel: 'Health score',
  centerValue: '78',
  centerSuffix: '/ 100',
  showLegend: true,
  ringCount: 4,
};

const meta = {
  title: 'Organisms/Activity Gauge',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.maxWidth = '520px';
    wrapper.append(
      caption('hover a ring or legend row — center number-flow tracks that ring'),
      create(args),
    );
    return wrapper;
  },
  argTypes: {
    size: { control: { type: 'range', min: 120, max: 260, step: 10 } },
    thickness: { control: { type: 'range', min: 6, max: 20, step: 1 } },
    centerLabel: { control: 'text' },
    centerValue: { control: 'text' },
    centerSuffix: { control: 'text' },
    showLegend: { control: 'boolean' },
    ringCount: { control: { type: 'range', min: 1, max: 4, step: 1 } },
  },
  args: base,
} satisfies Meta<GaugeArgs>;

export default meta;
type Story = StoryObj<GaugeArgs>;

export const Default: Story = {};

export const SingleRing: Story = {
  args: { ringCount: 1 },
};

export const TwoRings: Story = {
  args: { ringCount: 2 },
};

export const NoLegend: Story = {
  args: { showLegend: false },
};

export const Large: Story = {
  args: { size: 240, thickness: 14 },
};

export const LiveUpdate: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.maxWidth = '520px';

    const gauge = document.createElement('fx-activity-gauge');
    gauge.setAttribute('rings', JSON.stringify(ALL_RINGS));
    gauge.setAttribute('center-label', 'Health score');
    gauge.setAttribute('center-value', '78');
    gauge.setAttribute('center-suffix', '/ 100');

    const labels = ['Healthy', 'Steady', 'At risk'];
    let tick = 0;

    const timer = window.setInterval(() => {
      tick += 1;
      const rings = ALL_RINGS.map((ring, i) => ({
        ...ring,
        value: Math.max(12, Math.min(98, ring.value + Math.round(Math.sin((tick + i) / 2) * 6))),
      }));
      gauge.setAttribute('rings', JSON.stringify(rings));
    }, 1800);

    const controls = row('8px');
    const stop = document.createElement('fx-button');
    stop.setAttribute('variant', 'secondary');
    stop.setAttribute('size', 'sm');
    stop.textContent = 'Stop stream';
    stop.addEventListener('click', () => window.clearInterval(timer));

    controls.append(stop);
    const note = caption(labels.join(' · '));
    wrapper.append(caption('rings re-sweep every 1.8s'), gauge, controls, note);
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
      column.append(create({ ...base, size: 160 }));
      return column;
    }),
};
