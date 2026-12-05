import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3c';
import type { FxMediaPill } from './batch-3c';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface MediaArgs {
  title: string;
  artist: string;
  playing: boolean;
  duration: number;
  currentTime: number;
  expandable: boolean;
}

const create = (args: MediaArgs): FxMediaPill => {
  const node = document.createElement('fx-media-pill') as FxMediaPill;
  node.setAttribute('title', args.title);
  node.setAttribute('artist', args.artist);
  node.setAttribute('duration', String(args.duration));
  node.setAttribute('current-time', String(args.currentTime));
  setFlag(node, 'playing', args.playing);
  if (!args.expandable) node.setAttribute('expandable', 'false');
  return node;
};

const control = (label: string, onClick: () => void): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', 'secondary');
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'events: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  for (const name of ['fx-play', 'fx-pause', 'fx-seek']) {
    node.addEventListener(name, (event) => {
      const detail = (event as CustomEvent<{ time: number }>).detail;
      output.textContent = `${name}: { time: ${detail.time} }`;
    });
  }

  return output;
};

const base: MediaArgs = {
  title: 'Ambient Systems',
  artist: 'Mason · voiceover',
  playing: false,
  duration: 180,
  currentTime: 72,
  expandable: true,
};

const meta = {
  title: 'Molecules/Media Pill',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const node = create(args);
    wrapper.append(node, log(node));
    return wrapper;
  },
  argTypes: {
    title: { control: 'text' },
    artist: { control: 'text' },
    playing: { control: 'boolean' },
    duration: { control: { type: 'number' } },
    currentTime: { control: { type: 'number' } },
    expandable: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<MediaArgs>;

export default meta;
type Story = StoryObj<MediaArgs>;

export const Default: Story = {};

export const Playing: Story = {
  args: { playing: true },
};

export const Expanded: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = create({ ...base, currentTime: 72 });
    wrapper.append(caption('compact ↔ expanded morph · scrubber + tabular readout'), node, log(node));
    requestAnimationFrame(() => node.expand());
    return wrapper;
  },
};

export const NotExpandable: Story = {
  args: { expandable: false },
};

export const Interactive: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = create(base);

    const controls = row('8px');
    controls.append(
      control('Play / Pause', () => {
        if (node.hasAttribute('playing')) node.removeAttribute('playing');
        else node.setAttribute('playing', '');
      }),
      control('Expand', () => node.expand()),
      control('Collapse', () => node.collapse()),
      control('Seek 01:00', () => node.setAttribute('current-time', '60')),
    );

    wrapper.append(
      caption('click the pill control or use the buttons · playback is simulated without src'),
      node,
      controls,
      log(node),
    );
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
      column.style.width = '320px';

      const paused = create(base);
      const playing = create({ ...base, playing: true, title: 'Now playing' });
      column.append(paused, playing);
      return column;
    }),
};
