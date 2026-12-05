import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-code';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Variant = 'default' | 'accent' | 'subtle';

interface CodeArgs {
  content: string;
  variant: Variant;
  copyable: boolean;
}

const create = (args: CodeArgs): HTMLElement => {
  const node = document.createElement('fx-code');
  node.setAttribute('variant', args.variant);
  setFlag(node, 'copyable', args.copyable);
  node.textContent = args.content;
  return node;
};

const meta = {
  title: 'Atoms/Code',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    const line = row();
    line.append(create(args));
    wrapper.append(line);
    wrapper.append(caption(args.copyable ? 'click or press Enter/Space to copy · emits fx-copy' : `variant: ${args.variant}`));
    return wrapper;
  },
  argTypes: {
    content: { control: 'text' },
    variant: {
      control: { type: 'select' },
      options: ['default', 'accent', 'subtle'],
    },
    copyable: { control: 'boolean' },
  },
  args: {
    content: 'npm install @mason/ui',
    variant: 'default',
    copyable: false,
  },
} satisfies Meta<CodeArgs>;

export default meta;
type Story = StoryObj<CodeArgs>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('default · accent · subtle'));
    const line = row('12px');
    for (const variant of ['default', 'accent', 'subtle'] as const) {
      line.append(create({ content: `${variant}()`, variant, copyable: false }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Copyable: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const log = caption('waiting for fx-copy…');
    const node = create({ content: 'npm run build-storybook', variant: 'accent', copyable: true });

    node.addEventListener('fx-copy', (event) => {
      const detail = (event as CustomEvent<{ value: string; copied: boolean }>).detail;
      log.textContent = detail.copied
        ? `copied “${detail.value}”`
        : `copy blocked for “${detail.value}”`;
    });

    const line = row();
    line.append(node);
    wrapper.append(line, log);
    return wrapper;
  },
};

export const Inline: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const p = document.createElement('p');
    p.style.margin = '0';
    p.style.maxWidth = '560px';
    p.style.fontSize = '0.9375rem';
    p.style.lineHeight = '1.75';
    p.style.color = 'var(--fx-ink)';
    p.append('The token ');
    p.append(create({ content: '--fx-accent', variant: 'subtle', copyable: true }));
    p.append(' carries the single semantic accent; motion reads from ');
    p.append(create({ content: 'SPRINGS.snappy', variant: 'default', copyable: false }));
    p.append(' and ');
    p.append(create({ content: 'playTick()', variant: 'accent', copyable: false }));
    p.append('.');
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
      col.style.alignItems = 'flex-start';
      col.style.gap = '10px';
      for (const variant of ['default', 'accent', 'subtle'] as const) {
        col.append(create({ content: `--fx-${variant}`, variant, copyable: true }));
      }
      return col;
    }),
};
