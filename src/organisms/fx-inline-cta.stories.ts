import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4c';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface InlineCtaArgs {
  title: string;
  description: string;
  icon: string;
  variant: 'default' | 'accent' | 'subtle';
  layout: 'horizontal' | 'stacked';
  dismissible: boolean;
}

const ctaButton = (label: string, variant: 'primary' | 'secondary' = 'primary'): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', variant);
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.slot = 'actions';
  return node;
};

const create = (args: InlineCtaArgs, withActions = true): HTMLElement => {
  const el = document.createElement('fx-inline-cta');
  el.setAttribute('title', args.title);
  el.setAttribute('description', args.description);
  el.setAttribute('icon', args.icon);
  el.setAttribute('variant', args.variant);
  el.setAttribute('layout', args.layout);
  setFlag(el, 'dismissible', args.dismissible);
  el.style.width = '100%';
  if (withActions) el.append(ctaButton('Upgrade'), ctaButton('Learn more', 'secondary'));
  return el;
};

const log = (host: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-dismiss: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-dismiss', (event) => {
    const detail = (event as CustomEvent<{ variant: string }>).detail;
    output.textContent = `fx-dismiss: { variant: "${detail.variant}" }`;
  });

  return output;
};

const meta = {
  title: 'Organisms/InlineCta',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    const cta = create(args);
    wrapper.append(cta, log(cta));
    return wrapper;
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    icon: { control: 'text' },
    variant: { control: 'inline-radio', options: ['default', 'accent', 'subtle'] },
    layout: { control: 'inline-radio', options: ['horizontal', 'stacked'] },
    dismissible: { control: 'boolean' },
  },
  args: {
    title: 'Unlock AI-assisted reviews',
    description: 'Let Mason summarise threads, flag risky diffs, and draft release notes automatically.',
    icon: 'sparkles',
    variant: 'default',
    layout: 'horizontal',
    dismissible: true,
  },
} satisfies Meta<InlineCtaArgs>;

export default meta;
type Story = StoryObj<InlineCtaArgs>;

export const Default: Story = {};

export const Accent: Story = {
  args: { variant: 'accent', title: 'Upgrade to Team', description: 'Shared workspaces, audit logs, and unlimited history.' },
};

export const Subtle: Story = {
  args: { variant: 'subtle', title: 'Enable two-factor auth', description: 'Add a second factor to keep your workspace secure.' },
};

export const Stacked: Story = {
  args: { layout: 'stacked', variant: 'accent' },
};

export const Dismissible: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(caption('click × · collapses smoothly then emits fx-dismiss'));
    const cta = create({
      title: 'Install the desktop app',
      description: 'Get native notifications and a faster composer.',
      icon: 'download',
      variant: 'default',
      layout: 'horizontal',
      dismissible: true,
    });
    wrapper.append(cta, log(cta));
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.display = 'flex';
      box.style.flexDirection = 'column';
      box.style.gap = '14px';
      box.style.width = '100%';
      box.append(
        create({
          title: 'Unlock AI-assisted reviews',
          description: 'Let Mason summarise threads and flag risky diffs.',
          icon: 'sparkles',
          variant: 'default',
          layout: 'horizontal',
          dismissible: false,
        }),
        create({
          title: 'Upgrade to Team',
          description: 'Shared workspaces and unlimited history.',
          icon: 'users',
          variant: 'accent',
          layout: 'horizontal',
          dismissible: false,
        }),
      );
      return box;
    }),
};
