import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import type { FxDialog } from './fx-dialog';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

type DialogSize = 'sm' | 'md' | 'lg';

interface DialogArgs {
  title: string;
  description: string;
  size: DialogSize;
  dismissible: boolean;
}

const makeButton = (label: string): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.style.cssText =
    'display:inline-flex;align-items:center;height:34px;padding:0 14px;border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;';
  return button;
};

const makeTrigger = (label: string): HTMLButtonElement => {
  const button = makeButton(label);
  button.style.cssText +=
    'border-radius:var(--fx-radius-pill);padding:0 16px;border-color:var(--fx-accent);color:var(--fx-ink);';
  return button;
};

const createPanel = (args: DialogArgs): { wrap: HTMLElement; dialog: FxDialog } => {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'flex-start';
  wrap.style.gap = '12px';

  const trigger = makeTrigger('Open dialog');

  const dialog = document.createElement('fx-dialog') as FxDialog;
  dialog.setAttribute('heading', args.title);
  dialog.setAttribute('description', args.description);
  dialog.setAttribute('size', args.size);
  if (!args.dismissible) dialog.setAttribute('dismissible', 'false');

  const body = document.createElement('p');
  body.style.margin = '0';
  body.textContent =
    'Dialogs run on the native <dialog> element, so the top layer, focus trap and backdrop come from the platform. Escape and a backdrop click dismiss unless dismissible="false".';

  const cancel = makeButton('Cancel');
  cancel.setAttribute('slot', 'footer');
  cancel.addEventListener('click', () => dialog.hide('cancel'));

  const confirm = makeButton('Publish');
  confirm.setAttribute('slot', 'footer');
  confirm.addEventListener('click', () => dialog.hide('confirm'));

  dialog.append(body, cancel, confirm);
  trigger.addEventListener('click', () => dialog.show());

  wrap.append(trigger, dialog);
  return { wrap, dialog };
};

const attachLog = (host: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-open / fx-close: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-open', () => {
    output.textContent = 'fx-open';
  });
  host.addEventListener('fx-close', (event) => {
    const detail = (event as CustomEvent<{ reason: string }>).detail;
    output.textContent = `fx-close: { reason: "${detail.reason}" }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Dialog',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const { wrap } = createPanel(args);
    wrapper.append(caption('showModal() · Escape · backdrop · close button'), wrap, attachLog(wrap));
    return wrapper;
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    dismissible: { control: 'boolean' },
  },
  args: {
    title: 'Publish changes',
    description: 'This will deploy the current draft to production.',
    size: 'md',
    dismissible: true,
  },
} satisfies Meta<DialogArgs>;

export default meta;
type Story = StoryObj<DialogArgs>;

export const Default: Story = {};

export const Small: Story = {
  args: { size: 'sm', title: 'Discard draft?', description: 'This cannot be undone.' },
};

export const Large: Story = {
  args: {
    size: 'lg',
    title: 'Review release',
    description: 'Nine molecules changed across navigation and overlays.',
  },
};

export const NonDismissible: Story = {
  args: {
    dismissible: false,
    title: 'Unsaved changes',
    description: 'Backdrop and Escape are disabled — choose an action below.',
  },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const { wrap } = createPanel(args);
    wrapper.append(
      caption('dismissible="false" · Escape + backdrop ignored · footer closes'),
      wrap,
      attachLog(wrap),
    );
    return wrapper;
  },
};

export const AllSizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexWrap = 'wrap';
    row.style.gap = '20px';

    (['sm', 'md', 'lg'] as const).forEach((size) => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '8px';
      column.append(
        caption(`${size}`),
        createPanel({
          title: `${size.toUpperCase()} dialog`,
          description: 'Measured against the same spatial spring.',
          size,
          dismissible: true,
        }).wrap,
      );
      row.append(column);
    });

    wrapper.append(row);
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const { wrap } = createPanel({
        title: 'Themed dialog',
        description: 'Tokens resolve from the surrounding theme panel.',
        size: 'md',
        dismissible: true,
      });
      return wrap;
    }),
};
