import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-toggle';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage } from './story-utils';

interface ToggleArgs {
  label: string;
  checked: boolean;
  disabled: boolean;
}

const create = (args: ToggleArgs): HTMLElement => {
  const node = document.createElement('fx-toggle');
  node.setAttribute('label', args.label);
  setFlag(node, 'checked', args.checked);
  setFlag(node, 'disabled', args.disabled);
  return node;
};

const meta = {
  title: 'Atoms/Toggle',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage();
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Kinetic audio',
    checked: false,
    disabled: false,
  },
} satisfies Meta<ToggleArgs>;

export default meta;
type Story = StoryObj<ToggleArgs>;

export const Off: Story = {};

export const On: Story = {
  args: { checked: true },
};

export const Disabled: Story = {
  args: { disabled: true, label: 'Locked setting' },
};

export const AllStates: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });

    wrapper.append(caption('off → on · space or enter toggles'));
    const off = row();
    off.append(
      create({ label: 'Off', checked: false, disabled: false }),
      create({ label: 'On', checked: true, disabled: false }),
    );
    wrapper.append(off);

    wrapper.append(caption('disabled'));
    const disabled = row();
    disabled.append(
      create({ label: 'Off', checked: false, disabled: true }),
      create({ label: 'On', checked: true, disabled: true }),
    );
    wrapper.append(disabled);

    wrapper.append(caption('unlabelled (icon-only, uses aria-label)'));
    const bare = row();
    bare.append(create({ label: '', checked: true, disabled: false }));
    wrapper.append(bare);

    return wrapper;
  },
};
