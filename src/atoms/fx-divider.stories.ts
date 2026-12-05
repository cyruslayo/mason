import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-divider';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from './story-utils';

type Orientation = 'horizontal' | 'vertical';

interface DividerArgs {
  orientation: Orientation;
  inset: boolean;
  label: string;
}

const create = (args: DividerArgs): HTMLElement => {
  const node = document.createElement('fx-divider');
  node.setAttribute('orientation', args.orientation);
  if (args.label) node.setAttribute('label', args.label);
  if (args.inset) node.setAttribute('inset', '');
  return node;
};

const meta = {
  title: 'Atoms/Divider',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.append(create(args));
    wrapper.append(caption(`orientation ${args.orientation} · role=separator · aria-orientation`));
    return wrapper;
  },
  argTypes: {
    orientation: { control: { type: 'inline-radio' }, options: ['horizontal', 'vertical'] },
    inset: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    orientation: 'horizontal',
    inset: false,
    label: '',
  },
} satisfies Meta<DividerArgs>;

export default meta;
type Story = StoryObj<DividerArgs>;

export const Default: Story = {};

export const WithLabel: Story = {
  args: { label: 'Section' },
};

export const Inset: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.append(caption('inset hairlines align with padded content'));
    const plain = create({ orientation: 'horizontal', inset: false, label: 'full bleed' });
    const inset = create({ orientation: 'horizontal', inset: true, label: 'inset' });
    wrapper.append(plain, inset);
    return wrapper;
  },
};

export const SlottedLabel: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.append(caption('label supplied through the default slot'));
    const node = document.createElement('fx-divider');
    node.textContent = 'April 2026';
    wrapper.append(node);
    return wrapper;
  },
};

export const Vertical: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.append(caption('vertical dividers stretch to the flex row height'));

    const line = document.createElement('div');
    line.style.display = 'flex';
    line.style.alignItems = 'stretch';
    line.style.gap = '18px';
    line.style.height = '96px';
    line.style.padding = '8px 18px';
    line.style.borderRadius = '10px';
    line.style.background = 'var(--fx-surface-elevated)';

    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.flexDirection = 'column';
    left.style.justifyContent = 'center';
    left.style.gap = '4px';
    left.innerHTML =
      '<strong style="font-size:0.875rem;">Inbound</strong><span style="font-size:0.8125rem;color:var(--fx-ink-muted);">1,204 req/s</span>';

    const divider = create({ orientation: 'vertical', inset: false, label: '' });

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.flexDirection = 'column';
    right.style.justifyContent = 'center';
    right.style.gap = '4px';
    right.innerHTML =
      '<strong style="font-size:0.875rem;">Outbound</strong><span style="font-size:0.8125rem;color:var(--fx-ink-muted);">986 req/s</span>';

    line.append(left, divider, right);
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const col = document.createElement('div');
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.gap = '18px';
      col.style.width = '100%';
      col.append(
        create({ orientation: 'horizontal', inset: false, label: 'plain' }),
        create({ orientation: 'horizontal', inset: true, label: 'inset' }),
      );
      return col;
    }),
};
