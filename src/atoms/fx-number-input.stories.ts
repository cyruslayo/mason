import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2d';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface NumberArgs {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  disabled: boolean;
  error: string;
}

const create = (args: NumberArgs): HTMLElement => {
  const node = document.createElement('fx-number-input');
  node.setAttribute('label', args.label);
  node.setAttribute('value', String(args.value));
  node.setAttribute('min', String(args.min));
  node.setAttribute('max', String(args.max));
  node.setAttribute('step', String(args.step));
  if (args.unit) node.setAttribute('unit', args.unit);
  if (args.error) node.setAttribute('error', args.error);
  setFlag(node, 'disabled', args.disabled);
  return node;
};

const log = (target: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-input: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  target.addEventListener('fx-input', (event) => {
    const detail = (event as CustomEvent<{ value: number | string }>).detail;
    output.textContent = `fx-input: ${detail.value}`;
  });
  target.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: number }>).detail;
    output.textContent = `fx-change: ${detail.value}`;
  });
  return output;
};

const meta = {
  title: 'Atoms/Number Input',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const field = create(args);
    wrapper.append(field, log(field));
    wrapper.append(caption('tabular readout · ± steppers · Arrow / Shift+Arrow · min/max clamp'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    step: { control: { type: 'number' } },
    unit: { control: 'text' },
    disabled: { control: 'boolean' },
    error: { control: 'text' },
  },
  args: {
    label: 'Animation duration',
    value: 240,
    min: 0,
    max: 1200,
    step: 10,
    unit: 'ms',
    disabled: false,
    error: '',
  },
} satisfies Meta<NumberArgs>;

export default meta;
type Story = StoryObj<NumberArgs>;

export const Default: Story = {};

export const Pixels: Story = {
  args: { label: 'Radius', value: 12, min: 0, max: 64, step: 1, unit: 'px' },
};

export const Fractional: Story = {
  args: { label: 'Scale', value: 1.15, min: 0, max: 2, step: 0.05, unit: '×' },
};

export const AtMaximum: Story = {
  args: { label: 'Volume', value: 100, min: 0, max: 100, step: 5, unit: '%' },
};

export const Disabled: Story = {
  args: { disabled: true, value: 320 },
};

export const WithError: Story = {
  args: { value: 2400, error: 'Duration must be 1200 ms or less.' },
};

export const LightDark: Story = {
  name: 'Light / Dark',
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(
      themeMatrix(() =>
        create({
          label: 'Animation duration',
          value: 240,
          min: 0,
          max: 1200,
          step: 10,
          unit: 'ms',
          disabled: false,
          error: '',
        }),
      ),
    );
    return wrapper;
  },
};
