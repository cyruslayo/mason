import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3c';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

interface AlertArgs {
  variant: AlertVariant;
  title: string;
  body: string;
  dismissible: boolean;
  action: boolean;
}

const actionButton = (label: string): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', 'secondary');
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.slot = 'action';
  return node;
};

const create = (args: AlertArgs): HTMLElement => {
  const node = document.createElement('fx-alert');
  node.setAttribute('variant', args.variant);
  node.setAttribute('title', args.title);
  setFlag(node, 'dismissible', args.dismissible);
  node.append(document.createTextNode(args.body));
  if (args.action) node.append(actionButton('View details'));
  node.style.width = '100%';
  return node;
};

const log = (target: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-dismiss: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  target.addEventListener('fx-dismiss', (event) => {
    const detail = (event as CustomEvent<{ variant: string }>).detail;
    output.textContent = `fx-dismiss: { variant: "${detail.variant}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Alert',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(create(args), log(wrapper));
    return wrapper;
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['info', 'success', 'warning', 'danger'],
    },
    title: { control: 'text' },
    body: { control: 'text' },
    dismissible: { control: 'boolean' },
    action: { control: 'boolean' },
  },
  args: {
    variant: 'info',
    title: 'Scheduled maintenance',
    body: 'Analytics exports will pause on Sunday from 02:00 to 03:00 UTC.',
    dismissible: true,
    action: false,
  },
} satisfies Meta<AlertArgs>;

export default meta;
type Story = StoryObj<AlertArgs>;

export const Info: Story = {};

export const Success: Story = {
  args: {
    variant: 'success',
    title: 'Deploy complete',
    body: 'Release v2.14.0 is live in production across all regions.',
  },
};

export const Warning: Story = {
  args: {
    variant: 'warning',
    title: 'Approaching quota',
    body: 'You have used 82% of this month’s API allowance.',
  },
};

export const Danger: Story = {
  args: {
    variant: 'danger',
    title: 'Payment failed',
    body: 'We could not charge the card ending in 4242. Update billing to avoid interruption.',
    action: true,
  },
};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    for (const [variant, title, body] of [
      ['info', 'Heads up', 'Role="status" — announced politely.'],
      ['success', 'Saved', 'Role="status" — announced politely.'],
      ['warning', 'Careful', 'Role="alert" — announced assertively.'],
      ['danger', 'Failed', 'Role="alert" — announced assertively.'],
    ] as const) {
      wrapper.append(create({ variant, title, body, dismissible: false, action: false }));
    }
    return wrapper;
  },
};

export const Dismissible: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(
      caption('click × · collapses height 0.22s then emits fx-dismiss'),
      create({
        variant: 'warning',
        title: 'Unsaved changes',
        body: 'Leaving this page will discard your draft.',
        dismissible: true,
        action: true,
      }),
      log(wrapper),
    );
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '12px';
      column.style.width = '100%';

      for (const [variant, title, body] of [
        ['info', 'Info', 'A neutral note.'],
        ['success', 'Success', 'Something worked.'],
        ['warning', 'Warning', 'Something needs attention.'],
        ['danger', 'Danger', 'Something failed.'],
      ] as const) {
        column.append(create({ variant, title, body, dismissible: false, action: false }));
      }

      const line = row('10px');
      line.append(column);
      return column;
    }),
};
