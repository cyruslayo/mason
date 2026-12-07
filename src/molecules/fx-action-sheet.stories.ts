import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch7B } from './batch-7b';

registerBatch7B();
import type { ActionSheetItem, FxActionSheet } from './fx-action-sheet';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

const DEFAULT_ACTIONS: ActionSheetItem[] = [
  { id: 'share', label: 'Share link', icon: 'share' },
  { id: 'duplicate', label: 'Duplicate item', icon: 'copy' },
  { id: 'archive', label: 'Archive', icon: 'folder' },
  { id: 'delete', label: 'Delete permanently', icon: 'trash', destructive: true },
];

const buildSheetDemo = (
  heading: string,
  description: string,
  actions: ActionSheetItem[],
): HTMLElement => {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;align-items:flex-start;gap:12px;';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.textContent = 'Open Action Sheet';
  trigger.style.cssText =
    'min-height:44px;padding:0 16px;border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;';

  const sheet = document.createElement('fx-action-sheet') as FxActionSheet;
  if (heading) sheet.heading = heading;
  if (description) sheet.description = description;
  sheet.actions = actions;

  const log = document.createElement('p');
  log.textContent = 'fx-select / fx-close: —';
  log.style.cssText =
    'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';

  trigger.addEventListener('click', () => sheet.show());
  sheet.addEventListener('fx-select', (e) => {
    const detail = (e as CustomEvent<{ id: string }>).detail;
    log.textContent = `fx-select: { id: "${detail.id}" }`;
  });
  sheet.addEventListener('fx-close', (e) => {
    const detail = (e as CustomEvent<{ reason: string }>).detail;
    log.textContent += ` · fx-close: { reason: "${detail.reason}" }`;
  });

  wrap.append(trigger, sheet, log);
  return wrap;
};

const meta = {
  title: 'Molecules/ActionSheet',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.boxSizing = 'border-box';
    wrapper.append(
      caption('native <dialog> top-layer · >=48px items · focus restoration'),
      buildSheetDemo(
        'Project actions',
        'Choose an action for this workspace item.',
        DEFAULT_ACTIONS,
      ),
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const DestructiveConfirm: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.boxSizing = 'border-box';
    wrapper.append(
      caption('destructive confirmation pattern'),
      buildSheetDemo(
        'Delete 3 selected items?',
        'This action cannot be undone.',
        [{ id: 'confirm-delete', label: 'Delete 3 items', icon: 'trash', destructive: true }],
      ),
    );
    return wrapper;
  },
};

export const WithIcons: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.style.boxSizing = 'border-box';
    wrapper.append(
      caption('icon-led action rows'),
      buildSheetDemo('Export options', '', [
        { id: 'pdf', label: 'Export as PDF', icon: 'file' },
        { id: 'download', label: 'Download archive', icon: 'download' },
        { id: 'disabled', label: 'Sync to cloud (offline)', icon: 'upload', disabled: true },
      ]),
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() =>
      buildSheetDemo('Quick actions', 'Select an option below.', DEFAULT_ACTIONS),
    ),
};
