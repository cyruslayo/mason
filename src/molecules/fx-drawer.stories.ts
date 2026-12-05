import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3b';
import type { FxDrawer } from './fx-drawer';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

type DrawerSide = 'right' | 'left' | 'bottom';
type DrawerSize = 'sm' | 'md' | 'lg';

interface DrawerArgs {
  title: string;
  side: DrawerSide;
  size: DrawerSize;
  dismissible: boolean;
}

const makeButton = (label: string): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.style.cssText =
    'display:inline-flex;align-items:center;height:34px;padding:0 14px;border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;';
  return button;
};

const createPanel = (args: DrawerArgs): { wrap: HTMLElement; drawer: FxDrawer } => {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'flex-start';
  wrap.style.gap = '12px';

  const trigger = makeButton(`Open ${args.side} drawer`);

  const drawer = document.createElement('fx-drawer') as FxDrawer;
  drawer.setAttribute('title', args.title);
  drawer.setAttribute('side', args.side);
  drawer.setAttribute('size', args.size);
  if (!args.dismissible) drawer.setAttribute('dismissible', 'false');

  const intro = document.createElement('p');
  intro.style.margin = '0 0 12px';
  intro.textContent =
    args.side === 'bottom'
      ? 'Drag the handle down past 35% of the sheet, or flick, to dismiss. Release early and it springs back.'
      : 'Slide-over panel built on showModal(). Escape, the backdrop and the close button dismiss it.';

  drawer.append(intro);

  const list = document.createElement('ul');
  list.style.cssText = 'margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;';
  ['Filters', 'Sort order', 'Saved views'].forEach((label) => {
    const item = document.createElement('li');
    item.textContent = label;
    list.append(item);
  });
  drawer.append(list);

  const cancel = makeButton('Cancel');
  cancel.setAttribute('slot', 'footer');
  cancel.addEventListener('click', () => drawer.hide('cancel'));

  const apply = makeButton('Apply');
  apply.setAttribute('slot', 'footer');
  apply.addEventListener('click', () => drawer.hide('apply'));

  drawer.append(cancel, apply);
  trigger.addEventListener('click', () => drawer.show());

  wrap.append(trigger, drawer);
  return { wrap, drawer };
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-open / fx-close: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-open', () => {
    output.textContent = 'fx-open';
  });
  host.addEventListener('fx-close', (event) => {
    const detail = (event as CustomEvent<{ reason: string }>).detail;
    output.textContent = `fx-close: { reason: "${detail.reason}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Drawer',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const { wrap } = createPanel(args);
    wrapper.append(caption('showModal() · slide from edge · Escape closes'), wrap, attachLog(wrap));
    return wrapper;
  },
  argTypes: {
    title: { control: 'text' },
    side: { control: 'inline-radio', options: ['right', 'left', 'bottom'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    dismissible: { control: 'boolean' },
  },
  args: {
    title: 'Filters',
    side: 'right',
    size: 'md',
    dismissible: true,
  },
} satisfies Meta<DrawerArgs>;

export default meta;
type Story = StoryObj<DrawerArgs>;

export const Right: Story = {};

export const Left: Story = {
  args: { side: 'left', title: 'Navigation' },
};

export const BottomSheet: Story = {
  args: { side: 'bottom', title: 'Quick filters' },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const { wrap } = createPanel(args);
    wrapper.append(caption('bottom sheet · pointer drag-to-dismiss'), wrap, attachLog(wrap));
    return wrapper;
  },
};

export const Wide: Story = {
  args: { size: 'lg', title: 'Activity log' },
};

export const NonDismissible: Story = {
  args: {
    dismissible: false,
    title: 'Complete your profile',
    side: 'right',
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const { wrap } = createPanel({
        title: 'Themed drawer',
        side: 'right',
        size: 'md',
        dismissible: true,
      });
      return wrap;
    }),
};
