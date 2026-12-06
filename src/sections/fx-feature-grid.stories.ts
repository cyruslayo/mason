import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5b';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface FeatureArgs {
  eyebrow: string;
  title: string;
  description: string;
  columns: '2' | '3' | '4';
  variant: 'cards' | 'minimal' | 'bordered';
}

const ITEMS = [
  {
    icon: 'terminal',
    title: 'Instant deploys',
    description: 'Push to your branch and watch a preview spin up in seconds.',
    badge: 'New',
    href: '#deploys',
  },
  {
    icon: 'lucide:activity',
    title: 'Live telemetry',
    description: 'Trace every request with sub-second, tabular-accurate metrics.',
    href: '#telemetry',
  },
  {
    icon: 'lucide:shield',
    title: 'SOC 2 ready',
    description: 'Audit logs, SSO, and fine-grained roles ship out of the box.',
    badge: 'Secure',
    href: '#security',
  },
  {
    icon: 'sparkles',
    title: 'AI reviews',
    description: 'Summarise threads and flag risky diffs before they merge.',
  },
  {
    icon: 'users',
    title: 'Shared workspaces',
    description: 'Unlimited teammates with granular, per-project permissions.',
  },
  {
    icon: 'command',
    title: 'Command palette',
    description: 'Every action one keystroke away, ⌘K from anywhere.',
  },
];

const create = (args: FeatureArgs): HTMLElement => {
  const el = document.createElement('fx-feature-grid');
  el.setAttribute('eyebrow', args.eyebrow);
  el.setAttribute('title', args.title);
  el.setAttribute('description', args.description);
  el.setAttribute('columns', args.columns);
  el.setAttribute('variant', args.variant);
  el.setAttribute('items', JSON.stringify(ITEMS));
  el.style.width = '100%';
  return el;
};

const log = (host: EventTarget): HTMLElement => {
  const output = caption('fx-feature-click: —');
  host.addEventListener('fx-feature-click', (event) => {
    const detail = (event as CustomEvent<{ title: string }>).detail;
    output.textContent = `fx-feature-click: ${detail.title}`;
  });
  return output;
};

const meta = {
  title: 'Sections/Feature Grid',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = '1100px';
    const grid = create(args);
    wrapper.append(grid, log(grid));
    return wrapper;
  },
  argTypes: {
    eyebrow: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    columns: { control: 'inline-radio', options: ['2', '3', '4'] },
    variant: { control: 'inline-radio', options: ['cards', 'minimal', 'bordered'] },
  },
  args: {
    eyebrow: 'Platform',
    title: 'Everything you need to ship faster',
    description: 'A complete toolkit for modern product teams — no wiring required.',
    columns: '3',
    variant: 'cards',
  },
} satisfies Meta<FeatureArgs>;

export default meta;
type Story = StoryObj<FeatureArgs>;

export const Cards: Story = {};

export const Minimal: Story = {
  args: { variant: 'minimal' },
};

export const Bordered: Story = {
  args: { variant: 'bordered', columns: '2' },
};

export const FourColumns: Story = {
  args: { columns: '4' },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '100%';
      box.append(create({ ...args, columns: '2' }));
      return box;
    }),
};
