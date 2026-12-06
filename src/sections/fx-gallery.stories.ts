import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5c';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

type Layout = 'masonry' | 'polaroid' | 'carousel';

interface GalleryArgs {
  layout: Layout;
  columns: '2' | '3' | '4';
  lightbox: boolean;
}

const svgPlate = (
  from: string,
  to: string,
  label: string,
  width: number,
  height: number,
): string => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs>` +
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
    `</linearGradient>` +
    `<radialGradient id="r" cx="0.3" cy="0.2" r="0.85">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0.3"/>` +
    `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<rect width="${width}" height="${height}" fill="url(#g)"/>` +
    `<rect width="${width}" height="${height}" fill="url(#r)"/>` +
    `<g fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2">` +
    `<circle cx="${width * 0.72}" cy="${height * 0.28}" r="${height * 0.16}"/>` +
    `<circle cx="${width * 0.72}" cy="${height * 0.28}" r="${height * 0.27}"/>` +
    `<path d="M${width * 0.06} ${height * 0.86} L${width * 0.36} ${height * 0.48} ` +
    `L${width * 0.6} ${height * 0.74} L${width * 0.92} ${height * 0.34}"/>` +
    `</g>` +
    `<text x="${width * 0.05}" y="${height - 24}" font-family="ui-monospace, monospace" ` +
    `font-size="${Math.max(16, width * 0.028)}" fill="#ffffff" fill-opacity="0.85" ` +
    `letter-spacing="3">${label}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const items = [
  {
    id: 'g-1',
    src: svgPlate('#5e6ad2', '#101425', 'LATITUDE 01', 900, 1200),
    alt: 'Indigo gradient with concentric rings',
    caption: 'Long exposure over the north ridge',
    tag: 'Landscape',
    aspect: 'portrait' as const,
  },
  {
    id: 'g-2',
    src: svgPlate('#2d6a4f', '#0a1a13', 'OPTICS 02', 1200, 900),
    alt: 'Green gradient with a rising trace',
    caption: 'Optical bench, second pass',
    tag: 'Studio',
    aspect: 'landscape' as const,
  },
  {
    id: 'g-3',
    src: svgPlate('#8a5a2b', '#1b120a', 'GRAIN 03', 1000, 1000),
    alt: 'Amber gradient with concentric rings',
    caption: 'Grain study on warm stock',
    tag: 'Process',
    aspect: 'square' as const,
  },
  {
    id: 'g-4',
    src: svgPlate('#7a3b8f', '#150a1b', 'SIGNAL 04', 900, 1200),
    alt: 'Violet gradient with a rising trace',
    caption: 'Signal lost, then recovered',
    tag: 'Night',
    aspect: 'portrait' as const,
  },
  {
    id: 'g-5',
    src: svgPlate('#b2455a', '#1d0b10', 'CONTRAST 05', 1200, 900),
    alt: 'Crimson gradient with concentric rings',
    caption: 'Contrast test at f/1.4',
    tag: 'Light',
    aspect: 'landscape' as const,
  },
  {
    id: 'g-6',
    src: svgPlate('#2f6f83', '#091a20', 'LATITUDE 06', 1000, 1000),
    alt: 'Teal gradient with a rising trace',
    caption: 'Latitude lines over still water',
    tag: 'Travel',
    aspect: 'square' as const,
  },
  {
    id: 'g-7',
    src: svgPlate('#6b6f3a', '#16180c', 'ARCHIVE 07', 900, 1200),
    alt: 'Olive gradient with concentric rings',
    caption: 'Archive plate, restored',
    tag: 'Archive',
    aspect: 'portrait' as const,
  },
  {
    id: 'g-8',
    src: svgPlate('#4956b8', '#0c1026', 'PROCESS 08', 1200, 900),
    alt: 'Blue gradient with a rising trace',
    caption: 'The process is the picture',
    tag: 'Studio',
    aspect: 'landscape' as const,
  },
];

const create = (args: GalleryArgs): HTMLElement => {
  const gallery = document.createElement('fx-gallery');
  gallery.setAttribute('items', JSON.stringify(items));
  gallery.setAttribute('layout', args.layout);
  gallery.setAttribute('columns', args.columns);
  gallery.setAttribute('lightbox', String(args.lightbox));
  gallery.style.width = '100%';
  return gallery;
};

const eventLog = (host: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'last event: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-select', (event) => {
    const detail = (event as CustomEvent<{ index: number }>).detail;
    output.textContent = `fx-select: { index: ${detail.index} }`;
  });
  host.addEventListener('fx-lightbox-change', (event) => {
    const detail = (event as CustomEvent<{ open: boolean; index: number }>).detail;
    output.textContent = `fx-lightbox-change: { open: ${detail.open}, index: ${detail.index} }`;
  });
  return output;
};

const base: GalleryArgs = { layout: 'masonry', columns: '3', lightbox: true };

const meta = {
  title: 'Sections/Gallery',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '1040px';
    const gallery = create(args);
    wrapper.append(
      caption('click any plate for the keyboard lightbox · ← / → navigate · Esc closes'),
      gallery,
      eventLog(gallery),
    );
    return wrapper;
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['masonry', 'polaroid', 'carousel'] },
    columns: { control: 'inline-radio', options: ['2', '3', '4'] },
    lightbox: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<GalleryArgs>;

export default meta;
type Story = StoryObj<GalleryArgs>;

export const Masonry: Story = {};

export const Polaroid: Story = {
  args: { layout: 'polaroid', columns: '3' },
};

export const Carousel: Story = {
  args: { layout: 'carousel' },
};

export const NoLightbox: Story = {
  args: { lightbox: false },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '14px';
      column.style.width = '100%';
      column.append(create({ ...base, layout: 'polaroid', columns: '2' }));
      return column;
    }),
};
