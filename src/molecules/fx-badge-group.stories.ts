import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3x';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface BadgeGroupArgs {
  badge: string;
  message: string;
  href: string;
  external: boolean;
  variant: 'accent' | 'neutral' | 'success' | 'warning' | 'danger';
  align: 'leading' | 'trailing';
  dot: boolean;
}

const create = (args: BadgeGroupArgs): HTMLElement => {
  const node = document.createElement('fx-badge-group');
  node.setAttribute('badge', args.badge);
  if (args.message) node.setAttribute('message', args.message);
  if (args.href) node.setAttribute('href', args.href);
  setFlag(node, 'external', args.external);
  node.setAttribute('variant', args.variant);
  node.setAttribute('align', args.align);
  setFlag(node, 'dot', args.dot);
  return node;
};

const base: BadgeGroupArgs = {
  badge: 'New',
  message: 'v0.3 Controls shipped',
  href: '',
  external: false,
  variant: 'accent',
  align: 'leading',
  dot: false,
};

const meta = {
  title: 'Molecules/Badge Group',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    badge: { control: 'text' },
    message: { control: 'text' },
    href: { control: 'text' },
    external: { control: 'boolean' },
    variant: { control: 'inline-radio', options: ['accent', 'neutral', 'success', 'warning', 'danger'] },
    align: { control: 'inline-radio', options: ['leading', 'trailing'] },
    dot: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<BadgeGroupArgs>;

export default meta;
type Story = StoryObj<BadgeGroupArgs>;

export const Default: Story = {};

export const AsLink: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(
      caption('href → renders an <a> with a trailing arrow that nudges +3px on hover'),
      create({ ...base, href: '#changelog' }),
      create({ ...base, badge: 'Docs', message: 'Read the migration guide', href: 'https://example.com', external: true, dot: true }),
    );
    return wrapper;
  },
};

export const Dot: Story = {
  args: { dot: true, badge: 'Live', message: '2,148 people viewing', variant: 'success' },
};

export const Trailing: Story = {
  args: { align: 'trailing', badge: 'Beta', message: 'Try the new editor' },
};

export const SlottedMessage: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = document.createElement('fx-badge-group');
    node.setAttribute('badge', 'New');
    node.setAttribute('href', '#release');
    node.append(document.createTextNode('Default slot message wins when no `message` attribute'));
    wrapper.append(node);
    return wrapper;
  },
};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    for (const variant of ['accent', 'neutral', 'success', 'warning', 'danger'] as const) {
      wrapper.append(create({ ...base, variant, message: `${variant} announcement` }));
    }
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '12px';
      column.style.alignItems = 'flex-start';
      column.append(
        create({ ...base, href: '#a' }),
        create({ ...base, variant: 'success', dot: true, badge: 'Live', href: '#b' }),
        create({ ...base, variant: 'warning', align: 'trailing', badge: 'Beta' }),
      );
      return column;
    }),
};
