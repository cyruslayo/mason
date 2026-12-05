import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-2b';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type ChipVariant = 'default' | 'accent' | 'outline';

interface ChipArgs {
  label: string;
  variant: ChipVariant;
  selectable: boolean;
  selected: boolean;
  removable: boolean;
  disabled: boolean;
}

const create = (args: ChipArgs): HTMLElement => {
  const chip = document.createElement('fx-chip');
  chip.setAttribute('variant', args.variant);
  chip.setAttribute('value', args.label.toLowerCase().replace(/\s+/g, '-'));
  setFlag(chip, 'selectable', args.selectable);
  setFlag(chip, 'selected', args.selected);
  setFlag(chip, 'removable', args.removable);
  setFlag(chip, 'disabled', args.disabled);
  chip.textContent = args.label;
  return chip;
};

const meta = {
  title: 'Atoms/Chip',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    wrapper.append(create(args));
    wrapper.append(caption('selectable chips toggle · removable chips collapse on close'));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    variant: { control: { type: 'inline-radio' }, options: ['default', 'accent', 'outline'] },
    selectable: { control: 'boolean' },
    selected: { control: 'boolean' },
    removable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Filter',
    variant: 'default',
    selectable: false,
    selected: false,
    removable: false,
    disabled: false,
  },
} satisfies Meta<ChipArgs>;

export default meta;
type Story = StoryObj<ChipArgs>;

export const Default: Story = {};

export const Selectable: Story = {
  args: { selectable: true, selected: true, variant: 'accent', label: 'Selected' },
};

export const Removable: Story = {
  args: { removable: true, label: 'Removable' },
};

export const Gallery: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });

    wrapper.append(caption('variants'));
    const variants = row('10px');
    for (const variant of ['default', 'accent', 'outline'] as const) {
      variants.append(
        create({
          label: variant,
          variant,
          selectable: false,
          selected: false,
          removable: false,
          disabled: false,
        }),
      );
    }
    wrapper.append(variants);

    wrapper.append(caption('selectable · selected · removable'));
    const states = row('10px');
    states.append(
      create({ label: 'Idle', variant: 'default', selectable: true, selected: false, removable: false, disabled: false }),
      create({ label: 'Chosen', variant: 'default', selectable: true, selected: true, removable: false, disabled: false }),
      create({ label: 'Close me', variant: 'outline', selectable: false, selected: false, removable: true, disabled: false }),
      create({ label: 'Locked', variant: 'default', selectable: true, selected: false, removable: false, disabled: true }),
    );
    wrapper.append(states);

    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        label: 'Accent',
        variant: 'accent',
        selectable: true,
        selected: true,
        removable: false,
        disabled: false,
      }),
    ),
};
