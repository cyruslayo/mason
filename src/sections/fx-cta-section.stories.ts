import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5b';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface CtaArgs {
  eyebrow: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  align: 'center' | 'split';
  variant: 'darkroom' | 'accent-glow' | 'bordered';
}

const create = (args: CtaArgs, withExtra = false): HTMLElement => {
  const el = document.createElement('fx-cta-section');
  el.setAttribute('eyebrow', args.eyebrow);
  el.setAttribute('title', args.title);
  el.setAttribute('description', args.description);
  el.setAttribute('primary-label', args.primaryLabel);
  el.setAttribute('primary-href', args.primaryHref);
  el.setAttribute('secondary-label', args.secondaryLabel);
  el.setAttribute('secondary-href', args.secondaryHref);
  el.setAttribute('align', args.align);
  el.setAttribute('variant', args.variant);
  el.style.width = '100%';

  if (withExtra) {
    const note = document.createElement('span');
    note.slot = 'extra';
    note.textContent = 'No credit card required · Cancel anytime';
    el.append(note);
  }
  return el;
};

const log = (host: EventTarget): HTMLElement => {
  const output = caption('clicks: —');
  const clicks: string[] = [];
  const render = (label: string): void => {
    clicks.push(label);
    output.textContent = `clicks: ${clicks.join(', ')}`;
  };
  host.addEventListener('fx-primary-click', () => render('primary'));
  host.addEventListener('fx-secondary-click', () => render('secondary'));
  return output;
};

const meta = {
  title: 'Sections/CTA Section',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = '1080px';
    const cta = create(args, true);
    wrapper.append(cta, log(cta));
    return wrapper;
  },
  argTypes: {
    eyebrow: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    primaryLabel: { control: 'text' },
    secondaryLabel: { control: 'text' },
    align: { control: 'inline-radio', options: ['center', 'split'] },
    variant: { control: 'inline-radio', options: ['darkroom', 'accent-glow', 'bordered'] },
  },
  args: {
    eyebrow: 'Get started',
    title: 'Ship your next product with Mason',
    description: 'A bespoke, framework-free design system built for speed and craft.',
    primaryLabel: 'Start building',
    primaryHref: '#start',
    secondaryLabel: 'Read the docs',
    secondaryHref: '#docs',
    align: 'center',
    variant: 'accent-glow',
  },
} satisfies Meta<CtaArgs>;

export default meta;
type Story = StoryObj<CtaArgs>;

export const AccentGlow: Story = {};

export const Darkroom: Story = {
  args: { variant: 'darkroom' },
};

export const Bordered: Story = {
  args: { variant: 'bordered' },
};

export const Split: Story = {
  args: { align: 'split' },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '100%';
      box.append(create(args, true));
      return box;
    }),
};
