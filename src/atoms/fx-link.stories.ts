import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-link';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Variant = 'default' | 'muted' | 'accent';
type Underline = 'hover' | 'always' | 'none';

interface LinkArgs {
  text: string;
  href: string;
  external: boolean;
  variant: Variant;
  underline: Underline;
}

const create = (args: LinkArgs): HTMLElement => {
  const node = document.createElement('fx-link');
  node.textContent = args.text;
  node.setAttribute('href', args.href);
  node.setAttribute('variant', args.variant);
  node.setAttribute('underline', args.underline);
  setFlag(node, 'external', args.external);
  return node;
};

const base: LinkArgs = {
  text: 'Read the field notes',
  href: '#notes',
  external: false,
  variant: 'default',
  underline: 'hover',
};

const meta = {
  title: 'Atoms/Link',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(
      caption(
        args.external
          ? 'external → target=_blank · rel=noopener noreferrer · arrow nudges on hover'
          : `underline: ${args.underline}`,
      ),
    );
    return wrapper;
  },
  argTypes: {
    text: { control: 'text' },
    href: { control: 'text' },
    external: { control: 'boolean' },
    variant: {
      control: { type: 'select' },
      options: ['default', 'muted', 'accent'],
    },
    underline: {
      control: { type: 'inline-radio' },
      options: ['hover', 'always', 'none'],
    },
  },
  args: base,
} satisfies Meta<LinkArgs>;

export default meta;
type Story = StoryObj<LinkArgs>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('default · muted · accent'));
    const line = row('24px');
    for (const variant of ['default', 'muted', 'accent'] as const) {
      line.append(create({ ...base, variant, text: `${variant} link` }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Underlines: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    for (const underline of ['hover', 'always', 'none'] as const) {
      wrapper.append(caption(`underline: ${underline}`));
      wrapper.append(create({ ...base, underline, text: `${underline} underline` }));
    }
    return wrapper;
  },
};

export const External: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('external links carry the arrow-up-right glyph'));
    wrapper.append(
      create({
        ...base,
        href: 'https://example.com',
        external: true,
        variant: 'accent',
        text: 'Open the reference',
      }),
    );
    return wrapper;
  },
};

export const InSentence: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const p = document.createElement('p');
    p.style.margin = '0';
    p.style.fontSize = '1rem';
    p.style.lineHeight = '1.6';
    p.style.color = 'var(--fx-ink)';
    p.append('Read ');
    p.append(
      create({ ...base, href: '#handbook', text: 'the handbook', variant: 'accent', external: false, underline: 'hover' }),
    );
    p.append(' and then ');
    p.append(
      create({
        ...base,
        href: 'https://example.com',
        text: 'the upstream notes',
        variant: 'default',
        external: true,
        underline: 'hover',
      }),
    );
    p.append(' for more context.');
    wrapper.append(p);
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
      for (const variant of ['default', 'muted', 'accent'] as const) {
        col.append(create({ ...base, variant, external: true, text: `${variant} external` }));
      }
      return col;
    }),
};
