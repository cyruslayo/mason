import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch7B } from './batch-7b';

registerBatch7B();
import type { FxSwipeRow, SwipeAction } from './fx-swipe-row';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

const LEADING: SwipeAction[] = [
  { id: 'pin', label: 'Pin', icon: 'pin', variant: 'accent' },
];

const TRAILING: SwipeAction[] = [
  { id: 'archive', label: 'Archive', icon: 'folder', variant: 'neutral' },
  { id: 'delete', label: 'Delete', icon: 'trash', variant: 'danger' },
];

const makeSwipeRow = (
  heading: string,
  description: string,
  fullSwipe = false,
): { row: FxSwipeRow; item: HTMLElement } => {
  const row = document.createElement('fx-swipe-row') as FxSwipeRow;
  row.leadingActions = LEADING;
  row.trailingActions = TRAILING;
  if (fullSwipe) row.setAttribute('full-swipe', '');

  const item = document.createElement('fx-list-item');
  item.setAttribute('heading', heading);
  item.setAttribute('description', description);
  item.setAttribute('icon', 'mail');
  item.setAttribute('value', '2m');
  row.append(item);
  return { row, item };
};

const meta = {
  title: 'Molecules/SwipeRow',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    const { row } = makeSwipeRow(
      'Release v1.2 readiness',
      'Swipe left for Archive / Delete, or right to Pin.',
    );

    const log = document.createElement('p');
    log.textContent = 'fx-swipe-action: —';
    log.style.cssText =
      'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';
    row.addEventListener('fx-swipe-action', (e) => {
      const detail = (e as CustomEvent<{ id: string; side: string }>).detail;
      log.textContent = `fx-swipe-action: { id: "${detail.id}", side: "${detail.side}" }`;
    });

    wrapper.append(
      caption('spring-driven swipe-to-reveal · touch-action: pan-y'),
      row,
      log,
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const MailInbox: Story = {};

export const FullSwipeDelete: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    const { row } = makeSwipeRow(
      'Draft: Q4 Roadmap',
      'Drag past 58% width to trigger primary action on release.',
      true,
    );
    const log = document.createElement('p');
    log.textContent = 'fx-swipe-action: —';
    log.style.cssText =
      'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';
    row.addEventListener('fx-swipe-action', (e) => {
      const detail = (e as CustomEvent<{ id: string; side: string }>).detail;
      log.textContent = `fx-swipe-action: { id: "${detail.id}", side: "${detail.side}" }`;
    });
    wrapper.append(caption('full-swipe="true" · 58% width trigger'), row, log);
    return wrapper;
  },
};

export const KeyboardAccessible: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    const { row } = makeSwipeRow(
      'Security alert',
      'Focus row and press ArrowLeft / ArrowRight / Escape, or use buttons.',
    );

    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
    [
      { label: 'Open Leading', fn: () => row.openLeading() },
      { label: 'Open Trailing', fn: () => row.openTrailing() },
      { label: 'Close', fn: () => row.close() },
    ].forEach(({ label, fn }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.style.cssText =
        'height:36px;padding:0 12px;border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;';
      btn.addEventListener('click', fn);
      bar.append(btn);
    });

    wrapper.append(caption('keyboard & button fallback for non-touch users'), bar, row);
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const { row } = makeSwipeRow('Build succeeded', 'Deployed to staging 4m ago.');
      return row;
    }),
};
