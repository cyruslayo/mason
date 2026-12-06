import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5b';
import '../tokens/tokens.css';
import { stage, themeMatrix } from '../atoms/story-utils';

interface FaqArgs {
  eyebrow: string;
  title: string;
  description: string;
  layout: 'stacked' | 'split';
  searchable: boolean;
  multiple: boolean;
}

const ITEMS = [
  {
    question: 'What is Mason, exactly?',
    answer:
      'Mason is a bespoke, framework-free design system built on native Web Components, CSS custom properties, and GSAP motion.',
    category: 'general',
  },
  {
    question: 'Do I need a build step to use it?',
    answer:
      'No. Every component is a standards-based custom element — drop the bundle on a page and the tags just work.',
    category: 'general',
  },
  {
    question: 'How does the theming contract work?',
    answer:
      'Components never read a hard-coded colour. Every visual decision resolves through a --fx-* custom property with a literal fallback.',
    category: 'theming',
  },
  {
    question: 'Is reduced motion supported?',
    answer:
      'Yes, as a first-class state. Springs flatten to a near-instant step and procedural audio is muted while every state change still lands.',
    category: 'accessibility',
  },
  {
    question: 'Can I style beyond the tokens?',
    answer:
      'Structural nodes carry ::part() hooks, so you can reach past the token layer without piercing the shadow root.',
    category: 'theming',
  },
  {
    question: 'What about form validation?',
    answer:
      'Inputs expose aria-invalid and aria-errormessage, with a damped harmonic shake on invalid submission.',
    category: 'accessibility',
  },
];

const create = (args: FaqArgs): HTMLElement => {
  const el = document.createElement('fx-faq-section');
  el.setAttribute('eyebrow', args.eyebrow);
  el.setAttribute('title', args.title);
  el.setAttribute('description', args.description);
  el.setAttribute('layout', args.layout);
  if (args.searchable) el.setAttribute('searchable', '');
  if (args.multiple) el.setAttribute('multiple', '');
  el.setAttribute('items', JSON.stringify(ITEMS));
  el.style.width = '100%';
  return el;
};

const meta = {
  title: 'Sections/FAQ Section',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = '1080px';
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    eyebrow: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    layout: { control: 'inline-radio', options: ['stacked', 'split'] },
    searchable: { control: 'boolean' },
    multiple: { control: 'boolean' },
  },
  args: {
    eyebrow: 'FAQ',
    title: 'Frequently asked questions',
    description: 'Everything you need to know about building on Mason.',
    layout: 'stacked',
    searchable: false,
    multiple: false,
  },
} satisfies Meta<FaqArgs>;

export default meta;
type Story = StoryObj<FaqArgs>;

export const Stacked: Story = {};

export const Searchable: Story = {
  args: { searchable: true },
};

export const Split: Story = {
  args: { layout: 'split', searchable: true },
};

export const MultipleOpen: Story = {
  args: { multiple: true },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '100%';
      box.append(create({ ...args, searchable: true }));
      return box;
    }),
};
