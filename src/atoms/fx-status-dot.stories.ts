import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-2b';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Status = 'online' | 'busy' | 'warning' | 'alert' | 'offline';
type StatusSize = 'sm' | 'md' | 'lg';

interface StatusArgs {
  status: Status;
  size: StatusSize;
  pulse: boolean;
  label: string;
}

const STATUSES: ReadonlyArray<readonly [Status, string]> = [
  ['online', 'Online'],
  ['busy', 'Busy'],
  ['warning', 'Degraded'],
  ['alert', 'Alert'],
  ['offline', 'Offline'],
];

const create = (args: StatusArgs): HTMLElement => {
  const dot = document.createElement('fx-status-dot');
  dot.setAttribute('status', args.status);
  dot.setAttribute('size', args.size);
  if (args.label) dot.setAttribute('label', args.label);
  setFlag(dot, 'pulse', args.pulse);
  return dot;
};

const withText = (args: StatusArgs): HTMLDivElement => {
  const line = row('8px');
  line.style.width = 'auto';
  line.append(create(args));
  const text = document.createElement('span');
  text.textContent = args.label || args.status;
  text.style.fontSize = '0.8125rem';
  text.style.color = 'var(--fx-ink)';
  line.append(text);
  return line;
};

const meta = {
  title: 'Atoms/Status Dot',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(withText(args));
    wrapper.append(caption('breathing halo when pulse is enabled'));
    return wrapper;
  },
  argTypes: {
    status: { control: { type: 'inline-radio' }, options: ['online', 'busy', 'warning', 'alert', 'offline'] },
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
    pulse: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    status: 'online',
    size: 'md',
    pulse: false,
    label: 'Online',
  },
} satisfies Meta<StatusArgs>;

export default meta;
type Story = StoryObj<StatusArgs>;

export const Default: Story = {};

export const Pulse: Story = {
  args: { pulse: true, status: 'online', label: 'Online' },
};

export const Statuses: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    wrapper.append(caption('status palette'));
    for (const [status, label] of STATUSES) {
      wrapper.append(withText({ status, size: 'md', pulse: status === 'online', label }));
    }
    return wrapper;
  },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    wrapper.append(caption('sm · md · lg'));
    const line = row('16px');
    for (const size of ['sm', 'md', 'lg'] as const) {
      line.append(withText({ status: 'alert', size, pulse: false, label: size }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => withText({ status: 'online', size: 'md', pulse: true, label: 'Online' })),
};
