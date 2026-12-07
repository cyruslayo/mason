import type { Meta, StoryObj } from '@storybook/html-vite';

import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';
import { registerBatch8A } from './batch-8a';
import { confirmDialog, type ConfirmDialogVariant, type FxConfirmDialog } from './fx-confirm-dialog';

registerBatch8A();

interface ConfirmDialogArgs {
  heading: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  variant: ConfirmDialogVariant;
  icon: string;
  confirmText: string;
}

const meta = {
  title: 'Molecules/Confirm Dialog',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    const trigger = document.createElement('fx-button');
    trigger.setAttribute(
      'variant',
      args.variant === 'danger' ? 'secondary' : 'primary',
    );
    trigger.textContent = 'Open confirmDialog()';
    const out = caption('Result: —');

    trigger.addEventListener('click', async () => {
      const result = await confirmDialog({
        heading: args.heading,
        message: args.message,
        confirmLabel: args.confirmLabel,
        cancelLabel: args.cancelLabel,
        variant: args.variant,
        icon: args.icon || undefined,
        confirmText: args.confirmText || undefined,
      });
      out.textContent = `Result: ${result}`;
    });

    wrapper.append(trigger, out);
    return wrapper;
  },
  argTypes: {
    heading: { control: 'text' },
    message: { control: 'text' },
    confirmLabel: { control: 'text' },
    cancelLabel: { control: 'text' },
    variant: { control: 'inline-radio', options: ['default', 'danger', 'warning'] },
    icon: { control: 'text' },
    confirmText: { control: 'text' },
  },
  args: {
    heading: 'Archive workspace?',
    message: 'Members will lose write access until an admin restores this workspace.',
    confirmLabel: 'Archive',
    cancelLabel: 'Cancel',
    variant: 'default',
    icon: 'archive',
    confirmText: '',
  },
} satisfies Meta<ConfirmDialogArgs>;

export default meta;
type Story = StoryObj<ConfirmDialogArgs>;

export const Default: Story = {};

export const DangerWithConfirmText: Story = {
  args: {
    heading: 'Delete production cluster?',
    message: 'This permanently destroys all snapshots and active deployments.',
    confirmLabel: 'Delete cluster',
    cancelLabel: 'Keep cluster',
    variant: 'danger',
    icon: 'trash',
    confirmText: 'DELETE',
  },
};

export const Warning: Story = {
  args: {
    heading: 'Rotate API signing key?',
    message: 'Existing webhooks will fail verification until updated.',
    confirmLabel: 'Rotate key',
    cancelLabel: 'Cancel',
    variant: 'warning',
    icon: 'alert-triangle',
    confirmText: '',
  },
};

export const Declarative: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    const dialog = document.createElement('fx-confirm-dialog') as FxConfirmDialog;
    dialog.setAttribute('heading', 'Publish release v1.3.0?');
    dialog.setAttribute('message', 'Package will be promoted to the public registry.');
    dialog.setAttribute('confirm-label', 'Publish');
    dialog.setAttribute('icon', 'rocket');

    const trigger = document.createElement('fx-button');
    trigger.setAttribute('variant', 'primary');
    trigger.textContent = 'Show declarative dialog';
    const out = caption('Event: —');

    trigger.addEventListener('click', async () => {
      const ok = await dialog.show();
      out.textContent = `Promise resolved: ${ok}`;
    });

    dialog.addEventListener('fx-confirm', () => {
      out.textContent = 'fx-confirm';
    });
    dialog.addEventListener('fx-cancel', () => {
      out.textContent = 'fx-cancel';
    });

    wrapper.append(trigger, dialog, out);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const btn = document.createElement('fx-button');
      btn.setAttribute('variant', 'secondary');
      btn.textContent = 'Trigger danger confirm';
      btn.addEventListener('click', () => {
        void confirmDialog({
          heading: 'Delete item?',
          message: 'This action cannot be undone.',
          confirmLabel: 'Delete',
          variant: 'danger',
          icon: 'trash',
        });
      });
      return btn;
    }),
};
