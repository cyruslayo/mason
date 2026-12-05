import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-input';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage } from './story-utils';

type Shakeable = HTMLElement & { triggerError(message?: string): void };

interface InputArgs {
  label: string;
  placeholder: string;
  value: string;
  type: string;
  helper: string;
  error: string;
  disabled: boolean;
  width: number;
}

const create = (args: InputArgs): Shakeable => {
  const node = document.createElement('fx-input') as Shakeable;
  node.setAttribute('label', args.label);
  node.setAttribute('placeholder', args.placeholder);
  node.setAttribute('value', args.value);
  node.setAttribute('type', args.type);
  node.setAttribute('helper', args.helper);
  if (args.error) node.setAttribute('error', args.error);
  setFlag(node, 'disabled', args.disabled);
  node.style.width = `${args.width}px`;
  return node;
};

const shakeButton = (target: () => Shakeable | null, message: string): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Trigger error shake';
  Object.assign(button.style, {
    height: '34px',
    padding: '0 14px',
    borderRadius: 'var(--fx-radius-sm)',
    border: '1px solid var(--fx-border-strong)',
    background: 'var(--fx-surface-elevated)',
    color: 'var(--fx-danger)',
    font: '500 0.8125rem/1 var(--fx-font-sans)',
    letterSpacing: '-0.011em',
    cursor: 'pointer',
  });
  button.addEventListener('click', () => {
    target()?.triggerError(message);
  });
  return button;
};

const meta = {
  title: 'Atoms/Input',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });

    let field: Shakeable | null = null;
    const line = row();
    field = create(args);
    line.append(shakeButton(() => field, 'Enter a valid work email'), field);

    wrapper.append(line);
    wrapper.append(
      caption('damped harmonic shake · k 450 · c 12 · 14px kick'),
    );

    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'text' },
    type: {
      control: { type: 'select' },
      options: ['text', 'email', 'password', 'search', 'tel', 'url'],
    },
    helper: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    width: { control: { type: 'range', min: 240, max: 480, step: 10 } },
  },
  args: {
    label: 'Work email',
    placeholder: 'you@studio.com',
    value: '',
    type: 'email',
    helper: 'We only use this for deploy notifications.',
    error: '',
    disabled: false,
    width: 340,
  },
} satisfies Meta<InputArgs>;

export default meta;
type Story = StoryObj<InputArgs>;

export const Default: Story = {};

export const WithValue: Story = {
  args: { value: 'ada@precision.dev' },
};

export const WithError: Story = {
  args: {
    value: 'not-an-email',
    error: 'That address is missing a domain.',
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: 'locked@precision.dev' },
};

export const States: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '28px' });

    wrapper.append(caption('rest'));
    const rest = create({
      label: 'Work email',
      placeholder: 'you@studio.com',
      value: '',
      type: 'email',
      helper: 'We only use this for deploy notifications.',
      error: '',
      disabled: false,
      width: 340,
    });
    wrapper.append(rest, caption('filled'));
    wrapper.append(
      create({
        label: 'Work email',
        placeholder: 'you@studio.com',
        value: 'ada@precision.dev',
        type: 'email',
        helper: 'Verified against your org domain.',
        error: '',
        disabled: false,
        width: 340,
      }),
    );

    wrapper.append(caption('error'));
    let errored: Shakeable | null = null;
    const errorRow = row();
    errored = create({
      label: 'Work email',
      placeholder: 'you@studio.com',
      value: 'ada@',
      type: 'email',
      helper: '',
      error: 'That address is missing a domain.',
      disabled: false,
      width: 340,
    });
    errorRow.append(shakeButton(() => errored, 'That address is missing a domain.'), errored);
    wrapper.append(errorRow);

    wrapper.append(caption('disabled'));
    wrapper.append(
      create({
        label: 'Work email',
        placeholder: 'you@studio.com',
        value: 'locked@precision.dev',
        type: 'email',
        helper: 'Managed by your organisation.',
        error: '',
        disabled: true,
        width: 340,
      }),
    );

    wrapper.append(caption('password'));
    wrapper.append(
      create({
        label: 'API token',
        placeholder: 'fx_live_…',
        value: '',
        type: 'password',
        helper: 'Rotate every 90 days.',
        error: '',
        disabled: false,
        width: 340,
      }),
    );

    return wrapper;
  },
};

export const ErrorShake: Story = {
  name: 'Error Shake (trigger)',
  render: () => {
    const wrapper = stage({ align: 'start' });

    let field: Shakeable | null = null;
    const line = row();

    field = create({
      label: 'Work email',
      placeholder: 'you@studio.com',
      value: 'ada@',
      type: 'email',
      helper: 'Press the button to fire the shake on demand.',
      error: '',
      disabled: false,
      width: 340,
    });

    line.append(shakeButton(() => field, 'That address is missing a domain.'), field);
    wrapper.append(line);
    wrapper.append(
      caption('fire repeatedly — the tween is killed and restarted, never queued'),
    );

    return wrapper;
  },
};
