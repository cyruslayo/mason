import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch8B } from '../organisms/batch-8b';
import type { DescriptionListItem, FxDescriptionList } from './fx-description-list';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

registerBatch8B();

const ORDER_ITEMS: DescriptionListItem[] = [
  { term: 'Order ID', value: 'ORD-2026-88412', mono: true, copyable: true },
  { term: 'Status', value: 'Fulfilled', badge: 'Paid', badgeVariant: 'success' },
  { term: 'Customer', value: 'Elena Rostova' },
  { term: 'Email', value: 'elena@linear-ops.dev', copyable: true, href: 'mailto:elena@linear-ops.dev' },
  { term: 'Amount', value: '$1,240.00 USD', mono: true },
  { term: 'Billing Cycle', value: 'Annual Enterprise' },
  {
    term: 'Shipping Address',
    value: '548 Market St, Suite 41290, San Francisco, CA 94104',
    span: 2,
  },
];

const PROFILE_ITEMS: DescriptionListItem[] = [
  { term: 'Full name', value: 'Marcus Vance' },
  { term: 'Role', value: 'Principal Engineer', badge: 'Admin', badgeVariant: 'accent' },
  { term: 'Workspace ID', value: 'ws_01JH9X2P8K', mono: true, copyable: true },
  { term: 'API Endpoint', value: 'https://api.mason.ui/v1', mono: true, href: 'https://api.mason.ui/v1' },
  { term: '2FA Status', value: 'Hardware key enrolled', badge: 'Verified', badgeVariant: 'success' },
];

const INFRA_ITEMS: DescriptionListItem[] = [
  { term: 'Region', value: 'us-west-2', mono: true },
  { term: 'Cluster', value: 'prod-k8s-04', mono: true, copyable: true },
  { term: 'Uptime', value: '99.98%', mono: true, badge: 'Healthy', badgeVariant: 'success' },
  { term: 'Latency p95', value: '18.4 ms', mono: true },
  { term: 'CPU Load', value: '42%', mono: true },
  { term: 'Memory', value: '11.4 / 16 GiB', mono: true },
];

const buildEditAction = (): HTMLButtonElement => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.slot = 'actions';
  btn.textContent = 'Edit';
  btn.style.cssText =
    'min-height:32px;padding:0 12px;border-radius:var(--fx-radius-sm,6px);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-xs);font-weight:500;cursor:pointer;';
  return btn;
};

const meta = {
  title: 'Molecules/DescriptionList',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';

    const list = document.createElement('fx-description-list') as FxDescriptionList;
    list.heading = 'Order Summary';
    list.description = 'Billing and fulfillment metadata for invoice #88412.';
    list.bordered = true;
    list.columns = 2;
    list.items = ORDER_ITEMS;
    list.append(buildEditAction());

    wrapper.append(
      caption('semantic <dl>/<dt>/<dd> · container-query collapse · inline copy & badge'),
      list,
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const HorizontalLayout: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';

    const list = document.createElement('fx-description-list') as FxDescriptionList;
    list.heading = 'Member Inspector';
    list.description = 'Key-value horizontal layout with hairline dividers.';
    list.layout = 'horizontal';
    list.columns = 1;
    list.bordered = true;
    list.items = PROFILE_ITEMS;

    wrapper.append(caption('horizontal term-left / value-right layout'), list);
    return wrapper;
  },
};

export const ThreeColumns: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';

    const list = document.createElement('fx-description-list') as FxDescriptionList;
    list.heading = 'Cluster Telemetry';
    list.columns = 3;
    list.bordered = true;
    list.items = INFRA_ITEMS;

    wrapper.append(caption('3-column desktop grid · auto-collapses to 1 column at <=520px'), list);
    return wrapper;
  },
};

export const EmptyState: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';

    const list = document.createElement('fx-description-list') as FxDescriptionList;
    list.heading = 'Audit Metadata';
    list.bordered = true;
    list.items = [];

    const empty = document.createElement('span');
    empty.slot = 'empty';
    empty.textContent = 'Select a record to inspect its metadata.';
    list.append(empty);

    wrapper.append(caption('named slot="empty" fallback when items is empty'), list);
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const list = document.createElement('fx-description-list') as FxDescriptionList;
      list.heading = 'Workspace Details';
      list.bordered = true;
      list.columns = 2;
      list.items = PROFILE_ITEMS.slice(0, 4);
      list.style.width = '100%';
      return list;
    }),
};
