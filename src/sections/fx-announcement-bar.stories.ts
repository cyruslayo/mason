import type { Meta, StoryObj } from '@storybook/html-vite';

import '../sections/batch-5a';
import type { FxAnnouncementBar } from '../sections/fx-announcement-bar';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface AnnouncementArgs {
  variant: 'darkroom' | 'accent' | 'subtle';
  badge: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  dismissible: boolean;
}

const buildBar = (args: AnnouncementArgs): FxAnnouncementBar => {
  const bar = document.createElement('fx-announcement-bar') as FxAnnouncementBar;
  bar.setAttribute('variant', args.variant);
  bar.setAttribute('message', args.message);
  bar.setAttribute('cta-label', args.ctaLabel);
  bar.setAttribute('cta-href', args.ctaHref);
  if (args.badge) bar.setAttribute('badge', args.badge);
  if (!args.dismissible) bar.setAttribute('dismissible', 'false');
  return bar;
};

const attachLog = (host: HTMLElement): HTMLElement => {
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

const frame = (): HTMLDivElement => {
  const box = document.createElement('div');
  box.style.cssText =
    'display:block;width:100%;max-width:820px;border:1px dashed var(--fx-border-strong);border-radius:12px;overflow:hidden;';
  return box;
};

const meta = {
  title: 'Sections/Announcement Bar',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    const box = frame();
    const bar = buildBar(args);
    box.append(bar);
    wrapper.append(
      caption('dismissible top release banner · fx-close-button collapses height + opacity'),
      box,
      attachLog(bar),
    );
    return wrapper;
  },
  argTypes: {
    variant: { control: 'select', options: ['darkroom', 'accent', 'subtle'] },
    badge: { control: 'text' },
    message: { control: 'text' },
    ctaLabel: { control: 'text' },
    ctaHref: { control: 'text' },
    dismissible: { control: 'boolean' },
  },
  args: {
    variant: 'darkroom',
    badge: 'v0.5',
    message: 'Phase 5 sections are here — hero, menus, footers and error pages.',
    ctaLabel: 'Read the changelog',
    ctaHref: '#changelog',
    dismissible: true,
  },
} satisfies Meta<AnnouncementArgs>;

export default meta;
type Story = StoryObj<AnnouncementArgs>;

export const Default: Story = {};

export const Accent: Story = {
  args: { variant: 'accent', badge: 'NEW' },
};

export const Subtle: Story = {
  args: { variant: 'subtle', badge: '' },
};

export const NotDismissible: Story = {
  args: { dismissible: false, ctaLabel: '', badge: 'BETA' },
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    const box = frame();
    const bar = buildBar(args);
    box.append(bar);
    wrapper.append(
      caption('dismissible="false" · no close button · fx-dismiss never fires'),
      box,
      attachLog(bar),
    );
    return wrapper;
  },
};

export const Persisted: Story = {
  args: { badge: 'PERSISTED' },
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    const box = frame();
    const bar = buildBar(args);
    bar.setAttribute('storage-key', 'fx-announcement-demo');
    box.append(bar);
    const reload = document.createElement('button');
    reload.textContent = 'Reset dismissal (reload)';
    reload.style.cssText =
      'align-self:flex-start;height:30px;padding:0 12px;border-radius:8px;border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:0.75rem;cursor:pointer;';
    reload.addEventListener('click', () => {
      try {
        window.localStorage.removeItem('fx-announcement-demo');
      } catch {
        // ignore
      }
      window.location.reload();
    });
    wrapper.append(
      caption('storage-key · dismissed state persists in localStorage'),
      box,
      reload,
      attachLog(bar),
    );
    return wrapper;
  },
};

export const CustomSlot: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    const box = frame();
    const bar = document.createElement('fx-announcement-bar') as FxAnnouncementBar;
    bar.setAttribute('variant', 'accent');
    bar.setAttribute('badge', 'LIVE');
    const strong = document.createElement('strong');
    strong.textContent = 'Keynote is live now — ';
    const rest = document.createTextNode('join the watch party.');
    bar.append(strong, rest);
    const action = document.createElement('fx-button');
    action.slot = 'action';
    action.setAttribute('variant', 'primary');
    action.setAttribute('size', 'sm');
    action.textContent = 'Watch';
    bar.append(action);
    box.append(bar);
    wrapper.append(caption('default slot overrides message · action slot overrides CTA'), box, attachLog(bar));
    return wrapper;
  },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix((theme) => {
      const holder = document.createElement('div');
      holder.style.width = '100%';
      const box = document.createElement('div');
      box.style.cssText =
        'width:100%;border:1px solid var(--fx-border);border-radius:10px;overflow:hidden;';
      const bar = buildBar(args);
      bar.dataset.theme = theme;
      box.append(bar);
      holder.append(box);
      return holder;
    }),
};
