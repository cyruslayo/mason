import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch7B } from './batch-7b';

registerBatch7B();
import type { FxListItem } from './fx-list-item';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface ListArgs {
  variant: 'inset' | 'plain' | 'bordered';
  header: string;
  footer: string;
  interactive: boolean;
}

const makeItem = (opts: {
  heading: string;
  description?: string;
  value?: string;
  icon?: string;
  chevron?: boolean;
  interactive?: boolean;
  destructive?: boolean;
  disabled?: boolean;
}): FxListItem => {
  const item = document.createElement('fx-list-item') as FxListItem;
  item.setAttribute('heading', opts.heading);
  if (opts.description) item.setAttribute('description', opts.description);
  if (opts.value) item.setAttribute('value', opts.value);
  if (opts.icon) item.setAttribute('icon', opts.icon);
  if (opts.chevron) item.setAttribute('chevron', '');
  if (opts.interactive) item.setAttribute('interactive', '');
  if (opts.destructive) item.setAttribute('destructive', '');
  if (opts.disabled) item.setAttribute('disabled', '');
  return item;
};

const meta = {
  title: 'Molecules/List',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    const list = document.createElement('fx-list');
    list.setAttribute('variant', args.variant);
    if (args.header) list.setAttribute('header', args.header);
    if (args.footer) list.setAttribute('footer', args.footer);
    if (args.interactive) list.setAttribute('interactive', '');

    list.append(
      makeItem({
        heading: 'Notifications',
        description: 'Push alerts and digest schedule',
        icon: 'bell',
        value: 'On',
        chevron: true,
        interactive: args.interactive,
      }),
      makeItem({
        heading: 'Security',
        description: 'Passkeys and two-factor auth',
        icon: 'lock',
        chevron: true,
        interactive: args.interactive,
      }),
      makeItem({
        heading: 'Sign out',
        icon: 'close',
        destructive: true,
        interactive: args.interactive,
      }),
    );

    const log = document.createElement('p');
    log.textContent = 'fx-select: —';
    log.style.cssText =
      'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';
    list.addEventListener('fx-select', (e) => {
      const detail = (e as CustomEvent<{ value: string; heading: string }>).detail;
      log.textContent = `fx-select: { heading: "${detail.heading}", value: "${detail.value}" }`;
    });

    wrapper.append(
      caption('mobile & settings list · >=44px rows · roving arrow keys'),
      list,
      log,
    );
    return wrapper;
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['inset', 'plain', 'bordered'] },
    header: { control: 'text' },
    footer: { control: 'text' },
    interactive: { control: 'boolean' },
  },
  args: {
    variant: 'inset',
    header: 'Account',
    footer: 'Changes sync across your devices automatically.',
    interactive: true,
  },
} satisfies Meta<ListArgs>;

export default meta;
type Story = StoryObj<ListArgs>;

export const SettingsList: Story = {};

export const InteractiveRoving: Story = {
  args: {
    variant: 'inset',
    header: 'Keyboard Roving Focus',
    footer: 'Focus a row and press ArrowDown / ArrowUp / Home / End / Enter.',
    interactive: true,
  },
};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    (['inset', 'bordered', 'plain'] as const).forEach((variant) => {
      const list = document.createElement('fx-list');
      list.setAttribute('variant', variant);
      list.setAttribute('header', `${variant} variant`);
      list.append(
        makeItem({ heading: 'General', icon: 'settings', chevron: true, interactive: true }),
        makeItem({ heading: 'Storage', value: '12.4 GB', chevron: true, interactive: true }),
      );
      wrapper.append(list);
    });
    return wrapper;
  },
};

export const RichSlots: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    const list = document.createElement('fx-list');
    list.setAttribute('header', 'Team & Preferences');

    const row1 = makeItem({
      heading: 'Elena Vance',
      description: 'Staff Systems Engineer',
      interactive: true,
    });
    const avatar = document.createElement('fx-avatar');
    avatar.setAttribute('slot', 'leading');
    avatar.setAttribute('initials', 'EV');
    avatar.setAttribute('size', 'sm');
    const badge = document.createElement('fx-badge');
    badge.setAttribute('slot', 'trailing');
    badge.setAttribute('tone', 'accent');
    badge.textContent = 'Admin';
    row1.append(avatar, badge);

    const row2 = makeItem({
      heading: 'Haptic feedback',
      description: 'Subtle tactile ticks on gestures',
      icon: 'sliders',
    });
    const toggle = document.createElement('fx-toggle');
    toggle.setAttribute('slot', 'trailing');
    toggle.setAttribute('checked', '');
    toggle.setAttribute('aria-label', 'Toggle haptic feedback');
    row2.append(toggle);

    list.append(row1, row2);
    wrapper.append(caption('slotted leading avatar, trailing badge & toggle'), list);
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const list = document.createElement('fx-list');
      list.setAttribute('header', 'Preferences');
      list.setAttribute('interactive', '');
      list.append(
        makeItem({ heading: 'Profile', icon: 'user', chevron: true, interactive: true }),
        makeItem({ heading: 'Delete workspace', icon: 'trash', destructive: true, interactive: true }),
      );
      return list;
    }),
};
