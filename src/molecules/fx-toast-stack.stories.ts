import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-toast-stack';
import type { FxToastStack } from './fx-toast-stack';
import '../tokens/tokens.css';
import { caption, row, stage } from '../atoms/story-utils';

interface ToastArgs {
  position: 'bottom-right' | 'top-right' | 'bottom-center';
}

const create = (args: ToastArgs): FxToastStack => {
  const node = document.createElement('fx-toast-stack') as FxToastStack;
  node.setAttribute('position', args.position);
  return node;
};

const button = (label: string, onClick: () => void): HTMLButtonElement => {
  const node = document.createElement('button');
  node.textContent = label;
  node.style.cssText = [
    'height:34px',
    'padding:0 14px',
    'border-radius:10px',
    'border:1px solid var(--fx-border-strong)',
    'background:var(--fx-surface-elevated)',
    'color:var(--fx-ink)',
    'font:inherit',
    'font-size:0.8125rem',
    'cursor:pointer',
  ].join(';');
  node.addEventListener('click', onClick);
  return node;
};

const watcher = (stack: FxToastStack): HTMLElement => {
  const output = document.createElement('p');
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  const update = (): void => {
    const count = stack.shadowRoot?.querySelectorAll('.toast:not([data-dismissing])').length ?? 0;
    output.textContent = `${count} toast${count === 1 ? '' : 's'} live`;
  };

  update();
  const observer = new MutationObserver(update);
  // The shadow root exists after the first connect, so defer one frame.
  requestAnimationFrame(() => {
    if (stack.shadowRoot) {
      observer.observe(stack.shadowRoot, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-dismissing'],
      });
    }
  });

  return output;
};

const meta = {
  title: 'Molecules/Toast Stack',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const stack = create(args);

    const controls = row('10px');
    controls.append(
      button('Info', () =>
        stack.show({ title: 'Sync queued', description: 'Row 42 will publish shortly.' }),
      ),
      button('Success', () =>
        stack.show({ title: 'Changes saved', variant: 'success', description: 'Release v2.14.0 is live.' }),
      ),
      button('Danger', () =>
        stack.show({
          title: 'Deploy failed',
          variant: 'danger',
          description: 'Rollback did not complete. Manual review required.',
        }),
      ),
      button('Rapid fire', () => {
        stack.show({ title: 'First', description: 'Stacking…' });
        window.setTimeout(() => stack.show({ title: 'Second', variant: 'success' }), 140);
        window.setTimeout(
          () => stack.show({ title: 'Third', description: 'FLIP reflow keeps this smooth.' }),
          280,
        );
      }),
      button('Clear', () => stack.dismissAll()),
    );

    wrapper.append(
      caption('fire toasts · danger never auto-dismisses'),
      controls,
      watcher(stack),
      stack,
    );

    return wrapper;
  },
  argTypes: {
    position: {
      control: 'inline-radio',
      options: ['bottom-right', 'top-right', 'bottom-center'],
    },
  },
  args: {
    position: 'bottom-right',
  },
} satisfies Meta<ToastArgs>;

export default meta;
type Story = StoryObj<ToastArgs>;

export const BottomRight: Story = {};

export const TopRight: Story = {
  args: { position: 'top-right' },
};

export const BottomCenter: Story = {
  args: { position: 'bottom-center' },
};

/**
 * Long-lived toasts: hover or focus any toast to pause its countdown hairline.
 * Danger has no timer at all, so it stays until dismissed.
 */
export const LongDuration: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const stack = create({ position: 'bottom-right' });

    const controls = row('10px');
    controls.append(
      button('Info · 20s', () =>
        stack.show({ title: 'Long task running', description: 'Hover me to hold the timer.', duration: 20000 }),
      ),
      button('Danger · manual', () =>
        stack.show({ title: 'Disk almost full', variant: 'danger', description: 'No timer: dismiss explicitly.' }),
      ),
    );

    wrapper.append(caption('20s duration · hover to pause the countdown'), controls, stack);

    return wrapper;
  },
};
