import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch7B } from './batch-7b';

registerBatch7B();
import type { FxPullToRefresh } from './fx-pull-to-refresh';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

const buildPullDemo = (customLabels = false): HTMLElement => {
  const container = document.createElement('div');
  container.style.cssText = 'display:flex;flex-direction:column;gap:10px;width:100%;';

  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';

  const triggerBtn = document.createElement('button');
  triggerBtn.type = 'button';
  triggerBtn.textContent = 'Refresh Feed';
  triggerBtn.style.cssText =
    'min-height:44px;padding:0 14px;border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);cursor:pointer;';

  const status = document.createElement('span');
  status.textContent = 'Updated 0 times';
  status.style.cssText =
    'font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';

  toolbar.append(triggerBtn, status);

  const ptr = document.createElement('fx-pull-to-refresh') as FxPullToRefresh;
  ptr.style.cssText =
    'height:260px;border:1px solid var(--fx-border);border-radius:var(--fx-radius-lg);background:var(--fx-surface);';
  if (customLabels) {
    ptr.setAttribute('pull-label', 'Drag down to sync');
    ptr.setAttribute('release-label', 'Let go to sync');
    ptr.setAttribute('refreshing-label', 'Syncing feed…');
  }

  const list = document.createElement('fx-list');
  list.setAttribute('variant', 'plain');
  ['Deployment #412 passed', 'Design tokens synced', 'Mobile audit completed', 'PR #89 merged'].forEach(
    (title, i) => {
      const item = document.createElement('fx-list-item');
      item.setAttribute('heading', title);
      item.setAttribute('description', `Activity event #${i + 1}`);
      item.setAttribute('icon', 'check');
      list.append(item);
    },
  );
  ptr.append(list);

  let count = 0;
  ptr.addEventListener('fx-refresh', (e) => {
    const detail = (e as CustomEvent<{ complete: () => void }>).detail;
    window.setTimeout(() => {
      count += 1;
      status.textContent = `Updated ${count} time${count === 1 ? '' : 's'}`;
      detail.complete();
    }, 650);
  });

  triggerBtn.addEventListener('click', () => ptr.triggerRefresh());

  container.append(toolbar, ptr);
  return container;
};

const meta = {
  title: 'Molecules/PullToRefresh',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    wrapper.append(
      caption('rubber-band overscroll · spring return · keyboard triggerRefresh()'),
      buildPullDemo(false),
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const FeedRefresh: Story = {};

export const CustomLabels: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    wrapper.append(caption('custom pull / release / refreshing labels'), buildPullDemo(true));
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () => themeMatrix(() => buildPullDemo(false)),
};
