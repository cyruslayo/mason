import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4a';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface PageHeaderArgs {
  title: string;
  description: string;
  badge: string;
  badgeVariant: string;
  bordered: boolean;
}

const BREADCRUMBS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Aurora', href: '#aurora' },
  { label: 'Deployments' },
];

const makeLeading = (): HTMLElement => {
  const featured = document.createElement('fx-featured-icon');
  featured.slot = 'leading';
  featured.setAttribute('name', 'rocket');
  featured.setAttribute('size', 'md');
  featured.setAttribute('variant', 'darkroom');
  return featured;
};

const makeActions = (): HTMLElement => {
  const actions = document.createElement('div');
  actions.slot = 'actions';
  actions.style.cssText = 'display:flex;align-items:center;gap:8px;';
  const secondary = document.createElement('fx-button');
  secondary.setAttribute('variant', 'secondary');
  secondary.setAttribute('size', 'sm');
  secondary.textContent = 'Share';
  const primary = document.createElement('fx-button');
  primary.setAttribute('variant', 'primary');
  primary.setAttribute('size', 'sm');
  primary.textContent = 'Deploy';
  actions.append(secondary, primary);
  return actions;
};

const makeTabs = (): HTMLElement => {
  const tabs = document.createElement('fx-tabs');
  tabs.slot = 'tabs';
  tabs.setAttribute('variant', 'underline');
  tabs.setAttribute('items', JSON.stringify([
    { value: 'overview', label: 'Overview' },
    { value: 'logs', label: 'Logs' },
    { value: 'metrics', label: 'Metrics' },
  ]));
  tabs.setAttribute('value', 'overview');
  return tabs;
};

const makeMeta = (): HTMLElement => {
  const meta = document.createElement('div');
  meta.slot = 'meta';
  meta.style.cssText = 'display:flex;align-items:center;gap:14px;';
  const status = document.createElement('fx-status-dot');
  status.setAttribute('status', 'online');
  status.setAttribute('label', 'Healthy');
  const time = document.createElement('fx-time');
  time.setAttribute('datetime', new Date().toISOString());
  meta.append(status, time);
  return meta;
};

const build = (args: PageHeaderArgs, withTabs: boolean): HTMLElement => {
  const header = document.createElement('fx-page-header');
  header.setAttribute('title', args.title);
  header.setAttribute('description', args.description);
  if (args.badge) {
    header.setAttribute('badge', args.badge);
    header.setAttribute('badge-variant', args.badgeVariant);
  }
  header.setAttribute('breadcrumbs', JSON.stringify(BREADCRUMBS));
  if (!args.bordered) header.setAttribute('bordered', 'false');
  header.append(makeLeading(), makeActions(), makeMeta());
  if (withTabs) header.append(makeTabs());
  header.style.width = '100%';
  return header;
};

const meta = {
  title: 'Organisms/Page Header',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = 'none';
    wrapper.append(
      caption('breadcrumbs · title + badge · actions · meta · tabs'),
      build(args, true),
    );
    return wrapper;
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    badge: { control: 'text' },
    badgeVariant: {
      control: 'inline-radio',
      options: ['neutral', 'accent', 'success', 'warning', 'danger'],
    },
    bordered: { control: 'boolean' },
  },
  args: {
    title: 'Deployments',
    description: 'Track the rollout history for the Aurora project and roll back if needed.',
    badge: 'Live',
    badgeVariant: 'success',
    bordered: true,
  },
} satisfies Meta<PageHeaderArgs>;

export default meta;
type Story = StoryObj<PageHeaderArgs>;

export const Default: Story = {};

export const NoTabs: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = 'none';
    wrapper.append(caption('composition without the tabs slot'), build(args, false));
    return wrapper;
  },
};

export const Warning: Story = {
  args: { badge: 'Degraded', badgeVariant: 'warning', title: 'Incidents' },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const holder = document.createElement('div');
      holder.style.width = '100%';
      holder.append(build(args, true));
      return holder;
    }),
};
