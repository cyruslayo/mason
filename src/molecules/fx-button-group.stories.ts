import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3x';
import type { FxButtonGroup } from '../molecules/fx-button-group';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface GroupArgs {
  orientation: 'horizontal' | 'vertical';
  size: 'sm' | 'md' | 'lg';
  selection: 'none' | 'single' | 'multiple';
  attached: boolean;
  disabled: boolean;
  items: Array<{ value: string; label: string; icon?: string; disabled?: boolean }>;
}

const ALIGN_ITEMS = [
  { value: 'left', label: 'Left', icon: 'panel-left' },
  { value: 'center', label: 'Center', icon: 'filter' },
  { value: 'right', label: 'Right', icon: 'more-horizontal' },
];

const create = (args: GroupArgs, value?: string): FxButtonGroup => {
  const node = document.createElement('fx-button-group') as FxButtonGroup;
  node.setAttribute('orientation', args.orientation);
  node.setAttribute('size', args.size);
  node.setAttribute('selection', args.selection);
  if (value) node.setAttribute('value', value);
  if (!args.attached) node.setAttribute('attached', 'false');
  setFlag(node, 'disabled', args.disabled);
  node.setAttribute('items', JSON.stringify(args.items));
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  node.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value: string; values: string[] }>).detail;
    output.textContent = `fx-change: { value: "${detail.value}", values: [${detail.values.join(', ')}] }`;
  });
  return output;
};

const base: GroupArgs = {
  orientation: 'horizontal',
  size: 'md',
  selection: 'single',
  attached: true,
  disabled: false,
  items: ALIGN_ITEMS,
};

const meta = {
  title: 'Molecules/Button Group',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const node = create(args, 'left');
    wrapper.append(node, log(node));
    return wrapper;
  },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    selection: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    attached: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<GroupArgs>;

export default meta;
type Story = StoryObj<GroupArgs>;

export const SingleSelect: Story = {
  args: { selection: 'single' },
};

export const MultipleSelect: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = create(
      {
        ...base,
        selection: 'multiple',
        items: [
          { value: 'bold', label: 'Bold', icon: 'bold' },
          { value: 'italic', label: 'Italic', icon: 'italic' },
          { value: 'underline', label: 'Underline', icon: 'underline' },
          { value: 'link', label: 'Link', icon: 'link' },
        ],
      },
      'bold,italic',
    );
    wrapper.append(caption('multiple: independent toggles · ArrowLeft/Right roving focus'), node, log(node));
    return wrapper;
  },
};

export const ActionCluster: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = create({
      ...base,
      selection: 'none',
      items: [
        { value: 'cut', label: 'Copy', icon: 'copy' },
        { value: 'share', label: 'Share', icon: 'share' },
        { value: 'trash', label: 'Delete', icon: 'trash' },
      ],
    });
    wrapper.append(caption('selection="none": action cluster · press rebound only'), node, log(node));
    return wrapper;
  },
};

export const Vertical: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = create({
      ...base,
      orientation: 'vertical',
      items: [
        { value: 'home', label: 'Home', icon: 'home' },
        { value: 'library', label: 'Library', icon: 'folder' },
        { value: 'settings', label: 'Settings', icon: 'settings' },
      ],
    });
    wrapper.append(caption('vertical: Up/Down roving focus · corners rounded top/bottom only'), node, log(node));
    return wrapper;
  },
};

export const Detached: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = create({ ...base, attached: false }, 'center');
    wrapper.append(caption('attached="false": gap + full rounding per item'), node, log(node));
    return wrapper;
  },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const line = row('14px');
    for (const size of ['sm', 'md', 'lg'] as const) {
      line.append(create({ ...base, size }, 'left'));
    }
    wrapper.append(caption('sm · md · lg'), line);
    return wrapper;
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '12px';
      column.style.alignItems = 'flex-start';
      column.append(create({ ...base, selection: 'single' }, 'left'));
      column.append(create({ ...base, selection: 'multiple' }, 'bold,italic'));
      return column;
    }),
};
