import type { Meta, StoryObj } from '@storybook/html-vite';

import '../sections/batch-5a';
import type { FxEditorialMenu } from '../sections/fx-editorial-menu';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface MenuArgs {
  brand: string;
  metaText: string;
}

const ITEMS = [
  { id: 'work', label: 'Work', number: '01', subtitle: 'Selected projects & case studies', href: '#work' },
  { id: 'studio', label: 'Studio', number: '02', subtitle: 'The people and the process', href: '#studio' },
  { id: 'journal', label: 'Journal', number: '03', subtitle: 'Notes on craft and motion', href: '#journal', tag: 'NEW' },
  { id: 'contact', label: 'Contact', number: '04', subtitle: 'Start a conversation' },
];

const SECONDARY = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'GitHub', href: 'https://github.com' },
  { label: 'Privacy', href: '#privacy' },
];

const buildTrigger = (label = 'Menu'): HTMLElement => {
  const button = document.createElement('button');
  button.slot = 'trigger';
  button.type = 'button';
  button.textContent = `${label}  ☰`;
  button.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 18px;border-radius:999px;border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:0.8125rem;font-weight:500;cursor:pointer;';
  return button;
};

const buildAside = (): HTMLElement => {
  const card = document.createElement('div');
  card.slot = 'aside';
  card.style.cssText =
    'display:flex;flex-direction:column;gap:10px;padding:22px;border-radius:14px;border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);';
  const eyebrow = document.createElement('span');
  eyebrow.textContent = 'FEATURED';
  eyebrow.style.cssText =
    'font:0.625rem var(--fx-font-mono);letter-spacing:0.1em;color:var(--fx-accent);';
  const title = document.createElement('h3');
  title.textContent = 'The Kinetic Index';
  title.style.cssText = 'margin:0;font-size:1.05rem;font-weight:600;color:var(--fx-ink);';
  const body = document.createElement('p');
  body.textContent = 'A living archive of the motion grammar behind every component.';
  body.style.cssText = 'margin:0;font-size:0.8125rem;line-height:1.5;color:var(--fx-ink-muted);';
  card.append(eyebrow, title, body);
  return card;
};

const buildMenu = (args: MenuArgs, withAside = false, withTrigger = false): FxEditorialMenu => {
  const menu = document.createElement('fx-editorial-menu') as FxEditorialMenu;
  menu.setAttribute('brand', args.brand);
  menu.setAttribute('meta-text', args.metaText);
  menu.setAttribute('items', JSON.stringify(ITEMS));
  menu.setAttribute('secondary-items', JSON.stringify(SECONDARY));
  if (withTrigger) menu.append(buildTrigger());
  if (withAside) menu.append(buildAside());
  return menu;
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-open / fx-navigate / fx-close: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  host.addEventListener('fx-open', () => {
    output.textContent = 'fx-open';
  });
  host.addEventListener('fx-navigate', (event) => {
    const detail = (event as CustomEvent<{ id: string }>).detail;
    output.textContent = `fx-navigate: { id: "${detail.id}" }`;
  });
  host.addEventListener('fx-close', (event) => {
    const detail = (event as CustomEvent<{ reason: string }>).detail;
    output.textContent = `fx-close: { reason: "${detail.reason}" }`;
  });
  return output;
};

const makeOpenButton = (label: string, onClick: () => void): HTMLElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 16px;border-radius:var(--fx-radius-pill);border:1px solid var(--fx-accent);background:color-mix(in srgb, var(--fx-accent) 14%, transparent);color:var(--fx-ink);font:inherit;font-size:0.8125rem;font-weight:500;cursor:pointer;';
  button.addEventListener('click', onClick);
  return button;
};

const meta = {
  title: 'Sections/Editorial Menu',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const menu = buildMenu(args, false, false);
    const open = makeOpenButton('Open menu', () => menu.show());
    wrapper.append(
      caption('full-screen <dialog> · ↑↓ navigate · ↵ select · Esc close'),
      open,
      menu,
      attachLog(menu),
    );
    return wrapper;
  },
  argTypes: {
    brand: { control: 'text' },
    metaText: { control: 'text' },
  },
  args: {
    brand: 'Mason Studio',
    metaText: 'Portland · 45.5°N',
  },
} satisfies Meta<MenuArgs>;

export default meta;
type Story = StoryObj<MenuArgs>;

export const Default: Story = {};

export const WithAside: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const menu = buildMenu(args, true, false);
    const open = makeOpenButton('Open menu (with aside)', () => menu.show());
    wrapper.append(
      caption('aside slot · featured preview card on wide viewports'),
      open,
      menu,
      attachLog(menu),
    );
    return wrapper;
  },
};

export const BuiltInTrigger: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const menu = buildMenu(args, true, true);
    wrapper.append(
      caption('trigger slot · click the pill to open the overlay'),
      menu,
      attachLog(menu),
    );
    return wrapper;
  },
};

export const KeyboardNav: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const menu = buildMenu(args, false, false);
    const open = makeOpenButton('Open & focus first link', () => menu.show());
    wrapper.append(
      caption('ArrowDown / ArrowUp / Home / End move focus · Enter selects'),
      open,
      menu,
      attachLog(menu),
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix((theme) => {
      const holder = document.createElement('div');
      holder.style.display = 'flex';
      holder.style.flexDirection = 'column';
      holder.style.gap = '8px';
      const menu = buildMenu(args, true, false);
      menu.dataset.theme = theme;
      const open = makeOpenButton('Open menu', () => menu.show());
      holder.append(open, menu);
      return holder;
    }),
};
