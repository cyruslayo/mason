import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2c';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Variant = 'accent' | 'success' | 'warning' | 'danger';
type Size = 'xs' | 'sm' | 'md';

interface ProgressArgs {
  value: number;
  max: number;
  indeterminate: boolean;
  size: Size;
  variant: Variant;
  label: string;
  showValue: boolean;
}

const create = (args: ProgressArgs): HTMLElement => {
  const node = document.createElement('fx-progress');
  node.setAttribute('value', String(args.value));
  node.setAttribute('max', String(args.max));
  node.setAttribute('size', args.size);
  node.setAttribute('variant', args.variant);
  if (args.label) node.setAttribute('label', args.label);
  setFlag(node, 'show-value', args.showValue);
  setFlag(node, 'indeterminate', args.indeterminate);
  return node;
};

const button = (label: string, onClick: () => void): HTMLButtonElement => {
  const btn = document.createElement('button');
  btn.textContent = label;
  btn.style.font = 'inherit';
  btn.style.fontSize = '0.8125rem';
  btn.style.fontFamily = 'var(--fx-font-sans)';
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
  title: 'Atoms/Progress',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.append(create(args));
    wrapper.append(
      caption(
        `size ${args.size} · variant ${args.variant}${args.indeterminate ? ' · indeterminate' : ` · ${args.value}/${args.max}`}`,
      ),
    );
    return wrapper;
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    max: { control: { type: 'number' } },
    indeterminate: { control: 'boolean' },
    size: { control: { type: 'inline-radio' }, options: ['xs', 'sm', 'md'] },
    variant: { control: { type: 'inline-radio' }, options: ['accent', 'success', 'warning', 'danger'] },
    label: { control: 'text' },
    showValue: { control: 'boolean' },
  },
  args: {
    value: 40,
    max: 100,
    indeterminate: false,
    size: 'sm',
    variant: 'accent',
    label: 'Uploading',
    showValue: true,
  },
} satisfies Meta<ProgressArgs>;

export default meta;
type Story = StoryObj<ProgressArgs>;

export const Default: Story = {};

export const Interactive: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    const bar = create({
      value: 20,
      max: 100,
      indeterminate: false,
      size: 'md',
      variant: 'accent',
      label: 'Downloading',
      showValue: true,
    });
    const log = caption('value 20 / 100');

    const set = (next: number): void => {
      bar.setAttribute('value', String(next));
      log.textContent = `value ${next} / 100`;
    };

    const controls = row('8px');
    controls.append(
      button('+10', () => set(Math.min(100, Number(bar.getAttribute('value')) + 10))),
      button('+25', () => set(Math.min(100, Number(bar.getAttribute('value')) + 25))),
      button('Reset', () => set(0)),
      button('Complete', () => set(100)),
      button('Toggle indeterminate', () => {
        const on = !bar.hasAttribute('indeterminate');
        setFlag(bar, 'indeterminate', on);
        log.textContent = on ? 'indeterminate' : `value ${bar.getAttribute('value')} / 100`;
      }),
    );

    wrapper.append(bar, controls, log);
    return wrapper;
  },
};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    for (const variant of ['accent', 'success', 'warning', 'danger'] as const) {
      wrapper.append(
        create({ value: 68, max: 100, indeterminate: false, size: 'sm', variant, label: variant, showValue: true }),
      );
    }
    return wrapper;
  },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    for (const size of ['xs', 'sm', 'md'] as const) {
      wrapper.append(
        create({ value: 55, max: 100, indeterminate: false, size, variant: 'accent', label: `size ${size}`, showValue: true }),
      );
    }
    return wrapper;
  },
};

export const Indeterminate: Story = {
  args: { indeterminate: true, label: 'Preparing…', showValue: false, size: 'sm' },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const col = document.createElement('div');
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.gap = '14px';
      col.style.width = '100%';
      col.append(
        create({ value: 62, max: 100, indeterminate: false, size: 'sm', variant: 'accent', label: 'accent', showValue: true }),
        create({ value: 100, max: 100, indeterminate: false, size: 'sm', variant: 'success', label: 'success', showValue: true }),
        create({ value: 30, max: 100, indeterminate: true, size: 'sm', variant: 'accent', label: 'indeterminate', showValue: false }),
      );
      return col;
    }),
};
