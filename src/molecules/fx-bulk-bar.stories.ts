import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch8B } from '../organisms/batch-8b';
import type { BulkBarAction, FxBulkBar } from './fx-bulk-bar';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

registerBatch8B();

const DEFAULT_ACTIONS: BulkBarAction[] = [
  { id: 'assign', label: 'Assign', icon: 'user', variant: 'accent' },
  { id: 'export', label: 'Export', icon: 'download' },
  { id: 'archive', label: 'Archive', icon: 'folder' },
  { id: 'delete', label: 'Delete', icon: 'trash', variant: 'danger' },
];

const TABLE_COLUMNS = [
  { key: 'name', label: 'Service', sortable: true },
  { key: 'owner', label: 'Owner', sortable: true },
  { key: 'region', label: 'Region' },
  { key: 'latency', label: 'p95', align: 'right', numeric: true, sortable: true },
];

const TABLE_ROWS = [
  { id: 'svc-1', name: 'auth-gateway', owner: 'Platform', region: 'us-west-2', latency: '14ms' },
  { id: 'svc-2', name: 'billing-worker', owner: 'Payments', region: 'us-east-1', latency: '38ms' },
  { id: 'svc-3', name: 'search-indexer', owner: 'Discovery', region: 'eu-central-1', latency: '21ms' },
  { id: 'svc-4', name: 'webhook-relay', owner: 'Platform', region: 'us-west-2', latency: '9ms' },
];

const attachEventLog = (bar: FxBulkBar): HTMLParagraphElement => {
  const log = document.createElement('p');
  log.textContent = 'fx-action / fx-clear: —';
  log.style.cssText =
    'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';

  bar.addEventListener('fx-action', (event) => {
    const detail = (event as CustomEvent<{ id: string; count: number }>).detail;
    log.textContent = `fx-action: { id: "${detail.id}", count: ${detail.count} }`;
  });
  bar.addEventListener('fx-clear', (event) => {
    const detail = (event as CustomEvent<{ count: number }>).detail;
    log.textContent = `fx-clear: { count: ${detail.count} }`;
  });
  return log;
};

const meta = {
  title: 'Molecules/BulkBar',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';

    const bar = document.createElement('fx-bulk-bar') as FxBulkBar;
    bar.position = 'inline';
    bar.count = 3;
    bar.actions = DEFAULT_ACTIONS;

    const log = attachEventLog(bar);
    bar.addEventListener('fx-clear', () => {
      bar.count = 0;
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.textContent = 'Select 3 items';
    resetBtn.style.cssText =
      'align-self:flex-start;min-height:36px;padding:0 12px;border-radius:var(--fx-radius-sm,6px);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-xs);cursor:pointer;';
    resetBtn.addEventListener('click', () => {
      bar.count = 3;
    });

    wrapper.append(
      caption('inline contextual bar · animated fx-number-flow count · Escape clears'),
      bar,
      resetBtn,
      log,
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const PairedDataTable: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.boxSizing = 'border-box';
    wrapper.style.paddingBottom = '96px';

    const table = document.createElement('fx-data-table');
    table.setAttribute('selectable', '');
    table.setAttribute('columns', JSON.stringify(TABLE_COLUMNS));
    table.setAttribute('rows', JSON.stringify(TABLE_ROWS));
    table.setAttribute('selected-ids', JSON.stringify(['svc-1', 'svc-2']));

    const bar = document.createElement('fx-bulk-bar') as FxBulkBar;
    bar.position = 'inline';
    bar.count = 2;
    bar.actions = DEFAULT_ACTIONS;

    const log = attachEventLog(bar);

    table.addEventListener('fx-selection-change', (event) => {
      const detail = (event as CustomEvent<{ selectedIds: string[] }>).detail;
      bar.count = detail.selectedIds.length;
    });

    bar.addEventListener('fx-clear', () => {
      table.setAttribute('selected-ids', '[]');
      bar.count = 0;
    });

    wrapper.append(
      caption('paired <fx-data-table selectable> + <fx-bulk-bar> · check rows or clear'),
      table,
      bar,
      log,
    );
    return wrapper;
  },
};

export const FloatingPreview: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    wrapper.style.boxSizing = 'border-box';
    wrapper.style.minHeight = '220px';

    const bar = document.createElement('fx-bulk-bar') as FxBulkBar;
    bar.position = 'floating';
    bar.count = 4;
    bar.actions = [
      { id: 'approve', label: 'Approve', icon: 'check', variant: 'accent' },
      { id: 'reject', label: 'Reject', icon: 'close', variant: 'danger' },
    ];

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.textContent = 'Toggle 4 selected';
    toggleBtn.style.cssText =
      'min-height:44px;padding:0 14px;border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;';
    toggleBtn.addEventListener('click', () => {
      bar.count = bar.count > 0 ? 0 : 4;
    });

    bar.addEventListener('fx-clear', () => {
      bar.count = 0;
    });

    wrapper.append(
      caption('fixed bottom-center floating dock · SpringValue tactile lift'),
      toggleBtn,
      attachEventLog(bar),
      bar,
    );
    return wrapper;
  },
};

export const CustomSlotActions: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';

    const bar = document.createElement('fx-bulk-bar') as FxBulkBar;
    bar.position = 'inline';
    bar.count = 1;
    bar.singularLabel = 'deployment selected';
    bar.pluralLabel = 'deployments selected';
    bar.actions = [{ id: 'promote', label: 'Promote', icon: 'arrow-up-right', variant: 'accent' }];

    const customBtn = document.createElement('button');
    customBtn.type = 'button';
    customBtn.textContent = 'Inspect logs';
    customBtn.style.cssText =
      'min-height:34px;padding:0 12px;border-radius:var(--fx-radius-sm,6px);border:1px solid var(--fx-border-strong);background:var(--fx-surface);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;';
    bar.append(customBtn);

    bar.addEventListener('fx-clear', () => {
      bar.count = 0;
    });

    wrapper.append(caption('custom singular/plural labels + trailing default <slot>'), bar);
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const bar = document.createElement('fx-bulk-bar') as FxBulkBar;
      bar.position = 'inline';
      bar.count = 5;
      bar.actions = [
        { id: 'move', label: 'Move', icon: 'folder', variant: 'accent' },
        { id: 'delete', label: 'Delete', icon: 'trash', variant: 'danger' },
      ];
      bar.style.width = '100%';
      return bar;
    }),
};
