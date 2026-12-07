import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface DatePickerArgs {
  label: string;
  mode: 'single' | 'range';
  value: string;
  startDate: string;
  endDate: string;
  min: string;
  max: string;
  placeholder: string;
  presets: boolean;
  showTime: boolean;
  clearable: boolean;
  disabled: boolean;
}

const create = (args: DatePickerArgs): HTMLElement => {
  const node = document.createElement('fx-date-picker');
  node.setAttribute('label', args.label);
  node.setAttribute('mode', args.mode);
  if (args.value) node.setAttribute('value', args.value);
  if (args.startDate) {
    node.setAttribute('start', args.startDate);
    node.setAttribute('start-date', args.startDate);
  }
  if (args.endDate) {
    node.setAttribute('end', args.endDate);
    node.setAttribute('end-date', args.endDate);
  }
  if (args.min) node.setAttribute('min', args.min);
  if (args.max) node.setAttribute('max', args.max);
  if (args.placeholder) node.setAttribute('placeholder', args.placeholder);
  setFlag(node, 'presets', args.presets);
  setFlag(node, 'show-time', args.showTime);
  node.setAttribute('clearable', args.clearable ? 'true' : 'false');
  setFlag(node, 'disabled', args.disabled);
  node.style.maxWidth = '320px';
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  node.addEventListener('fx-range-change', (event) => {
    const detail = (event as CustomEvent<{ start: string; end: string; presetId?: string }>).detail;
    output.textContent = `fx-range-change: { start: "${detail.start}", end: "${detail.end}"${detail.presetId ? `, presetId: "${detail.presetId}"` : ''} }`;
  });

  node.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<Record<string, string>>).detail;
    if (detail.startDate === undefined) {
      output.textContent = `fx-change: { value: "${detail.value}" }`;
    }
  });

  return output;
};

const meta = {
  title: 'Molecules/Date Picker',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.minHeight = '460px';
    const node = create(args);
    wrapper.append(
      node,
      log(node),
      caption('opens in the top layer · presets · Escape / Apply closes'),
    );
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    mode: { control: 'inline-radio' },
    value: { control: 'text' },
    startDate: { control: 'text' },
    endDate: { control: 'text' },
    min: { control: 'text' },
    max: { control: 'text' },
    placeholder: { control: 'text' },
    presets: { control: 'boolean' },
    showTime: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Start date',
    mode: 'single',
    value: '2026-12-15',
    startDate: '',
    endDate: '',
    min: '',
    max: '',
    placeholder: '',
    presets: false,
    showTime: false,
    clearable: true,
    disabled: false,
  },
} satisfies Meta<DatePickerArgs>;

export default meta;
type Story = StoryObj<DatePickerArgs>;

export const Default: Story = {};

export const Empty: Story = {
  args: { value: '', placeholder: 'Pick a date' },
};

export const WithTime: Story = {
  args: { showTime: true, value: '2026-12-15T09:30' },
};

export const Range: Story = {
  args: {
    label: 'Reporting period',
    mode: 'range',
    value: '',
    startDate: '2026-12-01',
    endDate: '2026-12-15',
  },
};

export const RangePicker: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        label: 'Date range',
        mode: 'range',
        value: '',
        startDate: '2026-12-01',
        endDate: '2026-12-14',
        min: '',
        max: '',
        placeholder: 'Select range',
        presets: false,
        showTime: false,
        clearable: true,
        disabled: false,
      }),
    ),
};

export const RangeWithPresets: Story = {
  args: {
    label: 'Reporting period',
    mode: 'range',
    value: '',
    startDate: '',
    endDate: '',
    presets: true,
    placeholder: 'Select a range',
  },
  render: () =>
    themeMatrix(() =>
      create({
        label: 'Reporting period',
        mode: 'range',
        value: '',
        startDate: '',
        endDate: '',
        min: '',
        max: '',
        placeholder: 'Select a range',
        presets: true,
        showTime: false,
        clearable: true,
        disabled: false,
      }),
    ),
};

export const WithBounds: Story = {
  args: { min: '2026-12-05', max: '2026-12-24', value: '2026-12-15' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        label: 'Reporting period',
        mode: 'range',
        value: '',
        startDate: '2026-12-01',
        endDate: '2026-12-15',
        min: '',
        max: '',
        placeholder: '',
        presets: true,
        showTime: false,
        clearable: true,
        disabled: false,
      }),
    ),
};
