import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3y';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface CalendarArgs {
  mode: 'single' | 'range';
  value: string;
  startDate: string;
  endDate: string;
  min: string;
  max: string;
  month: string;
  weekStartsOn: '0' | '1';
}

const create = (args: CalendarArgs): HTMLElement => {
  const node = document.createElement('fx-calendar');
  node.setAttribute('mode', args.mode);
  if (args.value) node.setAttribute('value', args.value);
  if (args.startDate) node.setAttribute('start-date', args.startDate);
  if (args.endDate) node.setAttribute('end-date', args.endDate);
  if (args.min) node.setAttribute('min', args.min);
  if (args.max) node.setAttribute('max', args.max);
  if (args.month) node.setAttribute('month', args.month);
  node.setAttribute('week-starts-on', args.weekStartsOn);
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
    const detail = (event as CustomEvent<Record<string, string>>).detail;
    output.textContent = detail.startDate !== undefined
      ? `fx-change: { startDate: "${detail.startDate}", endDate: "${detail.endDate}" }`
      : `fx-change: { value: "${detail.value}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Calendar',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const node = create(args);
    wrapper.append(
      node,
      log(node),
      caption('arrows navigate · PageUp/Down steps months · Enter selects · range bridges on hover'),
    );
    return wrapper;
  },
  argTypes: {
    mode: { control: 'inline-radio' },
    value: { control: 'text' },
    startDate: { control: 'text' },
    endDate: { control: 'text' },
    min: { control: 'text' },
    max: { control: 'text' },
    month: { control: 'text' },
    weekStartsOn: { control: 'inline-radio' },
  },
  args: {
    mode: 'single',
    value: '2026-12-15',
    startDate: '',
    endDate: '',
    min: '',
    max: '',
    month: '2026-12',
    weekStartsOn: '1',
  },
} satisfies Meta<CalendarArgs>;

export default meta;
type Story = StoryObj<CalendarArgs>;

export const Default: Story = {};

export const SundayStart: Story = {
  args: { weekStartsOn: '0' },
};

export const Range: Story = {
  args: { mode: 'range', startDate: '2026-12-09', endDate: '2026-12-19', value: '' },
};

export const RangeFirstClick: Story = {
  args: { mode: 'range', startDate: '2026-12-09', endDate: '', value: '' },
};

export const WithBounds: Story = {
  args: { min: '2026-12-08', max: '2026-12-24', value: '2026-12-15' },
};

export const DisabledDates: Story = {
  args: {
    mode: 'range',
    startDate: '2026-12-10',
    endDate: '2026-12-16',
    min: '2026-12-05',
    max: '2026-12-28',
    value: '',
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        mode: 'range',
        value: '',
        startDate: '2026-12-09',
        endDate: '2026-12-19',
        min: '',
        max: '',
        month: '2026-12',
        weekStartsOn: '1',
      }),
    ),
};
