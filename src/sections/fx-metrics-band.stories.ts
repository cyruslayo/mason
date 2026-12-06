import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5b';
import '../tokens/tokens.css';
import { stage, themeMatrix } from '../atoms/story-utils';

interface MetricsArgs {
  eyebrow: string;
  title: string;
  variant: 'band' | 'cards' | 'divided';
}

const ITEMS = [
  { label: 'Deploys per week', value: 1284, suffix: '', delta: '+12.4%', detail: 'Across all environments' },
  { label: 'Median latency', value: 42, suffix: 'ms', decimals: 0, delta: '-8.1%', detail: 'p50 edge response' },
  { label: 'Uptime', value: 99.98, suffix: '%', decimals: 2, detail: 'Trailing 90 days' },
  { label: 'Teams onboarded', value: 3200, prefix: '', delta: '+240', detail: 'This quarter' },
];

const create = (args: MetricsArgs): HTMLElement => {
  const el = document.createElement('fx-metrics-band');
  el.setAttribute('eyebrow', args.eyebrow);
  el.setAttribute('title', args.title);
  el.setAttribute('variant', args.variant);
  el.setAttribute('items', JSON.stringify(ITEMS));
  el.style.width = '100%';
  return el;
};

const meta = {
  title: 'Sections/Metrics Band',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = '1080px';
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    eyebrow: { control: 'text' },
    title: { control: 'text' },
    variant: { control: 'inline-radio', options: ['band', 'cards', 'divided'] },
  },
  args: {
    eyebrow: 'By the numbers',
    title: 'Momentum you can measure',
    variant: 'divided',
  },
} satisfies Meta<MetricsArgs>;

export default meta;
type Story = StoryObj<MetricsArgs>;

export const Divided: Story = {};

export const Band: Story = {
  args: { variant: 'band' },
};

export const Cards: Story = {
  args: { variant: 'cards' },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '100%';
      box.append(create({ ...args, variant: 'cards' }));
      return box;
    }),
};
