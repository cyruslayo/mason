import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3a';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface FormFieldArgs {
  label: string;
  placeholder: string;
  helper: string;
  error: string;
  required: boolean;
  orientation: 'vertical' | 'horizontal';
  disabled: boolean;
  action: boolean;
}

let uid = 0;

const create = (args: FormFieldArgs, suffix = ''): HTMLElement => {
  uid += 1;
  const inputId = `ff-email-${uid}${suffix}`;

  const field = document.createElement('fx-form-field');
  field.setAttribute('label', args.label);
  field.setAttribute('for', inputId);
  field.setAttribute('orientation', args.orientation);
  if (args.helper) field.setAttribute('helper', args.helper);
  if (args.error) field.setAttribute('error', args.error);
  setFlag(field, 'required', args.required);
  setFlag(field, 'disabled', args.disabled);
  field.style.maxWidth = '420px';

  const input = document.createElement('fx-input');
  input.id = inputId;
  input.setAttribute('placeholder', args.placeholder);
  if (args.disabled) input.setAttribute('disabled', '');
  field.append(input);

  if (args.action) {
    const link = document.createElement('a');
    link.setAttribute('slot', 'action');
    link.href = '#';
    link.textContent = 'Forgot password?';
    link.style.fontSize = 'var(--fx-text-xs)';
    link.style.color = 'var(--fx-accent)';
    link.style.textDecoration = 'none';
    field.append(link);
  }

  return field;
};

const meta = {
  title: 'Molecules/FormField',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.append(create(args), caption('unified label · control · message spacing'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    helper: { control: 'text' },
    error: { control: 'text' },
    required: { control: 'boolean' },
    orientation: { control: { type: 'inline-radio' }, options: ['vertical', 'horizontal'] },
    disabled: { control: 'boolean' },
    action: { control: 'boolean', name: 'Action slot' },
  },
  args: {
    label: 'Email address',
    placeholder: 'jane@acme.com',
    helper: 'We only use this for account recovery.',
    error: '',
    required: false,
    orientation: 'vertical',
    disabled: false,
    action: false,
  },
} satisfies Meta<FormFieldArgs>;

export default meta;
type Story = StoryObj<FormFieldArgs>;

export const Default: Story = {};

export const Required: Story = {
  args: { required: true, helper: '' },
};

export const WithAction: Story = {
  args: { action: true, required: true, helper: '' },
};

export const ErrorState: Story = {
  args: { error: 'Enter a valid email address.', helper: '' },
};

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
    label: 'Display name',
    placeholder: 'Jane Cooper',
    helper: 'Shown on your public profile.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** Toggle the error to watch the message reveal/collapse with `SPRINGS.snappy`. */
export const ErrorReveal: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const field = create({
      label: 'Work email',
      placeholder: 'jane@acme.com',
      helper: 'We only use this for account recovery.',
      error: '',
      required: true,
      orientation: 'vertical',
      disabled: false,
      action: false,
    });

    const toggle = document.createElement('button');
    toggle.textContent = 'Toggle error';
    toggle.style.font = 'inherit';
    toggle.style.fontSize = 'var(--fx-text-sm)';
    toggle.style.padding = '6px 12px';
    toggle.style.borderRadius = 'var(--fx-radius-sm)';
    toggle.style.border = '1px solid var(--fx-border-strong)';
    toggle.style.background = 'var(--fx-surface-elevated)';
    toggle.style.color = 'var(--fx-ink)';
    toggle.addEventListener('click', () => {
      if (field.hasAttribute('error')) field.removeAttribute('error');
      else field.setAttribute('error', 'Enter a valid email address.');
    });

    wrapper.append(field, toggle);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix((theme) =>
      create(
        {
          label: 'Email address',
          placeholder: 'jane@acme.com',
          helper: '',
          error: 'Enter a valid email address.',
          required: true,
          orientation: 'vertical',
          disabled: false,
          action: true,
        },
        theme,
      ),
    ),
};
