import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3x';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from '../atoms/story-utils';

interface FeaturedIconArgs {
  name: string;
  size: 'sm' | 'md' | 'lg' | 'xl';
  variant: 'darkroom' | 'outline' | 'glass' | 'modern';
  color: 'accent' | 'neutral' | 'success' | 'warning' | 'danger';
}

const create = (args: FeaturedIconArgs): HTMLElement => {
  const node = document.createElement('fx-featured-icon');
  node.setAttribute('name', args.name);
  node.setAttribute('size', args.size);
  node.setAttribute('variant', args.variant);
  node.setAttribute('color', args.color);
  return node;
};

const base: FeaturedIconArgs = {
  name: 'sparkles',
  size: 'md',
  variant: 'darkroom',
  color: 'accent',
};

const meta = {
  title: 'Molecules/Featured Icon',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage();
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    name: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
    variant: { control: 'inline-radio', options: ['darkroom', 'outline', 'glass', 'modern'] },
    color: { control: 'inline-radio', options: ['accent', 'neutral', 'success', 'warning', 'danger'] },
  },
  args: base,
} satisfies Meta<FeaturedIconArgs>;

export default meta;
type Story = StoryObj<FeaturedIconArgs>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => {
    const wrapper = stage();
    const line = row('20px');
    line.style.justifyContent = 'center';
    for (const variant of ['darkroom', 'outline', 'glass', 'modern'] as const) {
      line.append(create({ ...base, variant, name: 'sparkles' }));
    }
    wrapper.append(caption('darkroom · outline · glass · modern'), line);
    return wrapper;
  },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage();
    const line = row('20px');
    line.style.justifyContent = 'center';
    for (const size of ['sm', 'md', 'lg', 'xl'] as const) {
      line.append(create({ ...base, size }));
    }
    wrapper.append(caption('sm · md · lg · xl'), line);
    return wrapper;
  },
};

export const Colors: Story = {
  render: () => {
    const wrapper = stage();
    const line = row('20px');
    line.style.justifyContent = 'center';
    for (const color of ['accent', 'neutral', 'success', 'warning', 'danger'] as const) {
      line.append(create({ ...base, color, variant: 'darkroom' }));
    }
    wrapper.append(caption('accent · neutral · success · warning · danger'), line);
    return wrapper;
  },
};

export const LucideIcons: Story = {
  render: () => {
    const wrapper = stage();
    const line = row('20px');
    line.style.justifyContent = 'center';
    for (const name of ['lucide:rocket', 'lucide:shield-check', 'lucide:wand-sparkles', 'lucide:cpu']) {
      line.append(create({ ...base, name, variant: 'modern' }));
    }
    wrapper.append(caption('lucide:* resolves through the icon registry'), line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('18px');
      line.style.justifyContent = 'center';
      for (const variant of ['darkroom', 'outline', 'glass', 'modern'] as const) {
        line.append(create({ ...base, variant }));
      }
      return line;
    }),
};
