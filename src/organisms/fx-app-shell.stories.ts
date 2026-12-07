import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch7A } from './batch-7a';
import type { FxAppShell } from './fx-app-shell';
import type { BottomNavItem, FxBottomNav } from './fx-bottom-nav';
import type { FabAction, FxFab } from '../atoms/fx-fab';
import type { FxNavbar } from './fx-navbar';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

registerBatch7A();

interface AppShellArgs {
  breakpoint: number;
  sidebarCollapsed: boolean;
  inspectorOpen: boolean;
}

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'projects', label: 'Projects', icon: 'folder', badge: '4' },
  { id: 'deploys', label: 'Deployments', icon: 'terminal' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const BOTTOM_ITEMS: BottomNavItem[] = [
  { id: 'overview', label: 'Home', icon: 'home' },
  { id: 'projects', label: 'Projects', icon: 'folder', badge: '4' },
  { id: 'deploys', label: 'Deploys', icon: 'terminal' },
  { id: 'alerts', label: 'Alerts', icon: 'bell', dot: true },
];

const FAB_ACTIONS: FabAction[] = [
  { id: 'deploy', label: 'New deploy', icon: 'upload' },
  { id: 'branch', label: 'New branch', icon: 'code' },
];

const buildComposedShell = (options: {
  width: string;
  height: string;
  mobileHeader?: boolean;
  breakpoint?: number;
}): { shell: FxAppShell; container: HTMLDivElement } => {
  const container = document.createElement('div');
  container.style.cssText = `box-sizing:border-box;width:${options.width};max-width:100%;height:${options.height};border:1px solid var(--fx-border-strong);border-radius:16px;overflow:hidden;background:var(--fx-surface);`;

  const shell = document.createElement('fx-app-shell') as FxAppShell;
  shell.setAttribute('breakpoint', String(options.breakpoint ?? 900));

  const navbar = document.createElement('fx-navbar') as FxNavbar;
  navbar.slot = 'header';
  navbar.setAttribute('bordered', '');
  if (options.mobileHeader) {
    navbar.setAttribute('back-button', '');
    navbar.setAttribute('page-title', 'Projects');
    navbar.setAttribute('safe-area', '');
  } else {
    navbar.setAttribute('brand-label', 'Mason Studio');
  }

  const actions = document.createElement('div');
  actions.slot = 'actions';
  actions.style.cssText = 'display:flex;align-items:center;gap:4px;';

  const menuBtn = document.createElement('fx-icon-button');
  menuBtn.setAttribute('label', 'Toggle navigation');
  menuBtn.setAttribute('variant', 'ghost');
  const menuIcon = document.createElement('fx-icon');
  menuIcon.setAttribute('name', 'panel-left');
  menuIcon.setAttribute('size', 'md');
  menuBtn.append(menuIcon);
  menuBtn.addEventListener('click', () => {
    if (shell.mode === 'mobile') {
      if (shell.mobileNavOpen) shell.closeMobileNav();
      else shell.openMobileNav();
    } else {
      shell.toggleSidebar();
    }
  });
  actions.append(menuBtn);
  navbar.append(actions);

  const sidebar = document.createElement('fx-sidebar');
  sidebar.slot = 'sidebar';
  sidebar.setAttribute('items', JSON.stringify(SIDEBAR_ITEMS));
  sidebar.setAttribute('active', 'projects');

  const main = document.createElement('div');
  main.style.cssText = 'padding:18px;display:flex;flex-direction:column;gap:12px;';

  const heading = document.createElement('h3');
  heading.textContent = 'Workspace Overview';
  heading.style.cssText = 'margin:0;font-size:1rem;font-weight:600;color:var(--fx-ink);';
  main.append(heading);

  for (let i = 1; i <= 4; i += 1) {
    const card = document.createElement('div');
    card.style.cssText =
      'padding:14px 16px;border-radius:12px;border:1px solid var(--fx-border);background:var(--fx-surface-elevated);display:flex;justify-content:space-between;align-items:center;';
    const title = document.createElement('span');
    title.textContent = `Service Pipeline #${i}`;
    title.style.cssText = 'font-size:0.875rem;font-weight:500;color:var(--fx-ink);';
    const meta = document.createElement('span');
    meta.textContent = 'Healthy · 12ms';
    meta.style.cssText = 'font-size:0.75rem;color:var(--fx-ink-muted);';
    card.append(title, meta);
    main.append(card);
  }

  const inspector = document.createElement('div');
  inspector.slot = 'inspector';
  inspector.style.cssText = 'padding:16px;display:flex;flex-direction:column;gap:8px;';
  const insTitle = document.createElement('strong');
  insTitle.textContent = 'Inspector';
  insTitle.style.cssText = 'font-size:0.875rem;color:var(--fx-ink);';
  const insBody = document.createElement('p');
  insBody.textContent = 'Adaptive desktop inspector panel.';
  insBody.style.cssText = 'margin:0;font-size:0.8125rem;color:var(--fx-ink-muted);';
  inspector.append(insTitle, insBody);

  const bottomNav = document.createElement('fx-bottom-nav') as FxBottomNav;
  bottomNav.slot = 'bottom-nav';
  bottomNav.items = BOTTOM_ITEMS;
  bottomNav.value = 'projects';

  const fab = document.createElement('fx-fab') as FxFab;
  fab.slot = 'fab';
  fab.setAttribute('icon', 'plus');
  fab.setAttribute('label', 'Create');
  fab.actions = FAB_ACTIONS;

  shell.append(navbar, sidebar, main, inspector, bottomNav, fab);
  container.append(shell);
  return { shell, container };
};

const meta = {
  title: 'Organisms/App Shell',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    const { shell, container } = buildComposedShell({
      width: '1280px',
      height: '560px',
      breakpoint: args.breakpoint,
    });
    shell.sidebarCollapsed = args.sidebarCollapsed;
    shell.inspectorOpen = args.inspectorOpen;

    wrapper.append(
      caption('desktop adaptive shell · sticky navbar · collapsible sidebar · inspector'),
      container,
    );
    return wrapper;
  },
  argTypes: {
    breakpoint: { control: 'number' },
    sidebarCollapsed: { control: 'boolean' },
    inspectorOpen: { control: 'boolean' },
  },
  args: {
    breakpoint: 900,
    sidebarCollapsed: false,
    inspectorOpen: false,
  },
} satisfies Meta<AppShellArgs>;

export default meta;
type Story = StoryObj<AppShellArgs>;

export const DesktopFrame: Story = {};

export const MobileFrame: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    wrapper.style.boxSizing = 'border-box';
    wrapper.style.padding = '0';
    wrapper.style.maxWidth = '390px';
    const { container } = buildComposedShell({
      width: '100%',
      height: '680px',
      mobileHeader: true,
    });

    wrapper.append(
      caption('mobile 390px adaptive shell · slide-over sidebar · bottom nav · speed-dial fab'),
      container,
    );
    return wrapper;
  },
};

export const AdaptiveThemeMatrix: Story = {
  render: () =>
    themeMatrix(() => {
      const stack = document.createElement('div');
      stack.style.cssText = 'display:flex;flex-direction:column;gap:14px;width:100%;';
      const desktop = buildComposedShell({
        width: '100%',
        height: '320px',
        breakpoint: 520,
      });
      const mobile = buildComposedShell({
        width: '390px',
        height: '460px',
        mobileHeader: true,
      });
      stack.append(desktop.container, mobile.container);
      return stack;
    }),
};
