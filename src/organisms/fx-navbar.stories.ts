import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import type { FxNavbar } from './fx-navbar';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface NavbarArgs {
  sticky: boolean;
  bordered: boolean;
  blur: boolean;
  brandLabel: string;
  mobileBreakpoint: number;
}

const ITEMS = [
  { id: 'overview', label: 'Overview', href: '#overview', active: true },
  { id: 'metrics', label: 'Metrics', href: '#metrics' },
  { id: 'deploys', label: 'Deploys', href: '#deploys', badge: '3' },
  { id: 'settings', label: 'Settings', href: '#settings' },
];

const makeBrand = (): HTMLElement => {
  const brand = document.createElement('span');
  brand.slot = 'brand';
  brand.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:var(--fx-text-md);';
  const mark = document.createElement('fx-icon');
  mark.setAttribute('name', 'sparkles');
  mark.setAttribute('size', 'md');
  brand.append(mark, document.createTextNode('Mason'));
  return brand;
};

const makeActions = (): HTMLElement => {
  const actions = document.createElement('div');
  actions.slot = 'actions';
  actions.style.cssText = 'display:flex;align-items:center;gap:6px;';
  const search = document.createElement('fx-icon-button');
  search.setAttribute('label', 'Search');
  search.setAttribute('variant', 'ghost');
  search.innerHTML = '<fx-icon name="search" size="md"></fx-icon>';
  const avatar = document.createElement('fx-avatar');
  avatar.setAttribute('name', 'Ada Lovelace');
  avatar.setAttribute('size', 'sm');
  actions.append(search, avatar);
  return actions;
};

const makeFooter = (): HTMLElement => {
  const footer = document.createElement('fx-button');
  footer.slot = 'mobile-footer';
  footer.setAttribute('variant', 'primary');
  footer.textContent = 'Sign in';
  return footer;
};

const buildNavbar = (args: NavbarArgs): FxNavbar => {
  const navbar = document.createElement('fx-navbar') as FxNavbar;
  navbar.setAttribute('items', JSON.stringify(ITEMS));
  navbar.setAttribute('mobile-breakpoint', String(args.mobileBreakpoint));
  if (args.brandLabel) navbar.setAttribute('brand-label', args.brandLabel);
  if (!args.sticky) navbar.setAttribute('sticky', 'false');
  if (!args.bordered) navbar.setAttribute('bordered', 'false');
  if (!args.blur) navbar.setAttribute('blur', 'false');
  if (args.brandLabel === '') navbar.append(makeBrand());
  navbar.append(makeActions(), makeFooter());
  return navbar;
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-navigate: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  host.addEventListener('fx-navigate', (event) => {
    const detail = (event as CustomEvent<{ id: string }>).detail;
    output.textContent = `fx-navigate: { id: "${detail.id}" }`;
  });
  return output;
};

const meta = {
  title: 'Organisms/Navbar',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    const navbar = buildNavbar(args);
    wrapper.append(
      caption('items JSON · brand + actions slots · scroll intensifies backdrop'),
      navbar,
      attachLog(navbar),
    );
    return wrapper;
  },
  argTypes: {
    sticky: { control: 'boolean' },
    bordered: { control: 'boolean' },
    blur: { control: 'boolean' },
    brandLabel: { control: 'text' },
    mobileBreakpoint: { control: 'number' },
  },
  args: {
    sticky: true,
    bordered: true,
    blur: true,
    brandLabel: '',
    mobileBreakpoint: 768,
  },
} satisfies Meta<NavbarArgs>;

export default meta;
type Story = StoryObj<NavbarArgs>;

export const Default: Story = {};

export const BrandLabel: Story = {
  args: { brandLabel: 'Mason' },
};

export const Scrolled: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    const navbar = buildNavbar(args);
    navbar.setAttribute('scrolled', '');
    wrapper.append(
      caption('scrolled attribute · intensified blur + border-strong'),
      navbar,
      attachLog(navbar),
    );
    return wrapper;
  },
};

export const ResponsiveCollapse: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    const navbar = buildNavbar({ ...args, mobileBreakpoint: 420 });
    const framed = document.createElement('div');
    framed.style.cssText = 'width:390px;max-width:100%;border:1px dashed var(--fx-border-strong);border-radius:12px;overflow:hidden;';
    framed.append(buildNavbar({ ...args, mobileBreakpoint: 420 }));
    wrapper.append(
      caption('narrow viewport (390px) · links collapse into drawer trigger'),
      navbar,
      framed,
      attachLog(navbar),
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const holder = document.createElement('div');
      holder.style.width = '100%';
      holder.append(buildNavbar({ sticky: false, bordered: true, blur: true, brandLabel: 'Mason', mobileBreakpoint: 768 }));
      return holder;
    }),
};

export const MobileAppHeader: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';

    const log = document.createElement('p');
    log.textContent = 'fx-back: —';
    log.style.margin = '0';
    log.style.fontFamily = 'var(--fx-font-mono)';
    log.style.fontSize = '0.6875rem';
    log.style.color = 'var(--fx-ink-muted)';

    let backCount = 0;

    const matrix = themeMatrix(() => {
      const frame = document.createElement('div');
      frame.style.cssText =
        'width:390px;max-width:100%;border:1px solid var(--fx-border-strong);border-radius:14px;overflow:hidden;background:var(--fx-surface);';

      const navbar = document.createElement('fx-navbar') as FxNavbar;
      navbar.setAttribute('back-button', '');
      navbar.setAttribute('back-label', 'Go back');
      navbar.setAttribute('page-title', 'Deployment Pipeline & Rollback Settings');
      navbar.setAttribute('safe-area', '');
      navbar.setAttribute('bordered', '');

      const actions = document.createElement('div');
      actions.slot = 'actions';
      actions.style.cssText = 'display:flex;align-items:center;gap:4px;';
      const more = document.createElement('fx-icon-button');
      more.setAttribute('label', 'More options');
      more.setAttribute('variant', 'ghost');
      const moreIcon = document.createElement('fx-icon');
      moreIcon.setAttribute('name', 'more-horizontal');
      moreIcon.setAttribute('size', 'md');
      more.append(moreIcon);
      actions.append(more);
      navbar.append(actions);

      navbar.addEventListener('fx-back', () => {
        backCount += 1;
        log.textContent = `fx-back: triggered (${backCount})`;
      });

      frame.append(navbar);
      return frame;
    });

    wrapper.append(
      caption('mobile app header · back-button (44x44) · page-title ellipsis · safe-area'),
      matrix,
      log,
    );
    return wrapper;
  },
};
