import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2c';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from './story-utils';

interface FlowArgs {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
  duration: number;
}

const create = (args: FlowArgs): HTMLElement => {
  const node = document.createElement('fx-number-flow');
  node.setAttribute('value', String(args.value));
  if (args.prefix) node.setAttribute('prefix', args.prefix);
  if (args.suffix) node.setAttribute('suffix', args.suffix);
  node.setAttribute('decimals', String(args.decimals));
  node.setAttribute('duration', String(args.duration));
  node.style.fontSize = '2rem';
  return node;
};

const button = (label: string, onClick: () => void): HTMLButtonElement => {
  const btn = document.createElement('button');
  btn.textContent = label;
  btn.style.font = 'inherit';
  btn.style.fontFamily = 'var(--fx-font-mono)';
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
  title: 'Atoms/NumberFlow',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ gap: '16px' });
    wrapper.append(create(args), caption(`duration ${args.duration}s · ${args.decimals} decimals`));
    return wrapper;
  },
  argTypes: {
    value: { control: { type: 'number' } },
    prefix: { control: 'text' },
    suffix: { control: 'text' },
    decimals: { control: { type: 'range', min: 0, max: 4, step: 1 } },
    duration: { control: { type: 'range', min: 0, max: 1.5, step: 0.05 } },
  },
  args: {
    value: 12480,
    prefix: '$',
    suffix: '',
    decimals: 0,
    duration: 0.45,
  },
} satisfies Meta<FlowArgs>;

export default meta;
type Story = StoryObj<FlowArgs>;

export const Default: Story = {};

export const Interactive: Story = {
  render: () => {
    const wrapper = stage({ gap: '18px' });
    const flow = create({ value: 12480, prefix: '$', suffix: '', decimals: 0, duration: 0.45 });
    const log = caption('value 12480');

    const set = (next: number): void => {
      flow.setAttribute('value', String(next));
      log.textContent = `value ${next}`;
    };

    const controls = row('8px');
    controls.append(
      button('+1,000', () => set(Number(flow.getAttribute('value')) + 1000)),
      button('+9,999', () => set(Number(flow.getAttribute('value')) + 9999)),
      button('−500', () => set(Number(flow.getAttribute('value')) - 500)),
      button('Reset', () => set(0)),
      button('Max', () => set(1234567)),
    );

    wrapper.append(flow, controls, log);
    return wrapper;
  },
};

export const Percent: Story = {
  args: { value: 37.5, prefix: '', suffix: '%', decimals: 1, duration: 0.6 },
};

export const StableWidth: Story = {
  render: () => {
    const wrapper = stage({ gap: '16px' });
    const node = create({ value: 8, prefix: '', suffix: '', decimals: 0, duration: 0.45 });
    const log = caption('tabular width stays fixed as digits roll: 8 → 888888');
    let high = false;
    const controls = row('8px');
    controls.append(
      button('Toggle 8 ⇄ 888888', () => {
        high = !high;
        node.setAttribute('value', high ? '888888' : '8');
        log.textContent = `value ${high ? 888888 : 8}`;
      }),
    );
    wrapper.append(node, controls, log);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('20px');
      line.append(
        create({ value: 12480, prefix: '$', suffix: '', decimals: 0, duration: 0.45 }),
        create({ value: 68.4, prefix: '', suffix: '%', decimals: 1, duration: 0.45 }),
      );
      return line;
    }),
};
