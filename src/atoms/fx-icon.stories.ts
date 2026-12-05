import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-icon';
import { ICON_NAMES } from './fx-icon';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface IconArgs {
  name: string;
  size: IconSize;
  spin: boolean;
  label: string;
}

const create = (args: IconArgs): HTMLElement => {
  const node = document.createElement('fx-icon');
  if (args.name) node.setAttribute('name', args.name);
  node.setAttribute('size', args.size);
  setFlag(node, 'spin', args.spin);
  if (args.label) node.setAttribute('label', args.label);
  return node;
};

const meta = {
  title: 'Atoms/Icon',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(caption(`size ${args.size} · ${args.label ? 'labelled (role=img)' : 'decorative (aria-hidden)'}`));
    return wrapper;
  },
  argTypes: {
    name: {
      control: { type: 'select' },
      options: ICON_NAMES,
    },
    size: {
      control: { type: 'inline-radio' },
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    spin: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    name: 'sparkles',
    size: 'md',
    spin: false,
    label: '',
  },
} satisfies Meta<IconArgs>;

export default meta;
type Story = StoryObj<IconArgs>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const sizes: IconSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
    const px = { xs: 12, sm: 14, md: 16, lg: 20, xl: 24 };

    for (const size of sizes) {
      wrapper.append(caption(`${size} · ${px[size]}px`));
      const line = row();
      for (const name of ['sparkles', 'search', 'info', 'alert', 'check', 'close']) {
        line.append(create({ name, size, spin: false, label: '' }));
      }
      wrapper.append(line);
    }

    return wrapper;
  },
};

export const Registry: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('all 13 built-in registry glyphs · 1.5px stroke'));
    const line = row('22px');
    for (const name of ICON_NAMES) {
      const cell = document.createElement('div');
      cell.style.display = 'flex';
      cell.style.flexDirection = 'column';
      cell.style.alignItems = 'center';
      cell.style.gap = '8px';
      cell.append(create({ name, size: 'lg', spin: false, label: '' }));
      const text = caption(name);
      text.style.textTransform = 'none';
      text.style.letterSpacing = '0';
      cell.append(text);
      line.append(cell);
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Labelled: Story = {
  args: { name: 'alert', label: 'Warning', size: 'lg' },
};

export const Spinning: Story = {
  args: { name: 'sparkles', size: 'xl', spin: true, label: 'Generating' },
};

export const CustomSlot: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('consumer-supplied <svg> via the default slot'));

    const line = row('20px');

    const custom = document.createElement('fx-icon');
    custom.setAttribute('size', 'xl');
    custom.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 15 9l6.5 3-6.5 3-3 6.5-3-6.5L3 12l6.5-3 3-6.5Z"/></svg>';

    const naive = document.createElement('fx-icon');
    naive.setAttribute('size', 'lg');
    naive.innerHTML =
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

    line.append(custom, naive);
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('16px');
      for (const name of ['sparkles', 'external', 'check', 'alert', 'sparkles']) {
        line.append(create({ name, size: 'lg', spin: false, label: '' }));
      }
      return line;
    }),
};
