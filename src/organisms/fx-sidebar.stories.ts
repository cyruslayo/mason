import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4a';
import type { FxSidebar } from './fx-sidebar';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface SidebarArgs {
  collapsed: boolean;
  collapsible: boolean;
  width: string;
  collapsedWidth: string;
  active: string;
}

const ITEMS = [
  { id: 'home', label: 'Home', icon: 'home', href: '#home' },
  {
    id: 'projects',
    label: 'Projects',
    icon: 'folder',
    badge: '12',
    children: [
      { id: 'project-active', label: 'Active', href: '#active' },
      { id: 'project-archived', label: 'Archived', href: '#archived' },
    ],
  },
  {
    id: 'workspace',
    label: 'Workspace',
    icon: 'users',
    children: [
      { id: 'members', label: 'Members', href: '#members' },
      { id: 'roles', label: 'Roles & permissions', href: '#roles' },
      { id: 'billing', label: 'Billing', href: '#billing' },
    ],
  },
  { id: 'analytics', label: 'Analytics', icon: 'sparkles', href: '#analytics' },
  { id: 'settings', label: 'Settings', icon: 'settings', href: '#settings' },
];

const makeHeader = (): HTMLElement => {
  const header = document.createElement('div');
  header.slot = 'header';
  header.style.cssText =
    'display:flex;align-items:center;gap:8px;font-weight:600;font-size:var(--fx-text-sm);white-space:nowrap;overflow:hidden;';
  const mark = document.createElement('fx-icon');
  mark.setAttribute('name', 'terminal');
  mark.setAttribute('size', 'md');
  header.append(mark, document.createTextNode('Acme Inc.'));
  return header;
};

const makeFooter = (): HTMLElement => {
  const footer = document.createElement('div');
  footer.slot = 'footer';
  footer.style.cssText = 'display:flex;align-items:center;gap:8px;';
  const avatar = document.createElement('fx-avatar');
  avatar.setAttribute('name', 'Ada Lovelace');
  avatar.setAttribute('size', 'sm');
  footer.append(avatar);
  return footer;
};

const buildSidebar = (args: SidebarArgs): FxSidebar => {
  const sidebar = document.createElement('fx-sidebar') as FxSidebar;
  sidebar.setAttribute('items', JSON.stringify(ITEMS));
  sidebar.setAttribute('width', args.width);
  sidebar.setAttribute('collapsed-width', args.collapsedWidth);
  if (args.active) sidebar.setAttribute('active', args.active);
  if (args.collapsed) sidebar.setAttribute('collapsed', '');
  if (!args.collapsible) sidebar.setAttribute('collapsible', 'false');
  sidebar.append(makeHeader(), makeFooter());
  sidebar.style.height = '420px';
  return sidebar;
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-collapse / fx-navigate: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  host.addEventListener('fx-collapse', (event) => {
    const detail = (event as CustomEvent<{ collapsed: boolean }>).detail;
    output.textContent = `fx-collapse: { collapsed: ${detail.collapsed} }`;
  });
  host.addEventListener('fx-navigate', (event) => {
    const detail = (event as CustomEvent<{ id: string }>).detail;
    output.textContent = `fx-navigate: { id: "${detail.id}" }`;
  });
  return output;
};

const meta = {
  title: 'Organisms/Sidebar',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '12px' });
    const sidebar = buildSidebar(args);
    wrapper.append(
      caption('nested groups · collapses 248px ↔ 64px · tooltips while collapsed'),
      sidebar,
      attachLog(sidebar),
    );
    return wrapper;
  },
  argTypes: {
    collapsed: { control: 'boolean' },
    collapsible: { control: 'boolean' },
    width: { control: 'text' },
    collapsedWidth: { control: 'text' },
    active: { control: 'text' },
  },
  args: {
    collapsed: false,
    collapsible: true,
    width: '248px',
    collapsedWidth: '64px',
    active: 'members',
  },
} satisfies Meta<SidebarArgs>;

export default meta;
type Story = StoryObj<SidebarArgs>;

export const Default: Story = {};

export const Collapsed: Story = {
  args: { collapsed: true },
};

export const NestedExpanded: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '12px' });
    const sidebar = buildSidebar({ ...args, active: 'settings' });
    wrapper.append(
      caption('active nested child opens its group · inline pill indicator'),
      sidebar,
      attachLog(sidebar),
    );
    // Open both groups to showcase the nested styling.
    queueMicrotask(() => {
      const buttons = sidebar.shadowRoot?.querySelectorAll<HTMLElement>('.row[aria-expanded]');
      buttons?.forEach((button) => button.click());
    });
    return wrapper;
  },
};

export const CollapseDemo: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '12px' });
    const sidebar = buildSidebar(args);
    const toggle = document.createElement('fx-button');
    toggle.textContent = 'Toggle collapse';
    toggle.setAttribute('size', 'sm');
    toggle.setAttribute('variant', 'secondary');
    toggle.addEventListener('click', () => sidebar.toggleCollapse());
    wrapper.append(
      caption('toggleCollapse() · width spring · focused item stays mounted'),
      toggle,
      sidebar,
      attachLog(sidebar),
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const holder = document.createElement('div');
      holder.style.height = '380px';
      holder.append(buildSidebar({ collapsed: false, collapsible: false, width: '248px', collapsedWidth: '64px', active: 'home' }));
      return holder;
    }),
};
