import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-2b';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
type BadgeSize = 'sm' | 'md';

interface BadgeArgs {
  content: string;
  variant: BadgeVariant;
  size: BadgeSize;
  pill: boolean;
  dot: boolean;
}

const VARIANT_LABELS: ReadonlyArray<readonly [BadgeVariant, string]> = [
  ['neutral', 'Neutral'],
  ['accent', 'Accent'],
  ['success', 'Success'],
  ['warning', 'Warning'],
  ['danger', 'Danger'],
];

const create = (args: BadgeArgs): HTMLElement => {
  const badge = document.createElement('fx-badge');
  badge.setAttribute('variant', args.variant);
  badge.setAttribute('size', args.size);
  if (!args.pill) badge.setAttribute('pill', 'false');
  setFlag(badge, 'dot', args.dot);
  badge.textContent = args.content;
  return badge;
};

const meta = {
  title: 'Atoms/Badge',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(caption('tinted translucent fills · tabular numerals'));
    return wrapper;
  },
  argTypes: {
    content: { control: 'text' },
    variant: { control: { type: 'inline-radio' }, options: ['neutral', 'accent', 'success', 'warning', 'danger'] },
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md'] },
    pill: { control: 'boolean' },
    dot: { control: 'boolean' },
  },
  args: {
    content: 'Beta',
    variant: 'neutral',
    size: 'md',
    pill: true,
    dot: false,
  },
} satisfies Meta<BadgeArgs>;

export default meta;
type Story = StoryObj<BadgeArgs>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('neutral · accent · success · warning · danger'));
    const line = row('10px');
    for (const [variant, label] of VARIANT_LABELS) {
      line.append(create({ content: label, variant, size: 'md', pill: true, dot: false }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('sm · md'));
    const line = row('10px');
    line.append(
      create({ content: 'Small', variant: 'accent', size: 'sm', pill: true, dot: false }),
      create({ content: 'Medium', variant: 'accent', size: 'md', pill: true, dot: false }),
    );
    wrapper.append(line);
    return wrapper;
  },
};

export const Counts: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('counts stay aligned with tabular numerals'));
    const line = row('10px');
    line.append(
      create({ content: '3', variant: 'accent', size: 'sm', pill: true, dot: false }),
      create({ content: '12', variant: 'success', size: 'md', pill: true, dot: false }),
      create({ content: '99+', variant: 'danger', size: 'md', pill: true, dot: false }),
      create({ content: 'New', variant: 'accent', size: 'md', pill: true, dot: true }),
    );
    wrapper.append(line);
    return wrapper;
  },
};

export const PillFalse: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('pill="false" · square corners'));
    const line = row('10px');
    line.append(
      create({ content: 'v2.4', variant: 'neutral', size: 'md', pill: false, dot: false }),
      create({ content: 'Stable', variant: 'success', size: 'md', pill: false, dot: true }),
    );
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({ content: 'Accent', variant: 'accent', size: 'md', pill: true, dot: true }),
    ),
};
