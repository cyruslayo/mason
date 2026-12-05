import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-kbd';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Size = 'sm' | 'md';

interface KbdArgs {
  content: string;
  size: Size;
  pressed: boolean;
}

const create = (args: KbdArgs): HTMLElement => {
  const node = document.createElement('fx-kbd');
  node.setAttribute('size', args.size);
  setFlag(node, 'pressed', args.pressed);
  node.textContent = args.content;
  return node;
};

const meta = {
  title: 'Atoms/Kbd',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(caption(`size ${args.size}${args.pressed ? ' · pressed: 1px depression, ledge flattened' : ''}`));
    return wrapper;
  },
  argTypes: {
    content: { control: 'text' },
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md'] },
    pressed: { control: 'boolean' },
  },
  args: {
    content: 'K',
    size: 'md',
    pressed: false,
  },
} satisfies Meta<KbdArgs>;

export default meta;
type Story = StoryObj<KbdArgs>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('sm · 20px · md · 24px'));
    const line = row('12px');
    for (const size of ['sm', 'md'] as const) {
      for (const content of ['Esc', '⌘', 'K', 'Shift']) {
        line.append(create({ content, size, pressed: false }));
      }
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Pressed: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('resting vs pressed — the bottom ledge collapses by 2px'));
    const line = row('12px');
    line.append(
      create({ content: 'Enter', size: 'md', pressed: false }),
      create({ content: 'Enter', size: 'md', pressed: true }),
      create({ content: 'Space', size: 'md', pressed: false }),
      create({ content: 'Space', size: 'md', pressed: true }),
    );
    wrapper.append(line);
    return wrapper;
  },
};

export const Shortcuts: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });

    const rows: ReadonlyArray<readonly string[]> = [
      ['⌘', 'K'],
      ['⌘', 'Shift', 'P'],
      ['Ctrl', 'C'],
      ['Esc'],
    ];

    for (const combo of rows) {
      const line = row('6px');
      combo.forEach((content, index) => {
        const key = create({ content, size: 'md', pressed: false });
        line.append(key);
        if (index < combo.length - 1) {
          const plus = document.createElement('span');
          plus.textContent = '+';
          plus.style.color = 'var(--fx-ink-muted)';
          plus.style.fontSize = '0.75rem';
          plus.style.fontFamily = 'var(--fx-font-mono)';
          line.append(plus);
        }
      });
      wrapper.append(line);
    }

    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('8px');
      for (const content of ['⌘', 'K', 'Enter', 'Esc']) {
        line.append(create({ content, size: 'md', pressed: false }));
      }
      return line;
    }),
};
