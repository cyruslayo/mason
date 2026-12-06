import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5b';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface NewsletterArgs {
  eyebrow: string;
  title: string;
  description: string;
  placeholder: string;
  buttonLabel: string;
  privacyNote: string;
  layout: 'inline' | 'stacked';
  state: 'idle' | 'submitting' | 'success' | 'error';
  successMessage: string;
}

const create = (args: NewsletterArgs): HTMLElement => {
  const el = document.createElement('fx-newsletter-box');
  el.setAttribute('eyebrow', args.eyebrow);
  el.setAttribute('title', args.title);
  el.setAttribute('description', args.description);
  el.setAttribute('placeholder', args.placeholder);
  el.setAttribute('button-label', args.buttonLabel);
  el.setAttribute('privacy-note', args.privacyNote);
  el.setAttribute('layout', args.layout);
  el.setAttribute('state', args.state);
  el.setAttribute('success-message', args.successMessage);
  el.style.width = '100%';
  el.style.maxWidth = '560px';
  return el;
};

const log = (host: EventTarget): HTMLElement => {
  const output = caption('fx-subscribe: —');
  host.addEventListener('fx-subscribe', (event) => {
    const { email } = (event as CustomEvent<{ email: string }>).detail;
    output.textContent = `fx-subscribe: ${email}`;
  });
  return output;
};

const meta = {
  title: 'Sections/Newsletter Box',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    const box = create(args);
    wrapper.append(box, log(box));
    return wrapper;
  },
  argTypes: {
    eyebrow: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    placeholder: { control: 'text' },
    buttonLabel: { control: 'text' },
    privacyNote: { control: 'text' },
    layout: { control: 'inline-radio', options: ['inline', 'stacked'] },
    state: { control: 'inline-radio', options: ['idle', 'submitting', 'success', 'error'] },
    successMessage: { control: 'text' },
  },
  args: {
    eyebrow: 'Newsletter',
    title: 'Stay in the loop',
    description: 'Product updates, design deep-dives, and the occasional shipping story.',
    placeholder: 'you@domain.com',
    buttonLabel: 'Subscribe',
    privacyNote: 'No spam. Unsubscribe any time.',
    layout: 'inline',
    state: 'idle',
    successMessage: "You're on the list.",
  },
} satisfies Meta<NewsletterArgs>;

export default meta;
type Story = StoryObj<NewsletterArgs>;

export const Inline: Story = {};

export const Stacked: Story = {
  args: { layout: 'stacked' },
};

export const SuccessState: Story = {
  args: { state: 'success' },
};

export const LightDark: Story = {
  render: (args) =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '100%';
      box.append(create(args));
      return box;
    }),
};
