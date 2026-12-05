import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2c';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from './story-utils';

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type Shape = 'circle' | 'squircle';

interface AvatarArgs {
  src: string;
  alt: string;
  name: string;
  size: Size;
  shape: Shape;
  withStatus: boolean;
}

const create = (args: AvatarArgs): HTMLElement => {
  const node = document.createElement('fx-avatar');
  if (args.src) node.setAttribute('src', args.src);
  if (args.alt) node.setAttribute('alt', args.alt);
  if (args.name) node.setAttribute('name', args.name);
  node.setAttribute('size', args.size);
  node.setAttribute('shape', args.shape);

  if (args.withStatus) {
    const dot = document.createElement('span');
    dot.setAttribute('slot', 'status');
    dot.style.width = '30%';
    dot.style.height = '30%';
    dot.style.minWidth = '8px';
    dot.style.minHeight = '8px';
    dot.style.borderRadius = '999px';
    dot.style.background = 'var(--fx-success, #30a46c)';
    dot.style.boxShadow = '0 0 0 2px var(--fx-surface)';
    node.append(dot);
  }
  return node;
};

const meta = {
  title: 'Atoms/Avatar',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ gap: '16px' });
    wrapper.append(create(args), caption(`${args.name || 'no name'} · ${args.size} · ${args.shape}`));
    return wrapper;
  },
  argTypes: {
    src: { control: 'text' },
    alt: { control: 'text' },
    name: { control: 'text' },
    size: { control: { type: 'inline-radio' }, options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    shape: { control: { type: 'inline-radio' }, options: ['circle', 'squircle'] },
    withStatus: { control: 'boolean' },
  },
  args: {
    src: '',
    alt: '',
    name: 'Ada Lovelace',
    size: 'lg',
    shape: 'circle',
    withStatus: true,
  },
} satisfies Meta<AvatarArgs>;

export default meta;
type Story = StoryObj<AvatarArgs>;

export const Default: Story = {};

export const Initials: Story = {
  render: () => {
    const wrapper = stage({ gap: '18px' });
    const line = row('14px');
    for (const name of ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Linus', '']) {
      line.append(create({ src: '', alt: '', name, size: 'lg', shape: 'circle', withStatus: false }));
    }
    wrapper.append(line, caption('initials fallback · deterministic per-name tint'));
    return wrapper;
  },
};

export const InvalidSrc: Story = {
  render: () => {
    const wrapper = stage({ gap: '16px' });
    wrapper.append(
      create({ src: 'https://invalid.example/missing.png', alt: 'Ada Lovelace', name: 'Ada Lovelace', size: 'lg', shape: 'circle', withStatus: false }),
      caption('image fails to load → falls back to initials'),
    );
    return wrapper;
  },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ gap: '18px' });
    const line = row('14px');
    for (const size of ['xs', 'sm', 'md', 'lg', 'xl'] as const) {
      line.append(create({ src: '', alt: '', name: 'Ada Lovelace', size, shape: 'circle', withStatus: false }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Shapes: Story = {
  render: () => {
    const wrapper = stage({ gap: '18px' });
    const line = row('16px');
    line.append(
      create({ src: '', alt: '', name: 'Ada Lovelace', size: 'xl', shape: 'circle', withStatus: false }),
      create({ src: '', alt: '', name: 'Ada Lovelace', size: 'xl', shape: 'squircle', withStatus: false }),
    );
    wrapper.append(line, caption('circle vs squircle'));
    return wrapper;
  },
};

export const WithStatusSlot: Story = {
  render: () => {
    const wrapper = stage({ gap: '18px' });
    const line = row('18px');
    line.append(
      create({ src: '', alt: '', name: 'Ada Lovelace', size: 'lg', shape: 'circle', withStatus: true }),
      create({ src: '', alt: '', name: 'Grace Hopper', size: 'xl', shape: 'squircle', withStatus: true }),
    );
    wrapper.append(line, caption('slotted status indicator (no cross-batch dependency)'));
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('14px');
      line.append(
        create({ src: '', alt: '', name: 'Ada Lovelace', size: 'lg', shape: 'circle', withStatus: true }),
        create({ src: '', alt: '', name: 'Grace Hopper', size: 'lg', shape: 'squircle', withStatus: false }),
      );
      return line;
    }),
};
