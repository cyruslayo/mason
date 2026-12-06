import type { Meta, StoryObj } from '@storybook/html-vite';

import '../sections/batch-5a';
import type { FxErrorPage } from '../sections/fx-error-page';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface ErrorArgs {
  code: string;
  title: string;
  description: string;
  primaryLabel: string;
  secondaryLabel: string;
  icon: string;
  compact: boolean;
}

const buildError = (args: ErrorArgs): FxErrorPage => {
  const page = document.createElement('fx-error-page') as FxErrorPage;
  page.setAttribute('code', args.code);
  page.setAttribute('title', args.title);
  page.setAttribute('description', args.description);
  page.setAttribute('primary-label', args.primaryLabel);
  page.setAttribute('primary-href', '/');
  if (args.secondaryLabel) page.setAttribute('secondary-label', args.secondaryLabel);
  page.setAttribute('icon', args.icon);
  if (args.compact) page.setAttribute('compact', '');
  return page;
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-primary-click / fx-secondary-click: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  host.addEventListener('fx-primary-click', () => {
    output.textContent = 'fx-primary-click fired';
  });
  host.addEventListener('fx-secondary-click', () => {
    output.textContent = 'fx-secondary-click fired';
  });
  return output;
};

const meta = {
  title: 'Sections/Error Page',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    wrapper.style.padding = '0';
    const page = buildError(args);
    wrapper.append(
      caption('tabular monospace status code · hairline crosshairs · spring entrance'),
      page,
      attachLog(page),
    );
    return wrapper;
  },
  argTypes: {
    code: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    primaryLabel: { control: 'text' },
    secondaryLabel: { control: 'text' },
    icon: { control: 'text' },
    compact: { control: 'boolean' },
  },
  args: {
    code: '404',
    title: 'Page not found',
    description: 'The page you are looking for moved, was deleted, or never existed.',
    primaryLabel: 'Go home',
    secondaryLabel: 'Go back',
    icon: 'alert-triangle',
    compact: false,
  },
} satisfies Meta<ErrorArgs>;

export default meta;
type Story = StoryObj<ErrorArgs>;

export const NotFound: Story = {};

export const ServerError: Story = {
  args: {
    code: '500',
    title: 'Something broke',
    description: 'An unexpected error occurred on our end. We are already looking into it.',
    primaryLabel: 'Reload',
    secondaryLabel: 'Status page',
    icon: 'x-circle',
  },
};

export const Forbidden: Story = {
  args: {
    code: '403',
    title: 'Access denied',
    description: 'You do not have permission to view this resource.',
    primaryLabel: 'Request access',
    secondaryLabel: '',
    icon: 'lock',
  },
};

export const Maintenance: Story = {
  args: {
    code: '503',
    title: 'Down for maintenance',
    description: 'We are shipping an upgrade. We will be back shortly.',
    primaryLabel: 'Check status',
    secondaryLabel: 'Notify me',
    icon: 'settings',
  },
};

export const Compact: Story = {
  args: { compact: true, code: '404', secondaryLabel: '' },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix((theme) => {
      const holder = document.createElement('div');
      holder.style.width = '100%';
      const page = buildError({ ...args, compact: true });
      page.dataset.theme = theme;
      page.style.borderRadius = '12px';
      holder.append(page);
      return holder;
    }),
};
