import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2d';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

type Errorable = HTMLElement & { triggerError(message?: string): void };

interface OtpArgs {
  length: number;
  value: string;
  type: 'numeric' | 'alphanumeric';
  label: string;
  disabled: boolean;
  error: string;
}

const create = (args: OtpArgs): Errorable => {
  const node = document.createElement('fx-otp-input') as Errorable;
  node.setAttribute('length', String(args.length));
  node.setAttribute('value', args.value);
  node.setAttribute('type', args.type);
  node.setAttribute('label', args.label);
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
    const detail = (event as CustomEvent<{ value: string }>).detail;
    output.textContent = `fx-input: ${detail.value || '—'}`;
  });
  target.addEventListener('fx-complete', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    output.textContent = `fx-complete: ${detail.value}`;
  });
  return output;
};

const shakeButton = (target: () => Errorable | null, message: string): HTMLButtonElement => {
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
    cursor: 'pointer',
  });
  button.addEventListener('click', () => target()?.triggerError(message));
  return button;
};

const meta = {
  title: 'Atoms/OTP Input',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    let field: Errorable | null = null;

    field = create(args);
    const line = row();
    line.append(shakeButton(() => field, 'That code has expired'), field);

    wrapper.append(line, log(field));
    wrapper.append(
      caption('auto-advance · backspace retreat · arrow keys · paste distribution · fx-complete'),
    );
    return wrapper;
  },
  argTypes: {
    length: { control: { type: 'number' } },
    value: { control: 'text' },
    type: { control: { type: 'select' }, options: ['numeric', 'alphanumeric'] },
    label: { control: 'text' },
    disabled: { control: 'boolean' },
    error: { control: 'text' },
  },
  args: {
    length: 6,
    value: '',
    type: 'numeric',
    label: 'Verification code',
    disabled: false,
    error: '',
  },
} satisfies Meta<OtpArgs>;

export default meta;
type Story = StoryObj<OtpArgs>;

export const Default: Story = {};

export const Alphanumeric: Story = {
  args: { type: 'alphanumeric', length: 6, label: 'Recovery code' },
};

export const FourDigits: Story = {
  args: { length: 4, label: 'PIN' },
};

export const Filled: Story = {
  args: { value: '204815' },
};

export const WithError: Story = {
  args: { value: '20', error: 'That code has expired.', label: 'Verification code' },
};

export const Disabled: Story = {
  args: { disabled: true, value: '204815' },
};

export const ErrorShake: Story = {
  name: 'Error Shake (trigger)',
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    let field: Errorable | null = null;

    field = create({
      length: 6,
      value: '2048',
      type: 'numeric',
      label: 'Verification code',
      disabled: false,
      error: '',
    });

    const line = row();
    line.append(shakeButton(() => field, 'That code has expired'), field);
    wrapper.append(line, caption('shake spans the full cube row; the focus highlight rides along'));
    return wrapper;
  },
};

export const LightDark: Story = {
  name: 'Light / Dark',
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(
      themeMatrix(() =>
        create({
          length: 6,
          value: '',
          type: 'numeric',
          label: 'Verification code',
          disabled: false,
          error: '',
        }),
      ),
    );
    return wrapper;
  },
};
