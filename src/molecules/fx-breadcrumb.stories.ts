import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3b';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface BreadcrumbArgs {
  separator: 'chevron' | 'slash';
  maxItems: number;
}

const ITEMS = [
  { label: 'Workspace', href: '#workspace' },
  { label: 'Projects', href: '#projects' },
  { label: 'Mason', href: '#mason' },
  { label: 'Molecules', href: '#molecules' },
  { label: 'Navigation', href: '#navigation' },
  { label: 'Breadcrumb' },
];

const create = (args: BreadcrumbArgs, items = ITEMS): HTMLElement => {
  const node = document.createElement('fx-breadcrumb');
  node.setAttribute('items', JSON.stringify(items));
  node.setAttribute('separator', args.separator);
  if (args.maxItems > 0) node.setAttribute('max-items', String(args.maxItems));
  return node;
};

const log = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-navigate: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-navigate', (event) => {
    const detail = (event as CustomEvent<{ label: string; href?: string }>).detail;
    output.textContent = `fx-navigate: { label: "${detail.label}", href: "${detail.href ?? ''}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Breadcrumb',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(create(args), log(wrapper));
    return wrapper;
  },
  argTypes: {
    separator: { control: 'inline-radio', options: ['chevron', 'slash'] },
    maxItems: { control: { type: 'number', min: 0, max: 6 } },
  },
  args: {
    separator: 'chevron',
    maxItems: 0,
  },
} satisfies Meta<BreadcrumbArgs>;

export default meta;
type Story = StoryObj<BreadcrumbArgs>;

export const Chevron: Story = {};

export const Slash: Story = {
  args: { separator: 'slash' },
};

export const Collapsed: Story = {
  args: { maxItems: 3 },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('max-items="3" · click the ellipsis to expand inline'), create(args), log(wrapper));
    return wrapper;
  },
};

export const ShortTrail: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(
      create(
        { separator: 'chevron', maxItems: 0 },
        [
          { label: 'Home', href: '#home' },
          { label: 'Settings', href: '#settings' },
          { label: 'Billing' },
        ],
      ),
      log(wrapper),
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.append(create({ separator: 'chevron', maxItems: 4 }));
      return box;
    }),
};
