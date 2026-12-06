import type { Meta, StoryObj } from '@storybook/html-vite';

import '../../src/organisms/batch-4b';
import '../../src/tokens/tokens.css';
import { caption, stage, themeMatrix } from '../../src/atoms/story-utils';

interface TableArgs {
  selectable: boolean;
  pageSize: number;
  density: 'compact' | 'default';
  loading: boolean;
  columnToggle: boolean;
  stickyHeader: boolean;
  empty: boolean;
}

const COLUMNS = [
  { key: 'name', label: 'Customer', sortable: true, width: '30%' },
  { key: 'plan', label: 'Plan', sortable: true },
  { key: 'seats', label: 'Seats', sortable: true, numeric: true, align: 'right', width: '90px' },
  { key: 'mrr', label: 'MRR', sortable: true, numeric: true, align: 'right', width: '110px' },
  { key: 'status', label: 'Status', sortable: false },
  { key: 'renewal', label: 'Renewal', sortable: true, width: '120px' },
];

const ROWS = [
  { id: 'c1', name: 'Acme Corp', plan: 'Enterprise', seats: 248, mrr: 18400, status: 'Active', renewal: '2026-01-12' },
  { id: 'c2', name: 'Globex', plan: 'Growth', seats: 64, mrr: 4800, status: 'Active', renewal: '2026-02-03' },
  { id: 'c3', name: 'Initech', plan: 'Team', seats: 12, mrr: 960, status: 'Trial', renewal: '2025-12-28' },
  { id: 'c4', name: 'Umbrella Health', plan: 'Enterprise', seats: 512, mrr: 32500, status: 'Active', renewal: '2026-03-19' },
  { id: 'c5', name: 'Hooli', plan: 'Growth', seats: 120, mrr: 8900, status: 'Past due', renewal: '2025-12-11' },
  { id: 'c6', name: 'Stark Industries', plan: 'Enterprise', seats: 320, mrr: 24800, status: 'Active', renewal: '2026-04-02' },
  { id: 'c7', name: 'Wayfinder', plan: 'Team', seats: 8, mrr: 640, status: 'Trial', renewal: '2026-01-05' },
  { id: 'c8', name: 'Soylent', plan: 'Growth', seats: 96, mrr: 7200, status: 'Active', renewal: '2026-02-21' },
  { id: 'c9', name: 'Cyberdyne', plan: 'Enterprise', seats: 188, mrr: 15600, status: 'Active', renewal: '2026-05-10' },
  { id: 'c10', name: 'Vandelay', plan: 'Team', seats: 20, mrr: 1600, status: 'Past due', renewal: '2025-12-19' },
  { id: 'c11', name: 'Wonka Labs', plan: 'Growth', seats: 72, mrr: 5400, status: 'Active', renewal: '2026-01-30' },
  { id: 'c12', name: 'Tyrell', plan: 'Enterprise', seats: 410, mrr: 29000, status: 'Active', renewal: '2026-06-08' },
];

const create = (args: TableArgs): HTMLElement => {
  const table = document.createElement('fx-data-table');
  table.setAttribute('columns', JSON.stringify(COLUMNS));
  table.setAttribute('rows', JSON.stringify(args.empty ? [] : ROWS));
  if (args.empty) table.setAttribute('empty-title', 'No customers yet');
  if (args.selectable) table.setAttribute('selectable', '');
  if (args.pageSize > 0) table.setAttribute('page-size', String(args.pageSize));
  table.setAttribute('density', args.density);
  if (args.loading) table.setAttribute('loading', '');
  if (args.columnToggle) table.setAttribute('column-toggle', '');
  if (!args.stickyHeader) table.setAttribute('sticky-header', 'false');
  table.style.width = '100%';
  return table;
};

const base: TableArgs = {
  selectable: true,
  pageSize: 0,
  density: 'default',
  loading: false,
  columnToggle: true,
  stickyHeader: true,
  empty: false,
};

const meta = {
  title: 'Organisms/Data Table',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '1000px';
    const table = create(args);
    const log = caption('sorting · selection · pagination events logged below');

    const output = document.createElement('pre');
    output.style.margin = '0';
    output.style.fontSize = '0.6875rem';
    output.style.fontFamily = 'var(--fx-font-mono)';
    output.style.color = 'var(--fx-ink-muted)';
    output.textContent = '—';

    for (const name of ['fx-sort', 'fx-selection-change', 'fx-row-click', 'fx-page-change']) {
      table.addEventListener(name, (event) => {
        const detail = (event as CustomEvent).detail;
        output.textContent = `${name} ${JSON.stringify(detail)}`;
      });
    }

    wrapper.append(table, log, output);
    return wrapper;
  },
  argTypes: {
    selectable: { control: 'boolean' },
    pageSize: { control: { type: 'number', min: 0, max: 12, step: 3 } },
    density: { control: 'inline-radio', options: ['compact', 'default'] },
    loading: { control: 'boolean' },
    columnToggle: { control: 'boolean' },
    stickyHeader: { control: 'boolean' },
    empty: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<TableArgs>;

export default meta;
type Story = StoryObj<TableArgs>;

export const Default: Story = {};

export const Selectable: Story = {
  args: { selectable: true },
};

export const Paginated: Story = {
  args: { pageSize: 6, selectable: true },
};

export const Compact: Story = {
  args: { density: 'compact', pageSize: 8 },
};

export const Loading: Story = {
  args: { loading: true, selectable: true },
};

export const Empty: Story = {
  args: { empty: true, selectable: false },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '14px';
      column.style.width = '100%';
      column.append(create({ ...base, pageSize: 5, selectable: true }));
      return column;
    }),
};

export const ToolbarSlot: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '1000px';
    const table = create({ ...base, pageSize: 6 });

    const toolbar = document.createElement('div');
    toolbar.slot = 'toolbar';
    toolbar.style.display = 'flex';
    toolbar.style.alignItems = 'center';
    toolbar.style.gap = '10px';

    const search = document.createElement('fx-search-input');
    search.setAttribute('placeholder', 'Search customers');
    search.style.maxWidth = '260px';

    const button = document.createElement('fx-button');
    button.setAttribute('variant', 'secondary');
    button.setAttribute('size', 'sm');
    button.textContent = 'Export CSV';

    toolbar.append(search, button);
    table.append(toolbar);

    wrapper.append(caption('slot="toolbar" + built-in column toggle menu'), table);
    return wrapper;
  },
};
