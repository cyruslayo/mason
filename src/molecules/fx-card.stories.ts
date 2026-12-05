import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3c';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

type Elevation = '0' | '1' | '2';
type Padding = 'none' | 'sm' | 'md' | 'lg';

interface CardArgs {
  elevation: Elevation;
  interactive: boolean;
  padding: Padding;
  media: boolean;
  header: boolean;
  footer: boolean;
}

const MEDIA_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#5e6ad2"/><stop offset="1" stop-color="#121316"/>' +
    '</linearGradient></defs><rect width="800" height="450" fill="url(#g)"/></svg>',
)}`;

const badge = (text: string): HTMLElement => {
  const node = document.createElement('fx-badge');
  node.setAttribute('variant', 'accent');
  node.setAttribute('size', 'sm');
  node.textContent = text;
  return node;
};

const button = (label: string): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', 'secondary');
  node.setAttribute('size', 'sm');
  node.textContent = label;
  return node;
};

const create = (args: CardArgs): HTMLElement => {
  const card = document.createElement('fx-card');
  card.setAttribute('elevation', args.elevation);
  card.setAttribute('padding', args.padding);
  setFlag(card, 'interactive', args.interactive);

  if (args.media) {
    const image = document.createElement('fx-image');
    image.setAttribute('src', MEDIA_SRC);
    image.setAttribute('alt', 'Abstract gradient artwork');
    image.setAttribute('aspect', '16 / 9');
    image.slot = 'media';
    card.append(image);
  }

  if (args.header) {
    const header = document.createElement('div');
    header.slot = 'header';
    header.style.display = 'flex';
    header.style.alignItems = 'center';
    header.style.justifyContent = 'space-between';
    header.style.gap = '10px';

    const title = document.createElement('strong');
    title.style.fontSize = '0.9375rem';
    title.style.letterSpacing = 'var(--fx-tracking-tight)';
    title.textContent = 'Shipping faster with atoms';

    header.append(title, badge('Engineering'));
    card.append(header);
  }

  const body = document.createElement('p');
  body.style.margin = '0';
  body.style.fontSize = '0.875rem';
  body.style.lineHeight = '1.6';
  body.style.color = 'var(--fx-ink-muted)';
  body.textContent =
    'A composable container for blog cards, feature tiles and dashboard panels. Media runs edge to edge; header and footer sit on their own lines.';
  card.append(body);

  if (args.footer) {
    const footer = document.createElement('div');
    footer.slot = 'footer';
    footer.style.display = 'flex';
    footer.style.alignItems = 'center';
    footer.style.justifyContent = 'space-between';
    footer.style.gap = '10px';

    const meta = document.createElement('span');
    meta.style.fontSize = '0.75rem';
    meta.style.color = 'var(--fx-ink-muted)';
    meta.textContent = '6 min read';

    footer.append(meta, button('Read article'));
    card.append(footer);
  }

  card.style.width = '100%';
  card.style.maxWidth = '340px';
  return card;
};

const base: CardArgs = {
  elevation: '1',
  interactive: false,
  padding: 'md',
  media: false,
  header: true,
  footer: true,
};

const meta = {
  title: 'Molecules/Card',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(create(args), caption('media + header + body + footer slots'));
    return wrapper;
  },
  argTypes: {
    elevation: { control: 'inline-radio', options: ['0', '1', '2'] },
    interactive: { control: 'boolean' },
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
    media: { control: 'boolean' },
    header: { control: 'boolean' },
    footer: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<CardArgs>;

export default meta;
type Story = StoryObj<CardArgs>;

export const Default: Story = {};

export const Interactive: Story = {
  args: { interactive: true, elevation: '1' },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(
      caption('hover: −2px spring lift + pointer-tracked top hairline sheen'),
      create({ ...args, media: true }),
    );
    return wrapper;
  },
};

export const Article: Story = {
  args: { media: true, header: true, footer: true },
};

export const Elevations: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const line = row('16px');
    for (const elevation of ['0', '1', '2'] as const) {
      line.append(create({ ...base, elevation, header: true, footer: false }));
    }
    wrapper.append(caption('elevation 0 · 1 · 2'), line);
    return wrapper;
  },
};

export const Padding: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const line = row('16px');
    for (const padding of ['sm', 'md', 'lg'] as const) {
      line.append(create({ ...base, padding, media: false, header: false, footer: false }));
    }
    wrapper.append(caption('padding sm · md · lg'), line);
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
      column.style.width = '100%';

      column.append(
        create({ ...base, media: true, footer: true }),
        create({ ...base, media: false, header: true, footer: false, interactive: true }),
      );
      return column;
    }),
};
