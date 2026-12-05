import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3a';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface TagInputArgs {
  label: string;
  placeholder: string;
  values: string[];
  max: number;
  allowDuplicates: boolean;
  delimiters: string;
  error: string;
  disabled: boolean;
}

const create = (args: TagInputArgs): HTMLElement => {
  const node = document.createElement('fx-tag-input');
  node.setAttribute('label', args.label);
  node.setAttribute('placeholder', args.placeholder);
  node.setAttribute('values', JSON.stringify(args.values));
  if (args.max > 0) node.setAttribute('max', String(args.max));
  if (args.allowDuplicates) node.setAttribute('allow-duplicates', '');
  if (args.delimiters !== ',') node.setAttribute('delimiters', args.delimiters);
  if (args.error) node.setAttribute('error', args.error);
  setFlag(node, 'disabled', args.disabled);
  node.style.maxWidth = '420px';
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
    const detail = (event as CustomEvent<{ values: string[] }>).detail;
    output.textContent = `fx-change: ${JSON.stringify(detail.values)}`;
  });

  return output;
};

const meta = {
  title: 'Molecules/TagInput',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const node = create(args);
    wrapper.append(
      node,
      log(node),
      caption('enter or comma adds · backspace removes the last chip'),
    );
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    values: { control: 'object' },
    max: { control: 'number' },
    allowDuplicates: { control: 'boolean' },
    delimiters: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Tags',
    placeholder: 'Add a tag…',
    values: ['design', 'system'],
    max: 0,
    allowDuplicates: false,
    delimiters: ',',
    error: '',
    disabled: false,
  },
} satisfies Meta<TagInputArgs>;

export default meta;
type Story = StoryObj<TagInputArgs>;

export const Default: Story = {};

export const Empty: Story = {
  args: { values: [] },
};

export const MaxReached: Story = {
  args: { values: ['alpha', 'beta', 'gamma'], max: 3 },
};

export const AllowDuplicates: Story = {
  args: { values: ['draft', 'draft'], allowDuplicates: true },
};

export const CustomDelimiters: Story = {
  args: { delimiters: ';,', values: ['north', 'south'] },
};

export const ErrorState: Story = {
  args: { values: [], error: 'Add at least one tag to publish.', max: 3 },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        label: 'Tags',
        placeholder: 'Add a tag…',
        values: ['design', 'system'],
        max: 5,
        allowDuplicates: false,
        delimiters: ',',
        error: '',
        disabled: false,
      }),
    ),
};
