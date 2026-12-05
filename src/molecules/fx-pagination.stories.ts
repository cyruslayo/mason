import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3b';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface PaginationArgs {
  variant: 'dots' | 'numbered';
  total: number;
  page: number;
  siblings: number;
  disabled: boolean;
}

const create = (args: PaginationArgs): HTMLElement => {
  const node = document.createElement('fx-pagination');
  node.setAttribute('variant', args.variant);
  node.setAttribute('total', String(args.total));
  node.setAttribute('page', String(args.page));
  node.setAttribute('siblings', String(args.siblings));
  if (args.disabled) node.setAttribute('disabled', '');
  return node;
};

const log = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ page: number }>).detail;
    output.textContent = `fx-change: { page: ${detail.page} }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Pagination',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('ArrowLeft / ArrowRight / Home / End'), create(args), log(wrapper));
    return wrapper;
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['dots', 'numbered'] },
    total: { control: { type: 'number', min: 1, max: 20 } },
    page: { control: { type: 'number', min: 1, max: 20 } },
    siblings: { control: { type: 'number', min: 0, max: 3 } },
    disabled: { control: 'boolean' },
  },
  args: {
    variant: 'numbered',
    total: 12,
    page: 1,
    siblings: 1,
    disabled: false,
  },
} satisfies Meta<PaginationArgs>;

export default meta;
type Story = StoryObj<PaginationArgs>;

export const Numbered: Story = {};

export const NumberedMidRange: Story = {
  args: { page: 6 },
};

export const Compact: Story = {
  args: { siblings: 0, total: 8 },
};

export const Dots: Story = {
  args: { variant: 'dots', total: 6, page: 1 },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('carousel dots · active pill dash-stretch'), create(args), log(wrapper));
    return wrapper;
  },
};

export const DotsFarJump: Story = {
  args: { variant: 'dots', total: 6, page: 5 },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('click a distant dot to watch the long stretch'), create(args), log(wrapper));
    return wrapper;
  },
};

export const Disabled: Story = {
  args: { disabled: true, page: 4 },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.display = 'flex';
      box.style.flexDirection = 'column';
      box.style.gap = '16px';
      box.append(
        create({ variant: 'dots', total: 5, page: 2, siblings: 1, disabled: false }),
        create({ variant: 'numbered', total: 9, page: 4, siblings: 1, disabled: false }),
      );
      return box;
    }),
};
