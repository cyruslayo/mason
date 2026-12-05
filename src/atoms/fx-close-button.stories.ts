import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-close-button';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Size = 'sm' | 'md' | 'lg';

interface CloseArgs {
  label: string;
  size: Size;
  disabled: boolean;
}

const create = (args: CloseArgs): HTMLElement => {
  const node = document.createElement('fx-close-button');
  node.setAttribute('label', args.label);
  node.setAttribute('size', args.size);
  setFlag(node, 'disabled', args.disabled);
  return node;
};

const meta = {
  title: 'Atoms/CloseButton',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(caption('hover rotates the glyph 90° · fires bubbling, composed fx-close'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Close',
    size: 'md',
    disabled: false,
  },
} satisfies Meta<CloseArgs>;

export default meta;
type Story = StoryObj<CloseArgs>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('sm · 28px · md · 34px · lg · 40px'));
    const line = row();
    for (const size of ['sm', 'md', 'lg'] as const) {
      line.append(create({ label: `Close ${size}`, size, disabled: false }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Disabled: Story = {
  args: { disabled: true, label: 'Cannot dismiss' },
};

export const EventLog: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const log = caption('waiting for fx-close…');
    const button = create({ label: 'Dismiss dialog', size: 'lg', disabled: false });
    button.addEventListener('fx-close', () => {
      log.textContent = `fx-close fired at ${new Date().toLocaleTimeString()}`;
    });
    wrapper.append(button, log);
    return wrapper;
  },
};

export const InChips: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(caption('drops into compact chips and toolbars'));

    const line = row('10px');
    for (const text of ['precision', 'darkroom', 'kinetic'] as const) {
      const chip = document.createElement('span');
      chip.style.display = 'inline-flex';
      chip.style.alignItems = 'center';
      chip.style.gap = '4px';
      chip.style.padding = '2px 4px 2px 10px';
      chip.style.borderRadius = '999px';
      chip.style.background = 'var(--fx-surface-elevated)';
      chip.style.border = '1px solid var(--fx-border-strong)';
      chip.style.color = 'var(--fx-ink)';
      chip.style.fontSize = '0.8125rem';
      chip.textContent = text;
      chip.append(create({ label: `Remove ${text}`, size: 'sm', disabled: false }));
      line.append(chip);
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('10px');
      for (const size of ['sm', 'md', 'lg'] as const) {
        line.append(create({ label: `${size} close`, size, disabled: false }));
      }
      return line;
    }),
};
