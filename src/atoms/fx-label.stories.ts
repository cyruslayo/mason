import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2d';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface LabelArgs {
  text: string;
  required: boolean;
  disabled: boolean;
  helper: string;
  error: string;
  withControl: boolean;
}

const create = (args: LabelArgs): HTMLElement => {
  const label = document.createElement('fx-label');
  label.textContent = args.text;
  setFlag(label, 'required', args.required);
  setFlag(label, 'disabled', args.disabled);
  if (args.helper) label.setAttribute('helper', args.helper);
  if (args.error) label.setAttribute('error', args.error);

  if (args.withControl) {
    const field = document.createElement('fx-input');
    field.setAttribute('slot', 'control');
    field.setAttribute('placeholder', 'you@studio.com');
    field.style.width = '300px';
    label.append(field);
  }

  return label;
};

const meta = {
  title: 'Atoms/Label',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(themeMatrix(() => create(args)));
    wrapper.append(caption('accent asterisk · helper / error rhythm · optional control slot'));
    return wrapper;
  },
  argTypes: {
    text: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    helper: { control: 'text' },
    error: { control: 'text' },
    withControl: { control: 'boolean' },
  },
  args: {
    text: 'Work email',
    required: true,
    disabled: false,
    helper: 'We only use this for deploy notifications.',
    error: '',
    withControl: true,
  },
} satisfies Meta<LabelArgs>;

export default meta;
type Story = StoryObj<LabelArgs>;

export const Default: Story = {};

export const WithError: Story = {
  args: { error: 'That address is missing a domain.', helper: '' },
};

export const Disabled: Story = {
  args: { disabled: true, helper: 'Managed by your organisation.' },
};

export const AllStates: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '24px' });

    wrapper.append(caption('required + helper'));
    wrapper.append(
      create({ text: 'Work email', required: true, disabled: false, helper: 'Private to your workspace.', error: '', withControl: false }),
    );

    wrapper.append(caption('error overrides helper'));
    wrapper.append(
      create({ text: 'Work email', required: true, disabled: false, helper: '', error: 'That address is missing a domain.', withControl: false }),
    );

    wrapper.append(caption('optional'));
    wrapper.append(
      create({ text: 'Referral code', required: false, disabled: false, helper: 'Optional.', error: '', withControl: false }),
    );

    wrapper.append(caption('disabled'));
    wrapper.append(
      create({ text: 'Organisation', required: false, disabled: true, helper: 'Managed by your admin.', error: '', withControl: false }),
    );

    return wrapper;
  },
};
