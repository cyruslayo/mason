import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2c';
import '../tokens/tokens.css';
import { row, stage, themeMatrix } from './story-utils';

type Variant = 'text' | 'rect' | 'circle';

interface SkeletonArgs {
  variant: Variant;
  width: string;
  height: string;
  lines: number;
  animated: boolean;
}

const create = (args: SkeletonArgs): HTMLElement => {
  const node = document.createElement('fx-skeleton');
  node.setAttribute('variant', args.variant);
  if (args.width) node.setAttribute('width', args.width);
  if (args.height) node.setAttribute('height', args.height);
  node.setAttribute('lines', String(args.lines));
  node.toggleAttribute('animated', args.animated);
  if (args.variant !== 'circle') node.style.width = args.width || '100%';
  return node;
};

const meta = {
  title: 'Atoms/Skeleton',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '420px';
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    variant: { control: { type: 'inline-radio' }, options: ['text', 'rect', 'circle'] },
    width: { control: 'text' },
    height: { control: 'text' },
    lines: { control: { type: 'number', min: 1, max: 6 } },
    animated: { control: 'boolean' },
  },
  args: {
    variant: 'text',
    width: '',
    height: '',
    lines: 3,
    animated: true,
  },
} satisfies Meta<SkeletonArgs>;

export default meta;
type Story = StoryObj<SkeletonArgs>;

export const Default: Story = {};

export const Paragraph: Story = {
  args: { variant: 'text', lines: 4 },
};

export const Rectangle: Story = {
  args: { variant: 'rect', width: '100%', height: '120px' },
};

export const Circle: Story = {
  args: { variant: 'circle', width: '56px', height: '56px' },
};

export const Static: Story = {
  args: { animated: false, lines: 3 },
};

export const Card: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = '360px';

    const head = row('12px');
    head.append(
      create({ variant: 'circle', width: '44px', height: '44px', lines: 1, animated: true }),
    );
    const textCol = document.createElement('div');
    textCol.style.display = 'flex';
    textCol.style.flexDirection = 'column';
    textCol.style.gap = '8px';
    textCol.style.flex = '1';
    textCol.append(create({ variant: 'text', width: '40%', height: '0.85em', lines: 1, animated: true }));
    textCol.append(create({ variant: 'text', width: '25%', height: '0.7em', lines: 1, animated: true }));
    head.append(textCol);

    wrapper.append(head, create({ variant: 'text', width: '', height: '', lines: 3, animated: true }));
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const col = document.createElement('div');
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.gap = '12px';
      col.style.width = '260px';
      col.append(
        create({ variant: 'circle', width: '44px', height: '44px', lines: 1, animated: true }),
        create({ variant: 'text', width: '100%', height: '', lines: 3, animated: true }),
        create({ variant: 'rect', width: '100%', height: '80px', lines: 1, animated: true }),
      );
      return col;
    }),
};
