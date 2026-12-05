import type { Meta, StoryObj } from '@storybook/html-vite';

import '../../src/organisms/batch-4b';
import '../../src/tokens/tokens.css';
import { caption, stage, themeMatrix } from '../../src/atoms/story-utils';

interface FilterArgs {
  search: string;
  searchPlaceholder: string;
  dateRange: boolean;
  resultCount: number | null;
}

const FILTERS = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'trial', label: 'Trial' },
      { value: 'past_due', label: 'Past due' },
    ],
  },
  {
    key: 'plan',
    label: 'Plan',
    options: [
      { value: 'enterprise', label: 'Enterprise' },
      { value: 'growth', label: 'Growth' },
      { value: 'team', label: 'Team' },
    ],
  },
  {
    key: 'region',
    label: 'Region',
    options: [
      { value: 'na', label: 'North America' },
      { value: 'emea', label: 'EMEA' },
      { value: 'apac', label: 'APAC' },
    ],
  },
];

const create = (args: FilterArgs, active: Record<string, string[]> = {}): HTMLElement => {
  const bar = document.createElement('fx-filter-bar');
  bar.setAttribute('filters', JSON.stringify(FILTERS));
  bar.setAttribute('active-filters', JSON.stringify(active));
  if (args.search) bar.setAttribute('search', args.search);
  bar.setAttribute('search-placeholder', args.searchPlaceholder);
  if (args.dateRange) bar.setAttribute('date-range', '');
  if (args.resultCount !== null) bar.setAttribute('result-count', String(args.resultCount));
  bar.style.width = '100%';
  return bar;
};

const base: FilterArgs = {
  search: '',
  searchPlaceholder: 'Filter customers...',
  dateRange: true,
  resultCount: 128,
};

const meta = {
  title: 'Organisms/Filter Bar',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '960px';
    const bar = create(args);

    const output = document.createElement('pre');
    output.style.margin = '0';
    output.style.fontSize = '0.6875rem';
    output.style.fontFamily = 'var(--fx-font-mono)';
    output.style.color = 'var(--fx-ink-muted)';
    output.textContent = '—';

    bar.addEventListener('fx-filter-change', (event) => {
      output.textContent = `fx-filter-change ${JSON.stringify((event as CustomEvent).detail)}`;
    });

    wrapper.append(caption('search · facets · date range · removable chips'), bar, output);
    return wrapper;
  },
  argTypes: {
    search: { control: 'text' },
    searchPlaceholder: { control: 'text' },
    dateRange: { control: 'boolean' },
    resultCount: { control: { type: 'number' } },
  },
  args: base,
} satisfies Meta<FilterArgs>;

export default meta;
type Story = StoryObj<FilterArgs>;

export const Default: Story = {};

export const WithActiveFilters: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '960px';
    const bar = create(base, { status: ['active'], plan: ['enterprise', 'growth'] });
    const output = document.createElement('pre');
    output.style.margin = '0';
    output.style.fontSize = '0.6875rem';
    output.style.fontFamily = 'var(--fx-font-mono)';
    output.style.color = 'var(--fx-ink-muted)';
    output.textContent = '—';
    bar.addEventListener('fx-filter-change', (event) => {
      output.textContent = `fx-filter-change ${JSON.stringify((event as CustomEvent).detail)}`;
    });
    wrapper.append(caption('pre-seeded active filters render as removable chips'), bar, output);
    return wrapper;
  },
};

export const SearchOnly: Story = {
  args: { dateRange: false, resultCount: null },
};

export const WithoutDate: Story = {
  args: { dateRange: false },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '14px';
      column.style.width = '100%';
      column.append(create(base, { status: ['active'] }));
      return column;
    }),
};
