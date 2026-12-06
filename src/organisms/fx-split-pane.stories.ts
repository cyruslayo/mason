import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4c';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface SplitPaneArgs {
  orientation: 'horizontal' | 'vertical';
  position: number;
  min: number;
  max: number;
  defaultPosition: number;
  disabled: boolean;
}

const panePanel = (label: string, hint: string, tone: string): HTMLElement => {
  const box = document.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '6px';
  box.style.height = '100%';
  box.style.boxSizing = 'border-box';
  box.style.padding = '14px';
  box.style.background = tone;
  box.style.color = 'var(--fx-ink)';
  box.style.fontSize = 'var(--fx-text-sm, 0.8125rem)';
  const title = document.createElement('strong');
  title.textContent = label;
  const note = document.createElement('span');
  note.textContent = hint;
  note.style.color = 'var(--fx-ink-muted)';
  note.style.fontSize = '0.6875rem';
  box.append(title, note);
  return box;
};

const create = (args: SplitPaneArgs): HTMLElement => {
  const el = document.createElement('fx-split-pane');
  el.setAttribute('orientation', args.orientation);
  el.setAttribute('position', String(args.position));
  el.setAttribute('min', String(args.min));
  el.setAttribute('max', String(args.max));
  el.setAttribute('default-position', String(args.defaultPosition));
  if (args.disabled) el.setAttribute('disabled', '');
  el.style.width = '100%';
  el.style.height = args.orientation === 'horizontal' ? '260px' : '320px';
  el.style.borderRadius = 'var(--fx-radius-lg, 14px)';
  el.style.border = '1px solid var(--fx-border)';
  el.style.overflow = 'hidden';

  const start = panePanel(
    'Explorer',
    args.orientation === 'horizontal' ? 'drag the divider →' : 'drag the divider ↓',
    'var(--fx-surface-elevated)',
  );
  start.slot = 'start';
  const end = panePanel('Editor', 'Arrow keys nudge · double-click resets', 'var(--fx-surface)');
  end.slot = 'end';
  el.append(start, end);
  return el;
};

const log = (host: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-resize: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-resize', (event) => {
    const detail = (event as CustomEvent<{ position: number }>).detail;
    output.textContent = `fx-resize: { position: ${detail.position.toFixed(2)} }`;
  });

  return output;
};

const meta = {
  title: 'Organisms/SplitPane',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '680px';
    const pane = create(args);
    wrapper.append(caption('pointer drag · ArrowLeft/Right + Shift · double-click reset'), pane, log(pane));
    return wrapper;
  },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    position: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    min: { control: { type: 'number', min: 0, max: 100 } },
    max: { control: { type: 'number', min: 0, max: 100 } },
    defaultPosition: { control: { type: 'number', min: 0, max: 100 } },
    disabled: { control: 'boolean' },
  },
  args: {
    orientation: 'horizontal',
    position: 50,
    min: 15,
    max: 85,
    defaultPosition: 50,
    disabled: false,
  },
} satisfies Meta<SplitPaneArgs>;

export default meta;
type Story = StoryObj<SplitPaneArgs>;

export const Horizontal: Story = {};

export const Vertical: Story = {
  args: { orientation: 'vertical', position: 40 },
};

export const Constrained: Story = {
  args: { position: 70, min: 30, max: 70, defaultPosition: 55 },
};

export const Disabled: Story = {
  args: { disabled: true, position: 55 },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.display = 'flex';
      box.style.flexDirection = 'column';
      box.style.gap = '16px';
      box.style.width = '100%';
      box.append(
        create({
          orientation: 'horizontal',
          position: 42,
          min: 15,
          max: 85,
          defaultPosition: 50,
          disabled: false,
        }),
        create({
          orientation: 'vertical',
          position: 58,
          min: 20,
          max: 80,
          defaultPosition: 50,
          disabled: false,
        }),
      );
      return box;
    }),
};
