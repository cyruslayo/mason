import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-icon';
import { ICON_NAMES } from './fx-icon';
import '../icons/brands';
import '../tokens/tokens.css';
import { CORE_ICON_CATEGORIES } from '../icons/core';
import { BRAND_ICON_NAMES } from '../icons/brands';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface IconArgs {
  name: string;
  size: IconSize;
  spin: boolean;
  label: string;
  library: string;
  strokeWidth: string;
}

const create = (args: IconArgs): HTMLElement => {
  const node = document.createElement('fx-icon');
  if (args.name) node.setAttribute('name', args.name);
  node.setAttribute('size', args.size);
  setFlag(node, 'spin', args.spin);
  if (args.label) node.setAttribute('label', args.label);
  if (args.library) node.setAttribute('library', args.library);
  if (args.strokeWidth) node.setAttribute('stroke-width', args.strokeWidth);
  return node;
};

const meta = {
  title: 'Atoms/Icon',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(
      caption(
        `size ${args.size} · ${args.library || 'default'} library · ${
          args.strokeWidth || '1.5'
        }px stroke · ${args.label ? 'labelled (role=img)' : 'decorative (aria-hidden)'}`,
      ),
    );
    return wrapper;
  },
  argTypes: {
    name: {
      control: { type: 'select' },
      options: [...ICON_NAMES, ...BRAND_ICON_NAMES.map((n) => `brand:${n}`)],
    },
    size: {
      control: { type: 'inline-radio' },
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    spin: { control: 'boolean' },
    label: { control: 'text' },
    library: {
      control: { type: 'inline-radio' },
      options: ['default', 'brand'],
    },
    strokeWidth: { control: 'text' },
  },
  args: {
    name: 'sparkles',
    size: 'md',
    spin: false,
    label: '',
    library: '',
    strokeWidth: '',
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
        line.append(create({ name, size, spin: false, label: '', library: '', strokeWidth: '' }));
      }
      wrapper.append(line);
    }

    return wrapper;
  },
};

export const Registry: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('built-in core registry · 1.5px stroke · grouped by category'));

    for (const [category, names] of Object.entries(CORE_ICON_CATEGORIES)) {
      wrapper.append(caption(category));
      const line = row('22px');
      for (const name of names) {
        const cell = document.createElement('div');
        cell.style.display = 'flex';
        cell.style.flexDirection = 'column';
        cell.style.alignItems = 'center';
        cell.style.gap = '8px';
        cell.append(create({ name, size: 'lg', spin: false, label: '', library: '', strokeWidth: '' }));
        const text = caption(name);
        text.style.textTransform = 'none';
        text.style.letterSpacing = '0';
        text.style.maxWidth = '68px';
        text.style.textAlign = 'center';
        cell.append(text);
        line.append(cell);
      }
      wrapper.append(line);
    }

    return wrapper;
  },
};

export const StrokeWidth: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('stroke-width retunes --fx-icon-stroke on the host'));

    for (const width of ['1', '1.5', '2', '2.5']) {
      const line = row();
      const tag = caption(`${width}px`);
      tag.style.minWidth = '48px';
      line.append(tag);
      for (const name of ['home', 'search', 'calendar', 'settings', 'user']) {
        line.append(create({ name, size: 'xl', spin: false, label: '', library: '', strokeWidth: width }));
      }
      wrapper.append(line);
    }

    return wrapper;
  },
};

export const BrandMarks: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('brand library · prefix syntax `brand:*` and `library="brand"`'));

    const prefixed = row('24px');
    for (const name of BRAND_ICON_NAMES) {
      const cell = document.createElement('div');
      cell.style.display = 'flex';
      cell.style.flexDirection = 'column';
      cell.style.alignItems = 'center';
      cell.style.gap = '8px';
      cell.append(create({ name: `brand:${name}`, size: 'xl', spin: false, label: '', library: '', strokeWidth: '' }));
      const text = caption(name);
      text.style.textTransform = 'none';
      text.style.letterSpacing = '0';
      cell.append(text);
      prefixed.append(cell);
    }
    wrapper.append(prefixed);

    wrapper.append(caption('explicit library attribute'));
    const attributed = row('24px');
    attributed.append(
      create({ name: 'github', size: 'xl', spin: false, label: 'GitHub', library: 'brand', strokeWidth: '' }),
      create({ name: 'google', size: 'xl', spin: false, label: 'Google', library: 'brand', strokeWidth: '' }),
    );
    wrapper.append(attributed);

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
        line.append(create({ name, size: 'lg', spin: false, label: '', library: '', strokeWidth: '' }));
      }
      return line;
    }),
};
