import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3b';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface AccordionArgs {
  variant: 'default' | 'bordered' | 'flush';
  multiple: boolean;
}

interface Section {
  heading: string;
  meta?: string;
  body: string;
}

const SECTIONS: Section[] = [
  {
    heading: 'Design tokens',
    meta: '12 min',
    body: 'Every colour, radius and spring resolves from the Tier 0 tokens. Nothing here hard-codes a value outside the --fx-* surface.',
  },
  {
    heading: 'Motion contracts',
    meta: '8 min',
    body: 'Expand and collapse share the spatial spring (stiffness 170, damping 22), while the chevron rotates 180° on a crisp 240ms curve.',
  },
  {
    heading: 'Accessibility',
    meta: '5 min',
    body: 'Each header is a real button carrying aria-expanded and aria-controls. Arrow keys, Home and End walk between headers.',
  },
];

const makeItem = (section: Section, open: boolean): HTMLElement => {
  const item = document.createElement('fx-accordion-item');
  item.setAttribute('heading', section.heading);
  if (open) item.setAttribute('open', '');

  if (section.meta) {
    const meta = document.createElement('span');
    meta.setAttribute('slot', 'meta');
    meta.textContent = section.meta;
    item.append(meta);
  }

  const body = document.createElement('p');
  body.style.margin = '0';
  body.textContent = section.body;
  item.append(body);

  return item;
};

const create = (args: AccordionArgs): HTMLElement => {
  const node = document.createElement('fx-accordion');
  node.setAttribute('variant', args.variant);
  if (args.multiple) node.setAttribute('multiple', '');

  SECTIONS.forEach((section, index) => {
    node.append(makeItem(section, index === 0 || (args.multiple && index === 1)));
  });

  return node;
};

const log = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-toggle: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-toggle', (event) => {
    const detail = (event as CustomEvent<{ open: boolean; heading: string }>).detail;
    output.textContent = `fx-toggle: { open: ${detail.open}, heading: "${detail.heading}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Accordion',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.minWidth = 'min(560px, 100%)';
    wrapper.append(create(args), log(wrapper));
    return wrapper;
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'bordered', 'flush'] },
    multiple: { control: 'boolean' },
  },
  args: {
    variant: 'default',
    multiple: false,
  },
} satisfies Meta<AccordionArgs>;

export default meta;
type Story = StoryObj<AccordionArgs>;

export const Single: Story = {};

export const Multiple: Story = {
  args: { multiple: true },
};

export const Bordered: Story = {
  args: { variant: 'bordered' },
};

export const Flush: Story = {
  args: { variant: 'flush' },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.width = '320px';
      box.append(create({ variant: 'bordered', multiple: true }));
      return box;
    }),
};

export const AllVariants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });

    const block = (title: string, args: AccordionArgs): void => {
      wrapper.append(caption(title), create(args));
    };

    block('default · single open', { variant: 'default', multiple: false });
    block('bordered · single open', { variant: 'bordered', multiple: false });
    block('flush · multiple', { variant: 'flush', multiple: true });

    return wrapper;
  },
};
