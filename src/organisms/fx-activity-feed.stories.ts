import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4c';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface FeedArgs {
  density: 'default' | 'compact';
  showConnectors: boolean;
}

const hoursAgo = (hours: number): string => new Date(Date.now() - hours * 3_600_000).toISOString();

const sampleItems = [
  {
    id: 'deploy-1',
    actor: 'Mara Vasquez',
    action: 'deployed',
    target: 'web@2.14.0',
    detail: 'Production rollout complete across 3 regions in 42s.',
    timestamp: hoursAgo(0.2),
    badge: 'Production',
    badgeVariant: 'success',
    attachments: [{ name: 'release-notes.md', size: '12 KB' }],
  },
  {
    id: 'comment-2',
    actor: 'Devon Park',
    action: 'commented on',
    target: 'PR #482',
    detail: 'Left 3 suggestions on the new autoscroll logic — nice spring feel.',
    timestamp: hoursAgo(1),
    badge: 'Review',
    badgeVariant: 'accent',
  },
  {
    id: 'role-3',
    actor: 'Priya Nair',
    action: 'updated the role of',
    target: 'Sam Okoro',
    detail: 'Changed from Viewer to Editor in the Workspace settings.',
    timestamp: hoursAgo(3),
    icon: 'settings',
  },
  {
    id: 'incident-4',
    actor: 'on-call bot',
    action: 'flagged',
    target: 'p99 latency',
    detail: 'Checkout p99 crossed 800ms for 6 minutes. Auto-scaled to 12 pods.',
    timestamp: hoursAgo(5),
    badge: 'Incident',
    badgeVariant: 'warning',
    icon: 'alert',
    attachments: [
      { name: 'trace-9f2a.json', size: '84 KB' },
      { name: 'grafana.png', size: '220 KB' },
    ],
  },
];

const create = (args: FeedArgs): HTMLElement => {
  const el = document.createElement('fx-activity-feed');
  el.setAttribute('items', JSON.stringify(sampleItems));
  el.setAttribute('density', args.density);
  el.setAttribute('show-connectors', String(args.showConnectors));
  el.style.width = '100%';
  return el;
};

const log = (host: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-item-click: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-item-click', (event) => {
    const detail = (event as CustomEvent<{ id: string; kind: string }>).detail;
    output.textContent = `fx-item-click: { id: "${detail.id}", kind: "${detail.kind}" }`;
  });

  return output;
};

const meta = {
  title: 'Organisms/ActivityFeed',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    const feed = create(args);
    wrapper.append(
      caption('connected timeline · fx-avatar + fx-time + fx-badge + attachments'),
      feed,
      log(feed),
    );
    return wrapper;
  },
  argTypes: {
    density: { control: 'inline-radio', options: ['default', 'compact'] },
    showConnectors: { control: 'boolean' },
  },
  args: {
    density: 'default',
    showConnectors: true,
  },
} satisfies Meta<FeedArgs>;

export default meta;
type Story = StoryObj<FeedArgs>;

export const Default: Story = {};

export const Compact: Story = {
  args: { density: 'compact' },
};

export const NoConnectors: Story = {
  args: { showConnectors: false },
};

export const CustomSlot: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    const feed = document.createElement('fx-activity-feed');
    feed.style.width = '100%';
    const custom = document.createElement('div');
    custom.style.display = 'flex';
    custom.style.gap = '12px';
    custom.style.alignItems = 'center';
    custom.style.padding = '12px';
    custom.style.border = '1px dashed var(--fx-border-strong)';
    custom.style.borderRadius = 'var(--fx-radius-md, 10px)';
    custom.innerHTML = '<fx-featured-icon name="sparkles" size="sm"></fx-featured-icon><span>Custom timeline entry via the default slot.</span>';
    feed.append(custom);
    wrapper.append(caption('default slot override (no JSON items)'), feed);
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.display = 'flex';
      box.style.flexDirection = 'column';
      box.style.gap = '20px';
      box.style.width = '100%';
      box.append(
        create({ density: 'default', showConnectors: true }),
        create({ density: 'compact', showConnectors: true }),
      );
      return box;
    }),
};
