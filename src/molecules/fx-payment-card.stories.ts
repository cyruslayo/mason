import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3z';
import type { FxPaymentCard } from '../molecules/fx-payment-card';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

type Brand = 'auto' | 'visa' | 'mastercard' | 'amex' | 'generic';
type Variant = 'obsidian' | 'obsidian-accent' | 'glass';

interface CardArgs {
  number: string;
  holder: string;
  expiry: string;
  cvc: string;
  brand: Brand;
  variant: Variant;
  masked: boolean;
  flipped: boolean;
  interactive: boolean;
}

const create = (args: CardArgs): FxPaymentCard => {
  const node = document.createElement('fx-payment-card') as FxPaymentCard;
  node.setAttribute('number', args.number);
  node.setAttribute('holder', args.holder);
  node.setAttribute('expiry', args.expiry);
  node.setAttribute('cvc', args.cvc);
  node.setAttribute('brand', args.brand);
  node.setAttribute('variant', args.variant);
  setFlag(node, 'masked', args.masked);
  setFlag(node, 'flipped', args.flipped);
  if (!args.interactive) node.setAttribute('interactive', 'false');
  return node;
};

const button = (label: string, onClick: () => void): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', 'secondary');
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
};

const field = (
  label: string,
  value: string,
  onInput: (value: string) => void,
  placeholder = '',
): HTMLElement => {
  const wrap = document.createElement('label');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.gap = '5px';
  wrap.style.fontSize = '0.75rem';
  wrap.style.color = 'var(--fx-ink-muted)';

  const span = document.createElement('span');
  span.textContent = label;

  const input = document.createElement('input');
  input.value = value;
  input.placeholder = placeholder;
  input.style.height = '34px';
  input.style.padding = '0 10px';
  input.style.borderRadius = '8px';
  input.style.border = '1px solid var(--fx-border-strong)';
  input.style.background = 'var(--fx-surface-elevated)';
  input.style.color = 'var(--fx-ink)';
  input.style.font = 'inherit';
  input.addEventListener('input', () => onInput(input.value));

  wrap.append(span, input);
  return wrap;
};

const base: CardArgs = {
  number: '4242 4242 4242 4242',
  holder: 'Alex Rivera',
  expiry: '08/29',
  cvc: '424',
  brand: 'auto',
  variant: 'obsidian',
  masked: false,
  flipped: false,
  interactive: true,
};

const meta = {
  title: 'Molecules/Payment Card',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    number: { control: 'text' },
    holder: { control: 'text' },
    expiry: { control: 'text' },
    cvc: { control: 'text' },
    brand: { control: 'inline-radio', options: ['auto', 'visa', 'mastercard', 'amex', 'generic'] },
    variant: { control: 'inline-radio', options: ['obsidian', 'obsidian-accent', 'glass'] },
    masked: { control: 'boolean' },
    flipped: { control: 'boolean' },
    interactive: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<CardArgs>;

export default meta;
type Story = StoryObj<CardArgs>;

export const Default: Story = {};

export const Brands: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const grid = row('18px');
    const samples: Array<[string, string]> = [
      ['4242 4242 4242 4242', 'visa → 4…'],
      ['5555 5555 5555 4444', 'mastercard → 51–55'],
      ['3782 822463 10005', 'amex → 34/37'],
      ['6011 1111 1111 1117', 'generic fallback'],
    ];
    for (const [number, label] of samples) {
      const cell = document.createElement('div');
      cell.style.display = 'flex';
      cell.style.flexDirection = 'column';
      cell.style.gap = '8px';
      cell.style.width = '340px';
      cell.style.maxWidth = '100%';
      const card = create({ ...base, number, brand: 'auto' });
      card.style.width = '100%';
      cell.append(card, caption(`auto-detect · ${label}`));
      grid.append(cell);
    }
    wrapper.append(grid);
    return wrapper;
  },
};

export const Flipped: Story = {
  args: { flipped: true },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const node = create(args);
    const controls = row('8px');
    controls.append(
      button('Toggle flip', () => {
        node.toggleAttribute('flipped');
      }),
    );
    wrapper.append(caption('0.55s 3D flip → magnetic stripe + CVC signature panel'), node, controls);
    return wrapper;
  },
};

export const Masked: Story = {
  args: { masked: true },
};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const grid = row('18px');
    for (const variant of ['obsidian', 'obsidian-accent', 'glass'] as const) {
      const cell = document.createElement('div');
      cell.style.display = 'flex';
      cell.style.flexDirection = 'column';
      cell.style.gap = '8px';
      cell.style.width = '320px';
      cell.style.maxWidth = '100%';
      const card = create({ ...base, variant });
      card.style.width = '100%';
      cell.append(card, caption(variant));
      grid.append(cell);
    }
    wrapper.append(grid);
    return wrapper;
  },
};

export const LiveForm: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const card = create({ ...base, number: '', holder: '', expiry: '', cvc: '' });
    card.style.width = '360px';
    card.style.maxWidth = '100%';

    const form = document.createElement('div');
    form.style.display = 'grid';
    form.style.gridTemplateColumns = '1fr 1fr';
    form.style.gap = '12px';
    form.style.width = '360px';
    form.style.maxWidth = '100%';

    const numberField = field('Card number', '', (v) => card.setAttribute('number', v), '4242 4242 4242 4242');
    numberField.style.gridColumn = '1 / -1';
    const holderField = field('Card holder', '', (v) => card.setAttribute('holder', v || 'CARD HOLDER'), 'Alex Rivera');
    holderField.style.gridColumn = '1 / -1';
    const expiryField = field('Expiry', '', (v) => card.setAttribute('expiry', v || 'MM/YY'), 'MM/YY');
    const cvcField = field('CVC', '', (v) => card.setAttribute('cvc', v || '•••'), '123');
    cvcField.querySelector('input')?.addEventListener('focus', () => card.setAttribute('flipped', ''));
    cvcField.querySelector('input')?.addEventListener('blur', () => card.removeAttribute('flipped'));

    form.append(numberField, holderField, expiryField, cvcField);

    wrapper.append(
      caption('type a card number → brand auto-detects · focus CVC → card flips'),
      card,
      form,
    );
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const node = create({ ...base, variant: 'obsidian-accent' });
      node.style.width = '320px';
      node.style.maxWidth = '100%';
      return node;
    }),
};
