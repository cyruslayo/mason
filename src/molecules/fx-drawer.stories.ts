import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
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
  drawer.setAttribute('heading', args.title);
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

export const MultiDetent: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.boxSizing = 'border-box';
    const { wrap, drawer } = createPanel({
      title: 'Explore places',
      side: 'bottom',
      size: 'md',
      dismissible: true,
    });
    drawer.setAttribute('detents', '0.35,0.65,0.92');
    drawer.setAttribute('active-detent', '0');

    const controls = document.createElement('div');
    controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;';
    ['Peek (35%)', 'Half (65%)', 'Full (92%)'].forEach((label, idx) => {
      const btn = makeButton(label);
      btn.addEventListener('click', () => {
        if (!drawer.isOpen) drawer.show();
        drawer.snapToDetent(idx);
      });
      controls.append(btn);
    });
    drawer.prepend(controls);

    const log = document.createElement('p');
    log.textContent = 'fx-detent-change: —';
    log.style.cssText =
      'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';
    wrap.addEventListener('fx-detent-change', (event) => {
      const detail = (event as CustomEvent<{ index: number; detent: number }>).detail;
      log.textContent = `fx-detent-change: { index: ${detail.index}, detent: ${detail.detent} }`;
    });

    wrapper.append(
      caption('multi-detent bottom sheet · detents="0.35,0.65,0.92"'),
      wrap,
      log,
      attachLog(wrap),
    );
    return wrapper;
  },
};

export const NonModalPeek: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.boxSizing = 'border-box';
    let count = 0;

    const bgCard = document.createElement('div');
    bgCard.style.cssText =
      'display:flex;align-items:center;gap:12px;padding:16px;border-radius:var(--fx-radius-md);border:1px solid var(--fx-border);background:var(--fx-surface-elevated);';
    const bgBtn = makeButton('Background Action (Clicks: 0)');
    bgBtn.dataset.testid = 'bg-action';
    bgBtn.addEventListener('click', () => {
      count += 1;
      bgBtn.textContent = `Background Action (Clicks: ${count})`;
    });
    bgCard.append(bgBtn);

    const { wrap, drawer } = createPanel({
      title: 'Live map sheet',
      side: 'bottom',
      size: 'md',
      dismissible: true,
    });
    drawer.setAttribute('modal', 'false');
    drawer.setAttribute('detents', '0.32,0.72');
    drawer.setAttribute('active-detent', '0');

    wrapper.append(
      caption('non-modal peek · modal="false" keeps underlying canvas interactive'),
      bgCard,
      wrap,
      attachLog(wrap),
    );
    return wrapper;
  },
};
