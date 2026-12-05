import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3a';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface RatingArgs {
  value: number;
  max: number;
  size: 'sm' | 'md' | 'lg';
  readonly: boolean;
  disabled: boolean;
  label: string;
}

const create = (args: RatingArgs): HTMLElement => {
  const node = document.createElement('fx-rating');
  node.setAttribute('value', String(args.value));
  node.setAttribute('max', String(args.max));
  node.setAttribute('size', args.size);
  node.setAttribute('label', args.label);
  setFlag(node, 'readonly', args.readonly);
  setFlag(node, 'disabled', args.disabled);
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  node.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: number }>).detail;
    output.textContent = `fx-change: { value: ${detail.value} }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Rating',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const node = create(args);
    wrapper.append(
      node,
      log(node),
      caption('click a star · arrow keys / home / end navigate the radiogroup'),
    );
    return wrapper;
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 10, step: 1 } },
    max: { control: { type: 'number', min: 1, max: 10, step: 1 } },
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    value: 3,
    max: 5,
    size: 'md',
    readonly: false,
    disabled: false,
    label: 'Rating',
  },
} satisfies Meta<RatingArgs>;

export default meta;
type Story = StoryObj<RatingArgs>;

export const Default: Story = {};

export const Empty: Story = {
  args: { value: 0 },
};

export const Full: Story = {
  args: { value: 5 },
};

export const Readonly: Story = {
  args: { readonly: true, value: 4 },
};

export const Disabled: Story = {
  args: { disabled: true, value: 2 },
};

export const TenStars: Story = {
  args: { max: 10, value: 7, label: 'Rating out of ten' },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('sm · md · lg'));

    const items = row('24px');
    for (const size of ['sm', 'md', 'lg'] as const) {
      items.append(
        create({
          value: 3,
          max: 5,
          size,
          readonly: false,
          disabled: false,
          label: `Rating ${size}`,
        }),
      );
    }
    wrapper.append(items as unknown as HTMLElement);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        value: 4,
        max: 5,
        size: 'md',
        readonly: false,
        disabled: false,
        label: 'Rating',
      }),
    ),
};
