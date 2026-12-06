import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4a';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface SectionHeaderArgs {
  title: string;
  description: string;
  eyebrow: string;
  badge: string;
  density: 'default' | 'compact';
  bordered: boolean;
}

const makeActions = (): HTMLElement => {
  const actions = document.createElement('div');
  actions.slot = 'actions';
  actions.style.cssText = 'display:flex;align-items:center;gap:6px;';
  const search = document.createElement('fx-icon-button');
  search.setAttribute('label', 'Search');
  search.setAttribute('variant', 'ghost');
  search.setAttribute('size', 'sm');
  search.innerHTML = '<fx-icon name="search" size="sm"></fx-icon>';
  const filter = document.createElement('fx-icon-button');
  filter.setAttribute('label', 'Filter');
  filter.setAttribute('variant', 'ghost');
  filter.setAttribute('size', 'sm');
  filter.innerHTML = '<fx-icon name="filter" size="sm"></fx-icon>';
  actions.append(search, filter);
  return actions;
};

const makeTabs = (): HTMLElement => {
  const tabs = document.createElement('fx-tabs');
  tabs.slot = 'tabs';
  tabs.setAttribute('variant', 'underline');
  tabs.setAttribute('items', JSON.stringify([
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'archived', label: 'Archived' },
  ]));
  tabs.setAttribute('value', 'all');
  return tabs;
};

const build = (args: SectionHeaderArgs, withTabs: boolean): HTMLElement => {
  const header = document.createElement('fx-section-header');
  header.setAttribute('title', args.title);
  header.setAttribute('description', args.description);
  header.setAttribute('density', args.density);
  if (args.eyebrow) header.setAttribute('eyebrow', args.eyebrow);
  if (args.badge) header.setAttribute('badge', args.badge);
  if (!args.bordered) header.setAttribute('bordered', 'false');
  header.append(makeActions());
  if (withTabs) header.append(makeTabs());
  header.style.width = '100%';
  return header;
};

const meta = {
  title: 'Organisms/Section Header',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = 'none';
    wrapper.append(
      caption('eyebrow · title + count badge · actions · tabs'),
      build(args, true),
    );
    return wrapper;
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    eyebrow: { control: 'text' },
    badge: { control: 'text' },
    density: { control: 'inline-radio', options: ['default', 'compact'] },
    bordered: { control: 'boolean' },
  },
  args: {
    title: 'Team members',
    description: 'People with access to this workspace and their current roles.',
    eyebrow: 'Access control',
    badge: '24',
    density: 'default',
    bordered: true,
  },
} satisfies Meta<SectionHeaderArgs>;

export default meta;
type Story = StoryObj<SectionHeaderArgs>;

export const Default: Story = {};

export const Compact: Story = {
  args: { density: 'compact' },
};

export const NoEyebrow: Story = {
  args: { eyebrow: '' },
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
