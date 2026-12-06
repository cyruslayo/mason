import type { Meta, StoryObj } from '@storybook/html-vite';

import '../sections/batch-5a';
import type { FxHero } from '../sections/fx-hero';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface HeroArgs {
  layout: 'centered' | 'split' | 'minimal';
  badge: string;
  badgeMessage: string;
  headline: string;
  subheadline: string;
  primaryLabel: string;
  secondaryLabel: string;
  parallax: boolean;
  gridBackdrop: boolean;
}

const buildHero = (args: HeroArgs): FxHero => {
  const hero = document.createElement('fx-hero') as FxHero;
  hero.setAttribute('layout', args.layout);
  hero.setAttribute('headline', args.headline);
  hero.setAttribute('subheadline', args.subheadline);
  hero.setAttribute('primary-label', args.primaryLabel);
  hero.setAttribute('primary-href', '#start');
  hero.setAttribute('secondary-label', args.secondaryLabel);
  hero.setAttribute('secondary-href', '#docs');
  if (args.badge) hero.setAttribute('badge', args.badge);
  if (args.badgeMessage) hero.setAttribute('badge-message', args.badgeMessage);
  if (args.parallax) hero.setAttribute('parallax', '');
  if (!args.gridBackdrop) hero.setAttribute('grid-backdrop', 'false');
  return hero;
};

const mediaCard = (): HTMLElement => {
  const card = document.createElement('div');
  card.slot = 'media';
  card.style.cssText =
    'display:flex;flex-direction:column;gap:10px;padding:20px;border-radius:14px;border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);box-shadow:var(--fx-shadow-md);';
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;gap:6px;';
  for (const c of ['var(--fx-danger)', '#f5a623', 'var(--fx-success)']) {
    const dot = document.createElement('span');
    dot.style.cssText = `width:10px;height:10px;border-radius:999px;background:${c};opacity:0.8;`;
    bar.append(dot);
  }
  const line1 = document.createElement('div');
  line1.style.cssText = 'height:12px;width:70%;border-radius:6px;background:var(--fx-surface-hover);';
  const line2 = document.createElement('div');
  line2.style.cssText = 'height:12px;width:90%;border-radius:6px;background:var(--fx-surface-hover);';
  const line3 = document.createElement('div');
  line3.style.cssText = 'height:64px;width:100%;border-radius:10px;background:linear-gradient(120deg, color-mix(in srgb, var(--fx-accent) 26%, transparent), transparent);border:1px solid var(--fx-border);';
  card.append(bar, line1, line2, line3);
  return card;
};

const proof = (): HTMLElement => {
  const row = document.createElement('div');
  row.slot = 'proof';
  row.style.cssText =
    'display:inline-flex;align-items:center;gap:12px;font-size:0.75rem;color:var(--fx-ink-muted);';
  const rating = document.createElement('span');
  rating.textContent = '★★★★★';
  rating.style.cssText = 'letter-spacing:2px;color:var(--fx-accent);';
  const text = document.createElement('span');
  text.textContent = 'Loved by 12,000+ builders';
  row.append(rating, text);
  return row;
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-primary-click / fx-secondary-click: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  host.addEventListener('fx-primary-click', () => {
    output.textContent = 'fx-primary-click fired';
  });
  host.addEventListener('fx-secondary-click', () => {
    output.textContent = 'fx-secondary-click fired';
  });
  return output;
};

const meta = {
  title: 'Sections/Hero',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    wrapper.style.padding = '0';
    const hero = buildHero(args);
    hero.append(mediaCard(), proof());
    wrapper.append(
      caption('staggered kinetic entrance · eyebrow → headline → sub → actions → media'),
      hero,
      attachLog(hero),
    );
    return wrapper;
  },
  argTypes: {
    layout: { control: 'select', options: ['centered', 'split', 'minimal'] },
    badge: { control: 'text' },
    badgeMessage: { control: 'text' },
    headline: { control: 'text' },
    subheadline: { control: 'text' },
    primaryLabel: { control: 'text' },
    secondaryLabel: { control: 'text' },
    parallax: { control: 'boolean' },
    gridBackdrop: { control: 'boolean' },
  },
  args: {
    layout: 'centered',
    badge: 'v0.5',
    badgeMessage: 'Sections are live',
    headline: 'Design at the speed of thought.',
    subheadline:
      'A bespoke, framework-free atomic design system with kinematic motion and procedural micro-sound.',
    primaryLabel: 'Start building',
    secondaryLabel: 'Read the docs',
    parallax: false,
    gridBackdrop: true,
  },
} satisfies Meta<HeroArgs>;

export default meta;
type Story = StoryObj<HeroArgs>;

export const Centered: Story = {};

export const Split: Story = {
  args: { layout: 'split' },
};

export const Minimal: Story = {
  args: {
    layout: 'minimal',
    badge: 'MANIFESTO',
    badgeMessage: '',
    secondaryLabel: '',
  },
};

export const WithParallax: Story = {
  args: { layout: 'split', parallax: true },
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    wrapper.style.padding = '0';
    const hero = buildHero(args);
    hero.append(mediaCard());
    const spacer = document.createElement('div');
    spacer.style.cssText = 'height:80vh;display:grid;place-items:center;color:var(--fx-ink-muted);font:0.75rem var(--fx-font-mono);';
    spacer.textContent = '↓ scroll to feel the depth offset ↓';
    wrapper.append(caption('parallax · scroll-linked media offset · off under reduced motion'), hero, spacer, attachLog(hero));
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix((theme) => {
      const holder = document.createElement('div');
      holder.style.width = '100%';
      const hero = buildHero({
        layout: 'centered',
        badge: 'v0.5',
        badgeMessage: 'Sections',
        headline: 'One system, both lights.',
        subheadline: 'The same design with the lights on or off.',
        primaryLabel: 'Get started',
        secondaryLabel: 'Learn more',
        parallax: false,
        gridBackdrop: true,
      });
      hero.dataset.theme = theme;
      hero.style.borderRadius = '12px';
      holder.append(hero);
      return holder;
    }),
};
