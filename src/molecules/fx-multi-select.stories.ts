import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3y';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface MultiSelectArgs {
  label: string;
  placeholder: string;
  values: string;
  maxChips: number;
  searchable: boolean;
  disabled: boolean;
  grouped: boolean;
}

const TAGS = [
  { value: 'analytics', label: 'Analytics' },
  { value: 'billing', label: 'Billing' },
  { value: 'automation', label: 'Automation' },
  { value: 'reporting', label: 'Reporting' },
  { value: 'security', label: 'Security' },
  { value: 'integrations', label: 'Integrations' },
  { value: 'exports', label: 'Exports' },
];

const GROUPED = [
  { group: 'Compute', value: 'standard', label: 'Standard', description: 'Shared cores, burst-friendly' },
  { group: 'Compute', value: 'dedicated', label: 'Dedicated', description: 'Pinned cores, predictable p99' },
  { group: 'Storage', value: 'block', label: 'Block storage', description: 'Attached volumes, low latency' },
  { group: 'Storage', value: 'object', label: 'Object storage', description: 'Durable buckets' },
  { group: 'Storage', value: 'archive', label: 'Archive', description: 'Cold tier, minutes to warm', disabled: true },
  { group: 'Network', value: 'vpc', label: 'Private VPC', description: 'Isolated network' },
];

const create = (args: MultiSelectArgs): HTMLElement => {
  const node = document.createElement('fx-multi-select');
  node.setAttribute('label', args.label);
  node.setAttribute('placeholder', args.placeholder);
  node.setAttribute('options', JSON.stringify(args.grouped ? GROUPED : TAGS));
  node.setAttribute('values', args.values);
  node.setAttribute('max-chips', String(args.maxChips));
  node.setAttribute('searchable', args.searchable ? 'true' : 'false');
  setFlag(node, 'disabled', args.disabled);
  node.style.maxWidth = '360px';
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
    output.textContent = `fx-change: { values: ${JSON.stringify(detail.values)} }`;
  });

  return output;
};

const meta = {
  title: 'Molecules/Multi Select',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.minHeight = '420px';
    const node = create(args);
    wrapper.append(node, log(node), caption('search · arrows · space toggles · select all / reset'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    values: { control: 'text' },
    maxChips: { control: { type: 'number', min: 1, max: 8, step: 1 } },
    searchable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    grouped: { control: 'boolean', name: 'Grouped options' },
  },
  args: {
    label: 'Features',
    placeholder: 'Select options...',
    values: '["analytics","billing"]',
    maxChips: 3,
    searchable: true,
    disabled: false,
    grouped: false,
  },
} satisfies Meta<MultiSelectArgs>;

export default meta;
type Story = StoryObj<MultiSelectArgs>;

export const Default: Story = {};

export const Empty: Story = {
  args: { values: '[]' },
};

export const OverflowBadge: Story = {
  args: { values: '["analytics","billing","automation","reporting","security"]', maxChips: 2 },
};

export const Grouped: Story = {
  args: { grouped: true, label: 'Instance capabilities', values: '["dedicated","block"]' },
};

export const NotSearchable: Story = {
  args: { searchable: false, values: '["reporting"]' },
};

export const Disabled: Story = {
  args: { disabled: true, values: '["analytics"]' },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        label: 'Features',
        placeholder: 'Select options...',
        values: '["analytics","billing","automation","reporting"]',
        maxChips: 3,
        searchable: true,
        disabled: false,
        grouped: false,
      }),
    ),
};
