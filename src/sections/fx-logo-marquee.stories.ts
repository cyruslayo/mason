import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5b';
import '../tokens/tokens.css';
import { stage, themeMatrix } from '../atoms/story-utils';

interface MarqueeArgs {
  label: string;
  speed: number;
  direction: 'left' | 'right';
  pauseOnHover: boolean;
  variant: 'marquee' | 'grid';
}

const ITEMS = [
  { name: 'Northwind', icon: 'lucide:wind' },
  { name: 'Loop', icon: 'lucide:infinity' },
  { name: 'Signal', icon: 'lucide:radio' },
  { name: 'Fathom', icon: 'lucide:waves' },
  { name: 'Bloom', icon: 'lucide:flower' },
  { name: 'Kite', icon: 'lucide:feather' },
  { name: 'Atlas', icon: 'lucide:globe' },
  { name: 'Harbor', icon: 'lucide:anchor' },
];

const create = (args: MarqueeArgs): HTMLElement => {
  const el = document.createElement('fx-logo-marquee');
  if (args.label) el.setAttribute('label', args.label);
  el.setAttribute('speed', String(args.speed));
  el.setAttribute('direction', args.direction);
  el.setAttribute('variant', args.variant);
  if (!args.pauseOnHover) el.setAttribute('pause-on-hover', 'false');
  el.setAttribute('items', JSON.stringify(ITEMS));
  el.style.width = '100%';
  return el;
};

const meta = {
  title: 'Sections/Logo Marquee',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = '1000px';
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    speed: { control: { type: 'range', min: 8, max: 60, step: 1 } },
    direction: { control: 'inline-radio', options: ['left', 'right'] },
    pauseOnHover: { control: 'boolean' },
    variant: { control: 'inline-radio', options: ['marquee', 'grid'] },
  },
  args: {
    label: 'Trusted by builders at',
    speed: 28,
    direction: 'left',
    pauseOnHover: true,
    variant: 'marquee',
  },
} satisfies Meta<MarqueeArgs>;

export default meta;
type Story = StoryObj<MarqueeArgs>;

export const Marquee: Story = {};

export const RightToLeft: Story = {
  args: { direction: 'right' },
};

export const StaticGrid: Story = {
  args: { variant: 'grid' },
};

export const Fast: Story = {
  args: { speed: 12 },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '100%';
      box.append(create(args));
      return box;
    }),
};
