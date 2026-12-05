import type { Meta, StoryObj } from '@storybook/html-vite';

import '../atoms/batch-2d';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface FileArgs {
  label: string;
  accept: string;
  multiple: boolean;
  maxSize: number;
  disabled: boolean;
  error: string;
}

const create = (args: FileArgs): HTMLElement => {
  const node = document.createElement('fx-file-input');
  node.setAttribute('label', args.label);
  if (args.accept) node.setAttribute('accept', args.accept);
  if (args.maxSize > 0) node.setAttribute('max-size', String(args.maxSize));
  if (args.error) node.setAttribute('error', args.error);
  setFlag(node, 'multiple', args.multiple);
  setFlag(node, 'disabled', args.disabled);
  node.style.width = '420px';
  return node;
};

const log = (target: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  target.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ files: File[] }>).detail;
    output.textContent = `fx-change: ${
      detail.files.length ? detail.files.map((file) => file.name).join(', ') : '—'
    }`;
  });
  return output;
};

const meta = {
  title: 'Atoms/File Input',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    const field = create(args);
    wrapper.append(field, log(field));
    wrapper.append(
      caption('drag spring · accent border expansion · type / size validation · file list'),
    );
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    accept: { control: 'text' },
    multiple: { control: 'boolean' },
    maxSize: { control: { type: 'number' } },
    disabled: { control: 'boolean' },
    error: { control: 'text' },
  },
  args: {
    label: 'Attachments',
    accept: 'image/*,.pdf',
    multiple: true,
    maxSize: 5 * 1024 * 1024,
    disabled: false,
    error: '',
  },
} satisfies Meta<FileArgs>;

export default meta;
type Story = StoryObj<FileArgs>;

export const Default: Story = {};

export const SingleFile: Story = {
  args: { label: 'Avatar', accept: 'image/*', multiple: false, maxSize: 2 * 1024 * 1024 },
};

export const ImagesOnly: Story = {
  args: { label: 'Screenshots', accept: 'image/png,image/jpeg', multiple: true },
};

export const WithError: Story = {
  args: {
    label: 'Attachments',
    error: '"demo.mov" is larger than 5 MB.',
    accept: 'image/*,.pdf',
  },
};

export const Disabled: Story = {
  args: { disabled: true, label: 'Attachments locked' },
};

export const LightDark: Story = {
  name: 'Light / Dark',
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(
      themeMatrix(() =>
        create({
          label: 'Attachments',
          accept: 'image/*,.pdf',
          multiple: true,
          maxSize: 5 * 1024 * 1024,
          disabled: false,
          error: '',
        }),
      ),
    );
    return wrapper;
  },
};
