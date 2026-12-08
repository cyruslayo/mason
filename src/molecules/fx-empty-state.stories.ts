import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface EmptyArgs {
  icon: string;
  title: string;
  description: string;
  compact: boolean;
  actions: boolean;
}

const actionButton = (label: string, variant: 'primary' | 'secondary', slot = 'actions'): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', variant);
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.slot = slot;
  return node;
};

const create = (args: EmptyArgs): HTMLElement => {
  const node = document.createElement('fx-empty-state');
  node.setAttribute('icon', args.icon);
  node.setAttribute('heading', args.title);
  node.setAttribute('description', args.description);
  setFlag(node, 'compact', args.compact);
  if (args.actions) {
    node.append(
      actionButton('Create project', 'primary'),
      actionButton('Import', 'secondary'),
    );
  }
  node.style.width = '100%';
  return node;
};

const meta = {
  title: 'Molecules/Empty State',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    icon: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    compact: { control: 'boolean' },
    actions: { control: 'boolean' },
  },
  args: {
    icon: 'sparkles',
    title: 'No projects yet',
    description: 'Create your first project to start tracking builds, deploys and incidents.',
    compact: false,
    actions: true,
  },
} satisfies Meta<EmptyArgs>;

export default meta;
type Story = StoryObj<EmptyArgs>;

export const Default: Story = {};

export const Compact: Story = {
  args: { compact: true },
};

export const Inbox: Story = {
  args: {
    icon: 'info',
    title: 'Inbox zero',
    description: 'You have reviewed every notification. New activity will appear here.',
    actions: false,
  },
};

export const NotFound: Story = {
  args: {
    icon: 'search',
    title: 'Page not found',
    description: 'The page you are looking for has moved or no longer exists.',
    actions: true,
  },
};

export const CustomVisual: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });

    const node = document.createElement('fx-empty-state');
    node.setAttribute('heading', 'Nothing to chart');
    node.setAttribute('description', 'Connect a data source to render your first series.');

    const visual = document.createElement('fx-icon');
    visual.setAttribute('name', 'sparkles');
    visual.setAttribute('size', 'xl');
    visual.slot = 'visual';
    visual.style.color = 'var(--fx-accent)';

    const action = actionButton('Connect source', 'primary');
    node.append(visual, action);
    node.style.width = '100%';

    wrapper.append(caption('slot="visual" replaces the built-in icon'), node);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        icon: 'sparkles',
        title: 'No results',
        description: 'Try a different filter or search term.',
        compact: false,
        actions: true,
      }),
    ),
};
