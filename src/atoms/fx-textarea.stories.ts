import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2d';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

type Errorable = HTMLElement & { triggerError(message?: string): void };

interface TextareaArgs {
  label: string;
  placeholder: string;
  value: string;
  rows: number;
  maxlength: number;
  autogrow: boolean;
  helper: string;
  error: string;
  disabled: boolean;
}

const create = (args: TextareaArgs): Errorable => {
  const node = document.createElement('fx-textarea') as Errorable;
  node.setAttribute('label', args.label);
  node.setAttribute('placeholder', args.placeholder);
  node.setAttribute('value', args.value);
  node.setAttribute('rows', String(args.rows));
  if (args.maxlength > 0) node.setAttribute('maxlength', String(args.maxlength));
  setFlag(node, 'autogrow', args.autogrow);
  if (!args.autogrow) node.setAttribute('autogrow', 'false');
  if (args.helper) node.setAttribute('helper', args.helper);
  if (args.error) node.setAttribute('error', args.error);
  setFlag(node, 'disabled', args.disabled);
  node.style.width = '420px';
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
    output.textContent = `fx-input: ${detail.value.length} chars`;
  });
  target.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    output.textContent = `fx-change: ${detail.value.length} chars`;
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
  title: 'Atoms/Textarea',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    let field: Errorable | null = null;

    field = create(args);
    const line = row();
    line.append(shakeButton(() => field, 'Message needs at least 20 characters'), field);

    wrapper.append(line, log(field));
    wrapper.append(caption('autogrow to scrollHeight · tabular counter · harmonic shake'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'text' },
    rows: { control: { type: 'number' } },
    maxlength: { control: { type: 'number' } },
    autogrow: { control: 'boolean' },
    helper: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Release notes',
    placeholder: 'What changed in this deploy?',
    value: '',
    rows: 3,
    maxlength: 280,
    autogrow: true,
    helper: 'Markdown is supported.',
    error: '',
    disabled: false,
  },
} satisfies Meta<TextareaArgs>;

export default meta;
type Story = StoryObj<TextareaArgs>;

export const Default: Story = {};

export const WithValue: Story = {
  args: {
    value: 'Adds segmented OTP input, password reveal wave, and a new image atom with CLS-safe aspect locking.',
  },
};

export const WithError: Story = {
  args: { value: 'Too short.', error: 'Message needs at least 20 characters.', helper: '' },
};

export const Disabled: Story = {
  args: { disabled: true, value: 'Locked while the release is publishing.' },
};

export const ErrorShake: Story = {
  name: 'Error Shake (trigger)',
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    let field: Errorable | null = null;

    field = create({
      label: 'Release notes',
      placeholder: 'What changed in this deploy?',
      value: '',
      rows: 3,
      maxlength: 280,
      autogrow: true,
      helper: 'Press the button to fire the shake on demand.',
      error: '',
      disabled: false,
    });

    const line = row();
    line.append(shakeButton(() => field, 'Message needs at least 20 characters'), field);
    wrapper.append(line, caption('repeated triggers restart the tween — never queue'));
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
          label: 'Release notes',
          placeholder: 'What changed in this deploy?',
          value: 'Ships the full Batch 2D form and media set.',
          rows: 3,
          maxlength: 280,
          autogrow: true,
          helper: 'Markdown is supported.',
          error: '',
          disabled: false,
        }),
      ),
    );
    return wrapper;
  },
};
