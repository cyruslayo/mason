import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3x';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface AvatarGroupArgs {
  max: number;
  size: 'xs' | 'sm' | 'md' | 'lg';
  interactive: boolean;
  count: number;
}

const NAMES = [
  'Mara Vance',
  'Theo Ito',
  'Priya Raman',
  'Dahlia Okoro',
  'Kenji Sato',
  'Lena Alvarez',
];

const buildItems = (count: number, names: readonly string[] = NAMES): Array<{ name: string }> =>
  Array.from({ length: count }, (_, index) => ({ name: names[index % names.length] }));

const create = (args: AvatarGroupArgs, items?: Array<{ name: string }>): HTMLElement => {
  const node = document.createElement('fx-avatar-group');
  node.setAttribute('max', String(args.max));
  node.setAttribute('size', args.size);
  if (!args.interactive) node.setAttribute('interactive', 'false');
  node.setAttribute('items', JSON.stringify(items ?? buildItems(args.count)));
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-overflow-click: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  node.addEventListener('fx-overflow-click', (event) => {
    const detail = (event as CustomEvent<{ count: number }>).detail;
    output.textContent = `fx-overflow-click: { count: ${detail.count} }`;
  });
  return output;
};

const base: AvatarGroupArgs = { max: 4, size: 'md', interactive: true, count: 6 };

const meta = {
  title: 'Molecules/Avatar Group',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const node = create(args);
    wrapper.append(node, log(node));
    return wrapper;
  },
  argTypes: {
    max: { control: { type: 'number', min: 1, max: 6 } },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg'] },
    interactive: { control: 'boolean' },
    count: { control: { type: 'number', min: 1, max: 8 } },
  },
  args: base,
} satisfies Meta<AvatarGroupArgs>;

export default meta;
type Story = StoryObj<AvatarGroupArgs>;

export const Default: Story = {};

export const Overflow: Story = {
  args: { max: 3, count: 6 },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const column = document.createElement('div');
    column.style.display = 'flex';
    column.style.flexDirection = 'column';
    column.style.gap = '16px';
    column.style.alignItems = 'flex-start';
    for (const size of ['xs', 'sm', 'md', 'lg'] as const) {
      column.append(create({ ...base, size }));
    }
    wrapper.append(caption('xs · sm · md · lg — kinetic hover fan-out'), column);
    return wrapper;
  },
};

export const Static: Story = {
  args: { interactive: false, max: 4, count: 6 },
};

export const Slotted: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = document.createElement('fx-avatar-group');
    node.setAttribute('max', '3');
    node.setAttribute('size', 'md');
    for (const name of ['Ava Chen', 'Liam Fox', 'Noa Berg', 'Iris Cole', 'Ravi Shah']) {
      const avatar = document.createElement('fx-avatar');
      avatar.setAttribute('name', name);
      node.append(avatar);
    }
    wrapper.append(caption('slotted <fx-avatar> children — capped at max with +N overflow'), node, log(node));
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
      column.style.alignItems = 'flex-start';
      column.append(create({ ...base, max: 3, count: 6 }), create({ ...base, size: 'sm', count: 4 }));
      return column;
    }),
};
