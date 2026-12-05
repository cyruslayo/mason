import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2c';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from './story-utils';

type Format = 'relative' | 'short' | 'full';

interface TimeArgs {
  datetime: string;
  format: Format;
  live: boolean;
}

const hoursAgo = (hours: number): string => new Date(Date.now() - hours * 3600_000).toISOString();

const create = (args: TimeArgs): HTMLElement => {
  const node = document.createElement('fx-time');
  node.setAttribute('datetime', args.datetime);
  node.setAttribute('format', args.format);
  node.toggleAttribute('live', args.live);
  node.style.fontSize = '1.25rem';
  return node;
};

const meta = {
  title: 'Atoms/Time',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ gap: '16px' });
    wrapper.append(create(args), caption(`format ${args.format}${args.live ? ' · live' : ''} — hover for full timestamp`));
    return wrapper;
  },
  argTypes: {
    datetime: { control: 'text' },
    format: { control: { type: 'inline-radio' }, options: ['relative', 'short', 'full'] },
    live: { control: 'boolean' },
  },
  args: {
    datetime: hoursAgo(3),
    format: 'relative',
    live: true,
  },
} satisfies Meta<TimeArgs>;

export default meta;
type Story = StoryObj<TimeArgs>;

export const Default: Story = {};

export const Relative: Story = {
  render: () => {
    const wrapper = stage({ gap: '14px' });
    const offsets: ReadonlyArray<readonly [number, string]> = [
      [0, 'just now'],
      [2, '2 hours ago'],
      [26, 'yesterday'],
      [24 * 12, '12 days ago'],
    ];
    for (const [hours, label] of offsets) {
      const line = document.createElement('div');
      line.style.display = 'flex';
      line.style.alignItems = 'baseline';
      line.style.gap = '12px';
      line.append(create({ datetime: hoursAgo(hours), format: 'relative', live: true }));
      line.append(caption(label));
      wrapper.append(line);
    }
    return wrapper;
  },
};

export const Short: Story = {
  args: { format: 'short', datetime: '2026-04-12T09:30:00Z' },
};

export const Full: Story = {
  args: { format: 'full', datetime: '2026-04-12T09:30:00Z' },
};

export const Future: Story = {
  args: { datetime: new Date(Date.now() + 2 * 86400_000).toISOString(), format: 'relative' },
};

export const UnixTimestamp: Story = {
  args: { datetime: String(Date.now() - 3600_000), format: 'relative' },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = document.createElement('div');
      line.style.display = 'flex';
      line.style.flexDirection = 'column';
      line.style.gap = '8px';
      line.append(
        create({ datetime: hoursAgo(5), format: 'relative', live: true }),
        create({ datetime: '2026-04-12T09:30:00Z', format: 'short', live: false }),
      );
      return line;
    }),
};
