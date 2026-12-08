import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerAll } from '../index';
import type { FxActionSheet } from '../molecules/fx-action-sheet';
import type { FxDrawer } from '../molecules/fx-drawer';
import type { FxPullToRefresh } from '../molecules/fx-pull-to-refresh';
import type { FxAppShell } from './fx-app-shell';
import type { FxBottomNav } from './fx-bottom-nav';
import type { FxFab } from '../atoms/fx-fab';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

registerAll();

const buildMobileShowcase = (viewport: 'mobile' | 'desktop'): HTMLElement => {
  const frame = document.createElement('div');
  frame.style.cssText =
    viewport === 'mobile'
      ? 'position:relative;width:390px;max-width:100%;height:760px;border:1px solid var(--fx-border);border-radius:var(--fx-radius-lg);overflow:hidden;background:var(--fx-surface);'
      : 'position:relative;width:100%;max-width:1280px;height:720px;border:1px solid var(--fx-border);border-radius:var(--fx-radius-lg);overflow:hidden;background:var(--fx-surface);';

  const shell = document.createElement('fx-app-shell') as FxAppShell;
  shell.setAttribute('show-bottom-nav', viewport === 'mobile' ? 'always' : 'mobile');
  shell.style.height = '100%';

  const navbar = document.createElement('fx-navbar');
  navbar.setAttribute('slot', 'header');
  navbar.setAttribute('page-title', 'Mason Mobile');
  navbar.setAttribute('back-button', '');
  navbar.setAttribute('bordered', '');

  const sidebar = document.createElement('fx-sidebar');
  sidebar.setAttribute('slot', 'sidebar');
  sidebar.setAttribute('active', 'inbox');
  sidebar.setAttribute(
    'items',
    JSON.stringify([
      { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: '3' },
      { id: 'activity', label: 'Activity', icon: 'activity' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ]),
  );

  const ptr = document.createElement('fx-pull-to-refresh') as FxPullToRefresh;
  ptr.style.height = '100%';
  ptr.addEventListener('fx-refresh', () => {
    setTimeout(() => ptr.complete(), 600);
  });

  const body = document.createElement('div');
  body.style.cssText = 'display:flex;flex-direction:column;gap:16px;padding:16px;';

  const carousel = document.createElement('fx-carousel');
  carousel.setAttribute('per-view', '1');
  carousel.setAttribute('gap', '12');
  carousel.setAttribute('show-dots', '');
  carousel.setAttribute('show-arrows', '');

  for (const [title, metric] of [
    ['v1.2.0 Release', '117 Tags Ready'],
    ['mason/mobile', 'Tree-Shaken Slice'],
    ['A2UI Mobile Pack', '17 Schema Primitives'],
  ]) {
    const slide = document.createElement('fx-card');
    slide.setAttribute('padding', 'md');
    const h = document.createElement('strong');
    h.textContent = title;
    const p = document.createElement('p');
    p.style.cssText = 'margin:4px 0 0;color:var(--fx-ink-muted);font-size:0.875rem;';
    p.textContent = metric;
    slide.append(h, p);
    carousel.append(slide);
  }

  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';

  const sheetBtn = document.createElement('fx-button');
  sheetBtn.setAttribute('size', 'sm');
  sheetBtn.setAttribute('variant', 'secondary');
  sheetBtn.textContent = 'Open Action Sheet';

  const drawerBtn = document.createElement('fx-button');
  drawerBtn.setAttribute('size', 'sm');
  drawerBtn.setAttribute('variant', 'primary');
  drawerBtn.textContent = 'Open Detent Drawer';

  controls.append(sheetBtn, drawerBtn);

  const list = document.createElement('fx-list');
  list.setAttribute('variant', 'inset');
  list.setAttribute('interactive', '');

  for (const [id, heading, desc] of [
    ['item-1', 'Swipeable Thread', 'Drag left to archive or delete'],
    ['item-2', 'Pull to Refresh', 'Pull down to simulate feed sync'],
    ['item-3', 'Multi-Detent Sheet', 'Drag handle between 30%, 60%, 90%'],
  ]) {
    const row = document.createElement('fx-swipe-row');
    row.setAttribute(
      'trailing',
      JSON.stringify([
        { id: 'archive', label: 'Archive', icon: 'folder', variant: 'neutral' },
        { id: 'delete', label: 'Delete', icon: 'trash', variant: 'danger' },
      ]),
    );
    const item = document.createElement('fx-list-item');
    item.setAttribute('value', id);
    item.setAttribute('heading', heading);
    item.setAttribute('description', desc);
    item.setAttribute('icon', 'sparkles');
    item.setAttribute('chevron', '');
    item.setAttribute('interactive', '');
    row.append(item);
    list.append(row);
  }

  const sheet = document.createElement('fx-action-sheet') as FxActionSheet;
  sheet.setAttribute('heading', 'Message Actions');
  sheet.setAttribute('description', 'Choose an action for this thread');
  sheet.setAttribute(
    'actions',
    JSON.stringify([
      { id: 'share', label: 'Share Link', icon: 'share' },
      { id: 'mute', label: 'Mute Notifications', icon: 'bell-off' },
      { id: 'delete', label: 'Delete Thread', icon: 'trash', destructive: true },
    ]),
  );
  sheetBtn.addEventListener('click', () => sheet.setAttribute('open', ''));

  const drawer = document.createElement('fx-drawer') as FxDrawer;
  drawer.setAttribute('side', 'bottom');
  drawer.setAttribute('detents', '0.3,0.6,0.9');
  drawer.setAttribute('detent', '1');
  drawer.setAttribute('heading', 'Thread Inspector');
  const drawerBody = document.createElement('p');
  drawerBody.style.margin = '0';
  drawerBody.textContent = 'Drag the handle to snap across 30%, 60%, and 90% detents.';
  drawer.append(drawerBody);
  drawerBtn.addEventListener('click', () => drawer.setAttribute('open', ''));

  const bottomNav = document.createElement('fx-bottom-nav') as FxBottomNav;
  bottomNav.setAttribute('slot', 'bottom-nav');
  bottomNav.setAttribute('value', 'inbox');
  bottomNav.setAttribute(
    'items',
    JSON.stringify([
      { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 3 },
      { id: 'explore', label: 'Explore', icon: 'compass' },
      { id: 'alerts', label: 'Alerts', icon: 'bell', dot: true },
      { id: 'profile', label: 'Profile', icon: 'user' },
    ]),
  );

  const fab = document.createElement('fx-fab') as FxFab;
  fab.setAttribute('icon', 'plus');
  fab.setAttribute('label', 'Compose');
  fab.setAttribute(
    'actions',
    JSON.stringify([
      { id: 'note', label: 'New Note', icon: 'edit' },
      { id: 'task', label: 'New Task', icon: 'check-square' },
    ]),
  );
  fab.style.position = 'absolute';
  fab.style.bottom = '76px';
  fab.style.right = '16px';

  body.append(carousel, controls, list);
  ptr.append(body);
  shell.append(navbar, sidebar, ptr, bottomNav);
  frame.append(shell, fab, sheet, drawer);
  return frame;
};

const meta: Meta = {
  title: 'Organisms/Mobile App Showcase',
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

export const MobileFrame: Story = {
  render: () => {
    const s = stage({ align: 'stretch', gap: '16px' });
    s.style.maxWidth = '100%';
    s.append(
      caption('390×844 Mobile Frame · Batch 7A + Batch 7B in Light & Dark'),
      themeMatrix(() => buildMobileShowcase('mobile')),
    );
    return s;
  },
};

export const DesktopFrame: Story = {
  render: () => {
    const s = stage({ align: 'stretch', gap: '16px' });
    s.style.maxWidth = '100%';
    s.append(
      caption('1280×800 Desktop Adaptive Frame · Batch 7A + Batch 7B in Light & Dark'),
      themeMatrix(() => buildMobileShowcase('desktop')),
    );
    return s;
  },
};
