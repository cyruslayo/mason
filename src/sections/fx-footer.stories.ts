import type { Meta, StoryObj } from '@storybook/html-vite';

import '../sections/batch-5a';
import type { FxFooter } from '../sections/fx-footer';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface FooterArgs {
  brand: string;
  tagline: string;
  copyright: string;
  variant: 'columns' | 'compact';
  bordered: boolean;
}

const COLUMNS = [
  {
    heading: 'Product',
    links: [
      { label: 'Components', href: '#components' },
      { label: 'Motion', href: '#motion' },
      { label: 'Theming', href: '#theming' },
      { label: 'Changelog', href: '#changelog', badge: 'NEW' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Documentation', href: '#docs' },
      { label: 'Storybook', href: '#storybook', external: true },
      { label: 'Icons', href: '#icons' },
      { label: 'Support', href: '#support' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Blog', href: '#blog' },
      { label: 'Careers', href: '#careers', badge: '3' },
      { label: 'Contact', href: '#contact' },
    ],
  },
];

const SOCIALS = [
  { provider: 'github', href: 'https://github.com' },
  { provider: 'x', href: 'https://x.com' },
  { provider: 'linkedin', href: 'https://linkedin.com' },
  { provider: 'discord', href: 'https://discord.com' },
];

const buildNewsletter = (): HTMLElement => {
  const form = document.createElement('form');
  form.slot = 'newsletter';
  form.style.cssText = 'display:flex;gap:8px;width:100%;';
  const input = document.createElement('fx-input');
  input.setAttribute('placeholder', 'you@studio.com');
  input.style.flex = '1';
  const submit = document.createElement('fx-button');
  submit.setAttribute('variant', 'primary');
  submit.setAttribute('size', 'sm');
  submit.textContent = 'Subscribe';
  form.append(input, submit);
  return form;
};

const buildLegal = (): HTMLElement => {
  const row = document.createElement('div');
  row.slot = 'legal';
  row.style.cssText =
    'display:inline-flex;align-items:center;gap:18px;font-size:0.6875rem;color:var(--fx-ink-muted);';
  for (const label of ['Privacy', 'Terms', 'Security']) {
    const a = document.createElement('a');
    a.href = `#${label.toLowerCase()}`;
    a.textContent = label;
    a.style.cssText = 'color:inherit;text-decoration:none;';
    row.append(a);
  }
  return row;
};

const buildFooter = (args: FooterArgs, rich = false): FxFooter => {
  const footer = document.createElement('fx-footer') as FxFooter;
  footer.setAttribute('brand', args.brand);
  footer.setAttribute('tagline', args.tagline);
  footer.setAttribute('copyright', args.copyright);
  footer.setAttribute('variant', args.variant);
  footer.setAttribute('columns', JSON.stringify(COLUMNS));
  footer.setAttribute('socials', JSON.stringify(SOCIALS));
  if (!args.bordered) footer.setAttribute('bordered', 'false');
  if (rich) footer.append(buildNewsletter(), buildLegal());
  return footer;
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-navigate: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  host.addEventListener('fx-navigate', (event) => {
    const detail = (event as CustomEvent<{ label: string }>).detail;
    output.textContent = `fx-navigate: { label: "${detail.label}" }`;
  });
  return output;
};

const meta = {
  title: 'Sections/Footer',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    wrapper.style.padding = '0';
    const footer = buildFooter(args, true);
    wrapper.append(
      caption('multi-column grid · brand socials · newsletter + legal slots'),
      footer,
      attachLog(footer),
    );
    return wrapper;
  },
  argTypes: {
    brand: { control: 'text' },
    tagline: { control: 'text' },
    copyright: { control: 'text' },
    variant: { control: 'select', options: ['columns', 'compact'] },
    bordered: { control: 'boolean' },
  },
  args: {
    brand: 'Mason',
    tagline: 'A bespoke, framework-free design system built for the precision darkroom and kinetic flash.',
    copyright: '© 2026 Mason Design System',
    variant: 'columns',
    bordered: true,
  },
} satisfies Meta<FooterArgs>;

export default meta;
type Story = StoryObj<FooterArgs>;

export const Columns: Story = {};

export const Compact: Story = {
  args: { variant: 'compact' },
};

export const RichSlots: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    wrapper.style.padding = '0';
    const footer = buildFooter(args, true);
    wrapper.append(caption('newsletter + legal slots · social hover lift'), footer, attachLog(footer));
    return wrapper;
  },
};

export const Narrow: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.style.maxWidth = 'none';
    wrapper.style.padding = '0';
    const framed = document.createElement('div');
    framed.style.cssText =
      'width:390px;max-width:100%;border:1px solid var(--fx-border-strong);border-radius:12px;overflow:hidden;margin:0 auto;';
    const footer = buildFooter(args, true);
    framed.append(footer);
    wrapper.append(caption('390px viewport · columns collapse cleanly'), framed, attachLog(footer));
    return wrapper;
  },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix((theme) => {
      const holder = document.createElement('div');
      holder.style.width = '100%';
      const footer = buildFooter(args, false);
      footer.dataset.theme = theme;
      holder.append(footer);
      return holder;
    }),
};
