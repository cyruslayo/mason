import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2d';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

const SAMPLE_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#5e6ad2"/><stop offset="1" stop-color="#ff5a36"/>' +
    '</linearGradient></defs>' +
    '<rect width="800" height="450" fill="url(#g)"/>' +
    '<circle cx="640" cy="120" r="88" fill="rgba(255,255,255,0.22)"/>' +
    '<text x="56" y="372" fill="white" font-family="Inter,system-ui,sans-serif" font-size="58" font-weight="600">Precision</text>' +
    '</svg>',
)}`;

interface ImageArgs {
  src: string;
  alt: string;
  aspect: string;
  fit: 'cover' | 'contain';
  radius: 'none' | 'sm' | 'md' | 'lg';
  lazy: boolean;
  width: number;
}

const create = (args: ImageArgs): HTMLElement => {
  const node = document.createElement('fx-image');
  node.setAttribute('src', args.src);
  node.setAttribute('alt', args.alt);
  node.setAttribute('aspect', args.aspect);
  node.setAttribute('fit', args.fit);
  node.setAttribute('radius', args.radius);
  node.setAttribute('lazy', args.lazy ? 'true' : 'false');
  node.style.width = `${args.width}px`;
  return node;
};

const meta = {
  title: 'Atoms/Image',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.append(create(args));
    wrapper.append(caption('CLS-safe aspect lock · shimmer while loading · 1.02 → 1.0 fade-in'));
    return wrapper;
  },
  argTypes: {
    src: { control: 'text' },
    alt: { control: 'text' },
    aspect: { control: { type: 'select' }, options: ['16/9', '4/3', '1/1', '3/2'] },
    fit: { control: { type: 'select' }, options: ['cover', 'contain'] },
    radius: { control: { type: 'select' }, options: ['none', 'sm', 'md', 'lg'] },
    lazy: { control: 'boolean' },
    width: { control: { type: 'range', min: 200, max: 640, step: 20 } },
  },
  args: {
    src: SAMPLE_IMAGE,
    alt: 'Gradient hero artwork',
    aspect: '16/9',
    fit: 'cover',
    radius: 'md',
    lazy: true,
    width: 420,
  },
} satisfies Meta<ImageArgs>;

export default meta;
type Story = StoryObj<ImageArgs>;

export const Default: Story = {};

export const Contain: Story = {
  args: { fit: 'contain', aspect: '4/3' },
};

export const SquareRounded: Story = {
  args: { aspect: '1/1', radius: 'lg', width: 320 },
};

export const SharpCorners: Story = {
  args: { radius: 'none', aspect: '3/2' },
};

export const BrokenSource: Story = {
  name: 'Fallback (broken src)',
  args: { src: '/missing-image.png', alt: 'Missing artwork' },
};

export const EmptySource: Story = {
  name: 'Fallback (no src)',
  args: { src: '', alt: '' },
};

export const LightDark: Story = {
  name: 'Light / Dark',
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(
      themeMatrix(() =>
        create({
          src: SAMPLE_IMAGE,
          alt: 'Gradient hero artwork',
          aspect: '16/9',
          fit: 'cover',
          radius: 'md',
          lazy: true,
          width: 300,
        }),
      ),
    );
    return wrapper;
  },
};
