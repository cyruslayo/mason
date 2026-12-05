import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3y';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface RadioCardGroupArgs {
  label: string;
  value: string;
  columns: '1' | '2' | '3';
  disabled: boolean;
}

interface CardSpec {
  value: string;
  title: string;
  description: string;
  price?: string;
  badge?: string;
  icon?: string;
  disabled?: boolean;
}

const PLANS: CardSpec[] = [
  {
    value: 'starter',
    title: 'Starter',
    description: 'For side projects and prototypes.',
    price: '$0',
    icon: 'sparkles',
  },
  {
    value: 'growth',
    title: 'Growth',
    description: 'For teams shipping to production.',
    price: '$49',
    badge: 'Popular',
    icon: 'star',
  },
  {
    value: 'scale',
    title: 'Scale',
    description: 'SLA, SSO, and dedicated support.',
    price: '$199',
    icon: 'users',
  },
];

const TIERS: CardSpec[] = [
  { value: 'monthly', title: 'Monthly', description: 'Cancel anytime.', price: '$29/mo' },
  { value: 'annual', title: 'Annual', description: 'Two months free.', price: '$290/yr', badge: 'Save 17%' },
];

const createCard = (spec: CardSpec): HTMLElement => {
  const card = document.createElement('fx-radio-card');
  card.setAttribute('value', spec.value);
  card.setAttribute('title', spec.title);
  card.setAttribute('description', spec.description);
  if (spec.price) card.setAttribute('price', spec.price);
  if (spec.badge) card.setAttribute('badge', spec.badge);
  if (spec.icon) card.setAttribute('icon', spec.icon);
  setFlag(card, 'disabled', Boolean(spec.disabled));
  return card;
};

const create = (args: RadioCardGroupArgs, specs: CardSpec[] = PLANS): HTMLElement => {
  const group = document.createElement('fx-radio-card-group');
  group.setAttribute('name', 'plan');
  group.setAttribute('label', args.label);
  group.setAttribute('value', args.value);
  group.setAttribute('columns', args.columns);
  setFlag(group, 'disabled', args.disabled);
  group.style.maxWidth = args.columns === '1' ? '420px' : '720px';
  for (const spec of specs) group.append(createCard(spec));
  return group;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  node.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    output.textContent = `fx-change: { value: "${detail.value}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Radio Card Group',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const node = create(args);
    wrapper.append(
      node,
      log(node),
      caption('arrow keys move + select · one roving tab stop · accent border + dot pop'),
    );
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    columns: { control: 'inline-radio' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Choose a plan',
    value: 'growth',
    columns: '1',
    disabled: false,
  },
} satisfies Meta<RadioCardGroupArgs>;

export default meta;
type Story = StoryObj<RadioCardGroupArgs>;

export const Default: Story = {};

export const TwoColumns: Story = {
  args: { columns: '2', label: 'Billing interval' },
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const node = create(args, TIERS);
    wrapper.append(node, log(node), caption('two columns · arrow keys cross the grid'));
    return wrapper;
  },
};

export const ThreeColumns: Story = {
  args: { columns: '3', label: 'Choose a plan' },
};

export const Unselected: Story = {
  args: { value: '' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({ label: 'Choose a plan', value: 'growth', columns: '1', disabled: false }),
    ),
};
