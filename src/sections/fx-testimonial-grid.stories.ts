import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5b';
import '../tokens/tokens.css';
import { stage, themeMatrix } from '../atoms/story-utils';

interface TestimonialArgs {
  eyebrow: string;
  title: string;
  description: string;
  layout: 'grid' | 'masonry' | 'featured';
  columns: '2' | '3';
}

const ITEMS = [
  {
    quote:
      'We replaced three internal tools with Mason in a single sprint. The motion is the thing — it feels like software made by people who care.',
    author: 'Ada Okonkwo',
    role: 'Staff Engineer',
    company: 'Loop',
    rating: 5,
  },
  {
    quote:
      'The attention to detail on the darkroom palette is unreal. Every hairline lands exactly where it should.',
    author: 'Marco Bianchi',
    role: 'Design Lead',
    company: 'Northwind',
    rating: 5,
  },
  {
    quote:
      'Onboarding new engineers is effortless now. Everything behaves the way they already expect it to.',
    author: 'Priya Raman',
    role: 'VP Engineering',
    company: 'Signal',
    rating: 4,
  },
  {
    quote: 'Our conversion rate climbed 18% after we rebuilt the pricing page on this system.',
    author: 'Jonas Weber',
    role: 'Growth',
    company: 'Fathom',
    rating: 5,
  },
  {
    quote: 'Finally, a design system that takes reduced motion seriously instead of bolting it on.',
    author: 'Sara Lindqvist',
    role: 'Accessibility Lead',
    company: 'Bloom',
    rating: 5,
  },
  {
    quote: 'The component API is small enough to read in an afternoon and still expressive.',
    author: 'Diego Santos',
    role: 'Founding Engineer',
    company: 'Kite',
    rating: 4,
  },
];

const create = (args: TestimonialArgs): HTMLElement => {
  const el = document.createElement('fx-testimonial-grid');
  el.setAttribute('eyebrow', args.eyebrow);
  el.setAttribute('title', args.title);
  el.setAttribute('description', args.description);
  el.setAttribute('layout', args.layout);
  el.setAttribute('columns', args.columns);
  el.setAttribute('items', JSON.stringify(ITEMS));
  el.style.width = '100%';
  return el;
};

const meta = {
  title: 'Sections/Testimonial Grid',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    wrapper.style.maxWidth = '1120px';
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    eyebrow: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    layout: { control: 'inline-radio', options: ['grid', 'masonry', 'featured'] },
    columns: { control: 'inline-radio', options: ['2', '3'] },
  },
  args: {
    eyebrow: 'Loved by builders',
    title: 'Teams ship faster with Mason',
    description: 'Join thousands of product teams building on the same bespoke system.',
    layout: 'grid',
    columns: '3',
  },
} satisfies Meta<TestimonialArgs>;

export default meta;
type Story = StoryObj<TestimonialArgs>;

export const Grid: Story = {};

export const Featured: Story = {
  render: (args) => {
    const el = create({ ...args, layout: 'featured', columns: '2' });
    el.setAttribute('items', JSON.stringify([{ ...ITEMS[0], featured: true }, ...ITEMS.slice(1)]));
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '1120px';
    wrapper.append(el);
    return wrapper;
  },
};

export const Masonry: Story = {
  args: { layout: 'masonry', columns: '2' },
};

export const TwoColumns: Story = {
  args: { columns: '2' },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '100%';
      box.append(create({ ...args, columns: '2' }));
      return box;
    }),
};
