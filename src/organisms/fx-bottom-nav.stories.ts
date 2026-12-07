import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch7A } from './batch-7a';
import type { BottomNavItem, FxBottomNav } from './fx-bottom-nav';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

registerBatch7A();

interface BottomNavArgs {
  value: string;
  variant: 'bar' | 'floating';
  safeArea: boolean;
}

const DEFAULT_ITEMS: BottomNavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'search', label: 'Explore', icon: 'search' },
  { id: 'inbox', label: 'Inbox', icon: 'mail', badge: 4 },
  { id: 'alerts', label: 'Alerts', icon: 'bell', dot: true },
];

const FIVE_ITEMS: BottomNavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'projects', label: 'Projects', icon: 'folder', badge: '12' },
  { id: 'terminal', label: 'Console', icon: 'terminal', disabled: true },
  { id: 'activity', label: 'Activity', icon: 'bell', dot: true },
  { id: 'profile', label: 'Profile', icon: 'user' },
];

const makeFrame = (el: HTMLElement): HTMLDivElement => {
  const frame = document.createElement('div');
  frame.style.cssText =
    'width:390px;max-width:100%;border:1px solid var(--fx-border-strong);border-radius:16px;overflow:hidden;background:var(--fx-surface);';
  frame.append(el);
  return frame;
};

const attachLog = (nav: FxBottomNav): HTMLParagraphElement => {
  const output = document.createElement('p');
  output.textContent = `fx-change: { value: "${nav.value || 'home'}" }`;
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  nav.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    output.textContent = `fx-change: { value: "${detail.value}" }`;
  });
  return output;
};

const meta = {
  title: 'Organisms/Bottom Nav',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    const nav = document.createElement('fx-bottom-nav') as FxBottomNav;
    nav.items = DEFAULT_ITEMS;
    nav.value = args.value;
    nav.variant = args.variant;
    nav.safeArea = args.safeArea;

    wrapper.append(
      caption('thumb-zone navigation · tactile SpringValue pill · roving arrow keys'),
      makeFrame(nav),
      attachLog(nav),
    );
    return wrapper;
  },
  argTypes: {
    value: { control: 'select', options: ['home', 'search', 'inbox', 'alerts'] },
    variant: { control: 'select', options: ['bar', 'floating'] },
    safeArea: { control: 'boolean' },
  },
  args: {
    value: 'home',
    variant: 'bar',
    safeArea: true,
  },
} satisfies Meta<BottomNavArgs>;

export default meta;
type Story = StoryObj<BottomNavArgs>;

export const Default: Story = {};

export const Floating: Story = {
  args: {
    variant: 'floating',
    value: 'inbox',
  },
};

export const DisabledAndBadges: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    const nav = document.createElement('fx-bottom-nav') as FxBottomNav;
    nav.items = FIVE_ITEMS;
    nav.value = 'projects';

    wrapper.append(
      caption('5 destinations · count badge + status dot + disabled item skipped on keyboard'),
      makeFrame(nav),
      attachLog(nav),
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const nav = document.createElement('fx-bottom-nav') as FxBottomNav;
      nav.items = DEFAULT_ITEMS;
      nav.value = 'inbox';
      return makeFrame(nav);
    }),
};
