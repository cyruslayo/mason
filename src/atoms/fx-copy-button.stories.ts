import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-copy-button';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage } from './story-utils';

interface CopyArgs {
  value: string;
  label: string;
  timeout: number;
  disabled: boolean;
}

const create = (args: CopyArgs): HTMLElement => {
  const node = document.createElement('fx-copy-button');
  node.setAttribute('value', args.value);
  node.setAttribute('label', args.label);
  node.setAttribute('timeout', String(args.timeout));
  setFlag(node, 'disabled', args.disabled);
  return node;
};

const meta = {
  title: 'Atoms/CopyButton',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(
      caption(`copies “${args.value}” · resets after ${args.timeout}ms`),
    );
    return wrapper;
  },
  argTypes: {
    value: { control: 'text' },
    label: { control: 'text' },
    timeout: { control: { type: 'range', min: 600, max: 4000, step: 100 } },
    disabled: { control: 'boolean' },
  },
  args: {
    value: 'npm install @mason/ui',
    label: 'Copy install command',
    timeout: 1800,
    disabled: false,
  },
} satisfies Meta<CopyArgs>;

export default meta;
type Story = StoryObj<CopyArgs>;

export const Default: Story = {};

export const ShortTimeout: Story = {
  args: { timeout: 700, value: 'ssh-ed25519 AAAAC3Nz…', label: 'Copy key' },
};

export const Disabled: Story = {
  args: { disabled: true, label: 'Copy locked value' },
};

export const States: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '22px' });

    wrapper.append(caption('idle — copy icon'));
    wrapper.append(
      create({
        value: 'npm install @mason/ui',
        label: 'Copy install command',
        timeout: 1800,
        disabled: false,
      }),
    );

    wrapper.append(caption('long value with custom timeout'));
    wrapper.append(
      create({
        value: 'LEQM-4T7X-9ZR2-KP81',
        label: 'Copy licence key',
        timeout: 3000,
        disabled: false,
      }),
    );

    wrapper.append(caption('icon-only (label omitted)'));
    const bare = row();
    bare.append(
      create({ value: 'precision-darkroom', label: '', timeout: 1800, disabled: false }),
    );
    wrapper.append(bare);

    wrapper.append(caption('disabled'));
    wrapper.append(
      create({ value: 'nope', label: 'Copy unavailable value', timeout: 1800, disabled: true }),
    );

    return wrapper;
  },
};
