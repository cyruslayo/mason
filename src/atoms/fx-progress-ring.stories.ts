import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2c';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Variant = 'accent' | 'success' | 'warning' | 'danger';

interface RingArgs {
  value: number;
  size: number;
  stroke: number;
  variant: Variant;
  showValue: boolean;
  label: string;
}

const create = (args: RingArgs): HTMLElement => {
  const node = document.createElement('fx-progress-ring');
  node.setAttribute('value', String(args.value));
  node.setAttribute('size', String(args.size));
  node.setAttribute('stroke', String(args.stroke));
  node.setAttribute('variant', args.variant);
  if (args.label) node.setAttribute('label', args.label);
  setFlag(node, 'show-value', args.showValue);
  return node;
};

const button = (label: string, onClick: () => void): HTMLButtonElement => {
  const btn = document.createElement('button');
  btn.textContent = label;
  btn.style.font = 'inherit';
  btn.style.fontSize = '0.8125rem';
  btn.style.padding = '6px 12px';
  btn.style.borderRadius = '8px';
  btn.style.border = '1px solid var(--fx-border-strong)';
  btn.style.background = 'var(--fx-surface-elevated)';
  btn.style.color = 'var(--fx-ink)';
  btn.style.cursor = 'pointer';
  btn.addEventListener('click', onClick);
  return btn;
};

const meta = {
  title: 'Atoms/ProgressRing',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ gap: '14px' });
    wrapper.append(create(args), caption(`size ${args.size}px · stroke ${args.stroke}px · ${args.value}%`));
    return wrapper;
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    size: { control: { type: 'range', min: 24, max: 96, step: 2 } },
    stroke: { control: { type: 'range', min: 1, max: 8, step: 1 } },
    variant: { control: { type: 'inline-radio' }, options: ['accent', 'success', 'warning', 'danger'] },
    showValue: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    value: 72,
    size: 44,
    stroke: 3,
    variant: 'accent',
    showValue: true,
    label: 'Storage used',
  },
} satisfies Meta<RingArgs>;

export default meta;
type Story = StoryObj<RingArgs>;

export const Default: Story = {};

export const Interactive: Story = {
  render: () => {
    const wrapper = stage({ gap: '16px' });
    const ring = create({ value: 25, size: 64, stroke: 4, variant: 'accent', showValue: true, label: 'Progress' });
    const log = caption('value 25%');

    const set = (next: number): void => {
      ring.setAttribute('value', String(next));
      log.textContent = `value ${next}%`;
    };

    const controls = row('8px');
    controls.append(
      button('+10%', () => set(Math.min(100, Number(ring.getAttribute('value')) + 10))),
      button('+25%', () => set(Math.min(100, Number(ring.getAttribute('value')) + 25))),
      button('Reset', () => set(0)),
      button('Full', () => set(100)),
    );

    wrapper.append(ring, controls, log);
    return wrapper;
  },
};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ gap: '18px' });
    const line = row('18px');
    for (const variant of ['accent', 'success', 'warning', 'danger'] as const) {
      line.append(create({ value: 68, size: 52, stroke: 4, variant, showValue: true, label: variant }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ gap: '18px' });
    const line = row('18px');
    for (const size of [32, 44, 64, 88]) {
      line.append(create({ value: 60, size, stroke: Math.max(2, size / 16), variant: 'accent', showValue: true, label: `${size}px` }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('16px');
      line.append(
        create({ value: 72, size: 52, stroke: 4, variant: 'accent', showValue: true, label: 'accent' }),
        create({ value: 45, size: 52, stroke: 4, variant: 'success', showValue: true, label: 'success' }),
      );
      return line;
    }),
};
