import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5b';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface PricingArgs {
  eyebrow: string;
  title: string;
  description: string;
  billing: 'monthly' | 'annual';
  showToggle: boolean;
  annualBadge: string;
  currency: string;
}

const TIERS = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'For solo builders shipping their first idea.',
    monthlyPrice: 0,
    annualPrice: 0,
    ctaLabel: 'Start free',
    features: [
      '1 project',
      'Community support',
      { text: 'Custom domains', included: false },
      { text: 'SSO', included: false },
    ],
  },
  {
    id: 'team',
    name: 'Team',
    description: 'For growing teams that need to move together.',
    monthlyPrice: 24,
    annualPrice: 19,
    badge: 'Most popular',
    highlighted: true,
    ctaLabel: 'Start free trial',
    features: [
      'Unlimited projects',
      'Priority support',
      'Custom domains',
      'Audit logs',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For orgs with advanced security and scale needs.',
    monthlyPrice: null,
    annualPrice: null,
    customPriceLabel: 'Custom',
    ctaLabel: 'Contact sales',
    features: [
      'Everything in Team',
      'SSO / SAML',
      'Dedicated success manager',
      '99.99% uptime SLA',
    ],
  },
];

const create = (args: PricingArgs): HTMLElement => {
  const el = document.createElement('fx-pricing-table');
  el.setAttribute('eyebrow', args.eyebrow);
  el.setAttribute('title', args.title);
  el.setAttribute('description', args.description);
  el.setAttribute('billing', args.billing);
  el.setAttribute('currency', args.currency);
  el.setAttribute('annual-badge', args.annualBadge);
  if (!args.showToggle) el.setAttribute('show-toggle', 'false');
  el.setAttribute('tiers', JSON.stringify(TIERS));
  el.style.width = '100%';
  return el;
};

const log = (host: EventTarget): HTMLElement => {
  const output = caption('billing: — · select: —');
  host.addEventListener('fx-billing-change', (event) => {
    const { billing } = (event as CustomEvent<{ billing: string }>).detail;
    output.dataset.billing = billing;
    output.textContent = `billing: ${billing} · select: ${output.dataset.select ?? '—'}`;
  });
  host.addEventListener('fx-select-tier', (event) => {
    const { id, billing } = (event as CustomEvent<{ id: string; billing: string }>).detail;
    output.dataset.select = `${id} (${billing})`;
    output.textContent = `billing: ${output.dataset.billing ?? 'monthly'} · select: ${id} (${billing})`;
  });
  return output;
};

const meta = {
  title: 'Sections/Pricing Table',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = '1080px';
    const table = create(args);
    wrapper.append(table, log(table));
    return wrapper;
  },
  argTypes: {
    eyebrow: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    billing: { control: 'inline-radio', options: ['monthly', 'annual'] },
    showToggle: { control: 'boolean' },
    annualBadge: { control: 'text' },
    currency: { control: 'text' },
  },
  args: {
    eyebrow: 'Pricing',
    title: 'Simple, transparent pricing',
    description: 'Start free, upgrade when your team grows. Every plan includes the full editor.',
    billing: 'monthly',
    showToggle: true,
    annualBadge: 'Save 20%',
    currency: '$',
  },
} satisfies Meta<PricingArgs>;

export default meta;
type Story = StoryObj<PricingArgs>;

export const Monthly: Story = {};

export const Annual: Story = {
  args: { billing: 'annual' },
};

export const NoToggle: Story = {
  args: { showToggle: false },
};

export const Euro: Story = {
  args: { currency: '€', billing: 'annual' },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '100%';
      box.append(create({ ...args, billing: 'annual' }));
      return box;
    }),
};
