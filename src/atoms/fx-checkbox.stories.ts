import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-2b';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

interface CheckboxArgs {
  label: string;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
}

const create = (args: CheckboxArgs): HTMLElement => {
  const node = document.createElement('fx-checkbox');
  node.setAttribute('label', args.label);
  node.setAttribute('value', 'subscribe');
  setFlag(node, 'checked', args.checked);
  setFlag(node, 'indeterminate', args.indeterminate);
  setFlag(node, 'disabled', args.disabled);
  return node;
};

const meta = {
  title: 'Atoms/Checkbox',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(caption('click the box or label · space / enter toggles'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Remember me',
    checked: false,
    indeterminate: false,
    disabled: false,
  },
} satisfies Meta<CheckboxArgs>;

export default meta;
type Story = StoryObj<CheckboxArgs>;

export const Default: Story = {};

export const Checked: Story = {
  args: { checked: true, label: 'Kinetic audio' },
};

export const Indeterminate: Story = {
  args: { indeterminate: true, label: 'Select all rows' },
};

export const Disabled: Story = {
  args: { checked: true, disabled: true, label: 'Locked setting' },
};

export const Interactive: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(caption('unchecked → checked via Space · second reports mixed'));
    const line = row('24px');
    line.append(
      create({ label: 'Subscribe', checked: false, indeterminate: false, disabled: false }),
      create({ label: 'Select all', checked: false, indeterminate: true, disabled: false }),
    );
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix((theme) =>
      create({
        label: `${theme} · checked`,
        checked: true,
        indeterminate: false,
        disabled: false,
      }),
    ),
};
