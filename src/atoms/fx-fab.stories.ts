import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch7A } from '../organisms/batch-7a';
import type { FabAction, FxFab } from './fx-fab';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from './story-utils';

registerBatch7A();

interface FabArgs {
  icon: string;
  label: string;
  extended: boolean;
  variant: 'accent' | 'surface' | 'danger';
  size: 'md' | 'lg';
  disabled: boolean;
}

const SPEED_DIAL_ACTIONS: FabAction[] = [
  { id: 'note', label: 'New note', icon: 'edit' },
  { id: 'upload', label: 'Upload file', icon: 'upload' },
  { id: 'delete', label: 'Purge draft', icon: 'trash', variant: 'danger' },
];

const meta = {
  title: 'Atoms/FAB',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const fab = document.createElement('fx-fab') as FxFab;
    fab.setAttribute('icon', args.icon);
    fab.setAttribute('label', args.label);
    fab.setAttribute('variant', args.variant);
    fab.setAttribute('size', args.size);
    if (args.extended) fab.setAttribute('extended', '');
    if (args.disabled) fab.setAttribute('disabled', '');

    const log = document.createElement('p');
    log.textContent = 'fx-click: —';
    log.style.margin = '0';
    log.style.fontFamily = 'var(--fx-font-mono)';
    log.style.fontSize = '0.6875rem';
    log.style.color = 'var(--fx-ink-muted)';

    let count = 0;
    fab.addEventListener('fx-click', () => {
      count += 1;
      log.textContent = `fx-click: triggered (${count})`;
    });

    wrapper.append(
      caption('floating action button · 52/56px hit target · snappy press spring'),
      fab,
      log,
    );
    return wrapper;
  },
  argTypes: {
    icon: { control: 'text' },
    label: { control: 'text' },
    extended: { control: 'boolean' },
    variant: { control: 'select', options: ['accent', 'surface', 'danger'] },
    size: { control: 'select', options: ['md', 'lg'] },
    disabled: { control: 'boolean' },
  },
  args: {
    icon: 'plus',
    label: 'Create item',
    extended: false,
    variant: 'accent',
    size: 'md',
    disabled: false,
  },
} satisfies Meta<FabArgs>;

export default meta;
type Story = StoryObj<FabArgs>;

export const Default: Story = {};

export const Extended: Story = {
  args: {
    extended: true,
    icon: 'sparkles',
    label: 'Ask Copilot',
  },
};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const line = row('14px');

    const configs: Array<{ variant: 'accent' | 'surface' | 'danger'; size: 'md' | 'lg'; icon: string; label: string; extended?: boolean }> = [
      { variant: 'accent', size: 'md', icon: 'plus', label: 'Add' },
      { variant: 'surface', size: 'md', icon: 'edit', label: 'Compose' },
      { variant: 'danger', size: 'lg', icon: 'trash', label: 'Delete' },
      { variant: 'accent', size: 'lg', icon: 'send', label: 'Deploy', extended: true },
    ];

    for (const cfg of configs) {
      const fab = document.createElement('fx-fab') as FxFab;
      fab.setAttribute('variant', cfg.variant);
      fab.setAttribute('size', cfg.size);
      fab.setAttribute('icon', cfg.icon);
      fab.setAttribute('label', cfg.label);
      if (cfg.extended) fab.setAttribute('extended', '');
      line.append(fab);
    }

    wrapper.append(caption('accent · surface · danger · extended'), line);
    return wrapper;
  },
};

export const SpeedDial: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    const box = document.createElement('div');
    box.style.cssText =
      'position:relative;width:320px;height:260px;padding:20px;border:1px dashed var(--fx-border-strong);border-radius:14px;display:flex;align-items:flex-end;justify-content:flex-end;background:var(--fx-surface-elevated);';

    const fab = document.createElement('fx-fab') as FxFab;
    fab.setAttribute('icon', 'plus');
    fab.setAttribute('label', 'Quick actions');
    fab.actions = SPEED_DIAL_ACTIONS;

    const log = document.createElement('p');
    log.textContent = 'fx-action: —';
    log.style.margin = '0';
    log.style.fontFamily = 'var(--fx-font-mono)';
    log.style.fontSize = '0.6875rem';
    log.style.color = 'var(--fx-ink-muted)';

    fab.addEventListener('fx-action', (event) => {
      const detail = (event as CustomEvent<{ id: string }>).detail;
      log.textContent = `fx-action: { id: "${detail.id}" }`;
    });

    box.append(fab);
    wrapper.append(
      caption('speed dial · 35ms stagger · escape/outside close restores focus'),
      box,
      log,
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const line = row('12px');
      const a = document.createElement('fx-fab') as FxFab;
      a.setAttribute('icon', 'plus');
      a.setAttribute('label', 'Create');
      const b = document.createElement('fx-fab') as FxFab;
      b.setAttribute('variant', 'surface');
      b.setAttribute('extended', '');
      b.setAttribute('icon', 'sparkles');
      b.setAttribute('label', 'Assistant');
      line.append(a, b);
      return line;
    }),
};
