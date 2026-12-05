import type { Meta, StoryObj } from '@storybook/html-vite';

import '../../src/organisms/batch-4b';
import '../../src/tokens/tokens.css';
import { caption, stage, themeMatrix } from '../../src/atoms/story-utils';

interface BentoArgs {
  columns: '1' | '2' | '3' | '4';
  gap: string;
  spotlight: boolean;
}

const tile = (
  options: {
    col?: '1' | '2' | '3';
    row?: '1' | '2';
    eyebrow?: string;
    title?: string;
    description?: string;
    interactive?: boolean;
    body?: string;
  } = {},
): HTMLElement => {
  const node = document.createElement('fx-bento-tile');
  if (options.col) node.setAttribute('col-span', options.col);
  if (options.row) node.setAttribute('row-span', options.row);
  if (options.eyebrow) node.setAttribute('eyebrow', options.eyebrow);
  if (options.title) node.setAttribute('title', options.title);
  if (options.description) node.setAttribute('description', options.description);
  if (options.interactive) node.setAttribute('interactive', '');

  const body = document.createElement('p');
  body.style.margin = '0';
  body.style.fontSize = '0.8125rem';
  body.style.lineHeight = '1.55';
  body.style.color = 'var(--fx-ink-muted)';
  body.textContent = options.body ?? 'Composable dashboard tile with a shared cursor-proximity spotlight.';
  node.append(body);
  return node;
};

const create = (args: BentoArgs): HTMLElement => {
  const grid = document.createElement('fx-bento-grid');
  grid.setAttribute('columns', args.columns);
  grid.setAttribute('gap', args.gap);
  if (!args.spotlight) grid.setAttribute('spotlight', 'false');

  grid.append(
    tile({
      col: '2',
      eyebrow: 'Overview',
      title: 'Monthly recurring revenue',
      description: 'Net revenue across all active subscriptions.',
      interactive: true,
      body: '$128,400 · +12.4% MoM',
    }),
    tile({ eyebrow: 'Active users', title: '8,420', interactive: true }),
    tile({ eyebrow: 'Deploys', title: '42 this week', interactive: true }),
    tile({
      col: '2',
      row: '1',
      eyebrow: 'Pipeline',
      title: 'Qualified opportunities',
      description: 'Weighted pipeline for the current quarter.',
      interactive: true,
    }),
  );

  grid.style.width = '100%';
  return grid;
};

const base: BentoArgs = { columns: '3', gap: '16px', spotlight: true };

const meta = {
  title: 'Organisms/Bento Grid',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '960px';
    wrapper.append(
      caption('move the pointer — neighbouring tiles share one hairline spotlight'),
      create(args),
    );
    return wrapper;
  },
  argTypes: {
    columns: { control: 'inline-radio', options: ['1', '2', '3', '4'] },
    gap: { control: 'text' },
    spotlight: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<BentoArgs>;

export default meta;
type Story = StoryObj<BentoArgs>;

export const Default: Story = {};

export const TwoColumns: Story = {
  args: { columns: '2' },
};

export const NoSpotlight: Story = {
  args: { spotlight: false },
};

export const WithMedia: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '960px';
    const grid = create(base);

    const mediaTile = document.createElement('fx-bento-tile');
    mediaTile.setAttribute('col-span', '2');
    mediaTile.setAttribute('eyebrow', 'Featured');
    mediaTile.setAttribute('title', 'Shipping a design system');
    mediaTile.setAttribute('interactive', '');

    const media = document.createElement('div');
    media.slot = 'media';
    media.style.height = '140px';
    media.style.background = 'linear-gradient(135deg, var(--fx-accent), var(--fx-surface-hover))';
    mediaTile.append(media);

    const body = document.createElement('p');
    body.style.margin = '0';
    body.style.fontSize = '0.8125rem';
    body.style.color = 'var(--fx-ink-muted)';
    body.textContent = 'Media slot renders edge to edge above the meta block.';
    mediaTile.append(body);

    grid.prepend(mediaTile);
    wrapper.append(caption('slot="media" hero tile'), grid);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.width = '100%';
      column.append(create({ ...base, columns: '2' }));
      return column;
    }),
};
