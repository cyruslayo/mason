import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2d';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

type Errorable = HTMLElement & { triggerError(message?: string): void };

interface PasswordArgs {
  label: string;
  placeholder: string;
  value: string;
  helper: string;
  error: string;
  disabled: boolean;
  revealable: boolean;
  withStrength: boolean;
}

/** A decoupled stand-in for a Batch 2C meter dropped into the strength slot. */
const strengthMeter = (score: number): HTMLElement => {
  const wrapper = document.createElement('div');
  wrapper.setAttribute('slot', 'strength');
  wrapper.style.display = 'flex';
  wrapper.style.alignItems = 'center';
  wrapper.style.gap = '8px';

  const track = document.createElement('span');
  track.style.display = 'flex';
  track.style.gap = '4px';
  track.style.flex = '1';

  for (let index = 0; index < 4; index += 1) {
    const seg = document.createElement('span');
    seg.style.height = '4px';
    seg.style.flex = '1';
    seg.style.borderRadius = '999px';
    seg.style.background =
      index < score
        ? score >= 3
          ? 'var(--fx-success)'
          : 'var(--fx-accent)'
        : 'var(--fx-border-strong)';
    track.append(seg);
  }

  const text = document.createElement('span');
  text.textContent = score >= 3 ? 'Strong' : 'Weak';
  text.style.fontFamily = 'var(--fx-font-mono)';
  text.style.fontSize = '0.6875rem';
  text.style.color = 'var(--fx-ink-muted)';

  wrapper.append(track, text);
  return wrapper;
};

const create = (args: PasswordArgs): Errorable => {
  const node = document.createElement('fx-password-input') as Errorable;
  node.setAttribute('label', args.label);
  node.setAttribute('placeholder', args.placeholder);
  node.setAttribute('value', args.value);
  if (args.helper) node.setAttribute('helper', args.helper);
  if (args.error) node.setAttribute('error', args.error);
  setFlag(node, 'disabled', args.disabled);
  node.setAttribute('revealable', args.revealable ? 'true' : 'false');
  if (args.withStrength) node.append(strengthMeter(args.value.length > 12 ? 4 : 2));
  node.style.width = '360px';
  return node;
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
  title: 'Atoms/Password Input',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    let field: Errorable | null = null;

    field = create(args);
    const line = row();
    line.append(shakeButton(() => field, 'Password must include a number'), field);

    wrapper.append(line);
    wrapper.append(caption('mask-wave reveal · eye micro-transition · strength slot'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'text' },
    helper: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    revealable: { control: 'boolean' },
    withStrength: { control: 'boolean' },
  },
  args: {
    label: 'Password',
    placeholder: 'Create a password',
    value: 'correct-horse-battery',
    helper: 'At least 12 characters.',
    error: '',
    disabled: false,
    revealable: true,
    withStrength: true,
  },
} satisfies Meta<PasswordArgs>;

export default meta;
type Story = StoryObj<PasswordArgs>;

export const Default: Story = {};

export const Hidden: Story = {
  args: { value: '' },
};

export const WithError: Story = {
  args: { value: 'short', error: 'Password must include a number.', helper: '' },
};

export const NotRevealable: Story = {
  args: { revealable: false, helper: 'Reveal is disabled by policy.' },
};

export const Disabled: Story = {
  args: { disabled: true, helper: 'Managed by your organisation.' },
};

export const LightDark: Story = {
  name: 'Light / Dark',
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(
      themeMatrix(() =>
        create({
          label: 'Password',
          placeholder: 'Create a password',
          value: 'correct-horse-battery',
          helper: 'At least 12 characters.',
          error: '',
          disabled: false,
          revealable: true,
          withStrength: true,
        }),
      ),
    );
    return wrapper;
  },
};
