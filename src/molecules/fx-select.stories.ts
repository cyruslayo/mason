import type { Meta, StoryObj } from '@storybook/html-vite';

import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';
import { registerBatch8A } from './batch-8a';
import type { FxSelect, SelectOption } from './fx-select';

registerBatch8A();

const MODELS: SelectOption[] = [
  { value: 'sonnet', label: 'Claude Sonnet', description: 'Balanced speed & reasoning', group: 'Anthropic' },
  { value: 'opus', label: 'Claude Opus', description: 'Deep architectural synthesis', group: 'Anthropic' },
  { value: 'gemini-pro', label: 'Gemini Pro', description: 'Long-context multimodal', group: 'Google' },
  { value: 'gemini-flash', label: 'Gemini Flash', description: 'Low-latency execution', group: 'Google' },
  { value: 'legacy', label: 'Legacy v1', description: 'Deprecated model', disabled: true, group: 'Archive' },
];

interface SelectArgs {
  label: string;
  placeholder: string;
  value: string;
  size: 'sm' | 'md' | 'lg';
  disabled: boolean;
  invalid: boolean;
  mobileSheet: 'auto' | 'always' | 'never';
}

const createSelect = (args: SelectArgs, options: SelectOption[] = MODELS): HTMLElement => {
  const el = document.createElement('fx-select') as FxSelect;
  if (args.label) el.setAttribute('label', args.label);
  el.setAttribute('placeholder', args.placeholder);
  if (args.value) el.setAttribute('value', args.value);
  el.setAttribute('size', args.size);
  el.setAttribute('mobile-sheet', args.mobileSheet);
  setFlag(el, 'disabled', args.disabled);
  setFlag(el, 'invalid', args.invalid);
  el.options = options;
  el.style.maxWidth = '320px';
  return el;
};

const meta = {
  title: 'Molecules/Select',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    wrapper.style.minHeight = '320px';
    const select = createSelect(args);
    const out = caption('fx-change: —');
    select.addEventListener('fx-change', (e) => {
      const detail = (e as CustomEvent<{ value: string; option: SelectOption }>).detail;
      out.textContent = `fx-change: ${detail.value} (${detail.option.label})`;
    });
    wrapper.append(select, out);
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    mobileSheet: { control: 'inline-radio', options: ['auto', 'always', 'never'] },
  },
  args: {
    label: 'Model',
    placeholder: 'Select a model',
    value: '',
    size: 'md',
    disabled: false,
    invalid: false,
    mobileSheet: 'auto',
  },
} satisfies Meta<SelectArgs>;

export default meta;
type Story = StoryObj<SelectArgs>;

export const Default: Story = {};

export const WithGroupsAndDescriptions: Story = {
  args: { value: 'gemini-pro' },
};

export const Sizes: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    for (const size of ['sm', 'md', 'lg'] as const) {
      wrapper.append(
        createSelect({
          label: `Size ${size}`,
          placeholder: 'Choose…',
          value: 'sonnet',
          size,
          disabled: false,
          invalid: false,
          mobileSheet: 'auto',
        }),
      );
    }
    return wrapper;
  },
};

export const InvalidAndDisabled: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    wrapper.append(
      createSelect({
        label: 'Required field',
        placeholder: 'Select an option',
        value: '',
        size: 'md',
        disabled: false,
        invalid: true,
        mobileSheet: 'auto',
      }),
      createSelect({
        label: 'Disabled field',
        placeholder: 'Locked',
        value: 'opus',
        size: 'md',
        disabled: true,
        invalid: false,
        mobileSheet: 'auto',
      }),
    );
    return wrapper;
  },
};

export const MobileSheet: Story = {
  args: {
    label: 'Region',
    mobileSheet: 'always',
    value: 'eu-west',
  },
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '14px' });
    const select = createSelect(args, [
      { value: 'us-east', label: 'US East (N. Virginia)' },
      { value: 'us-west', label: 'US West (Oregon)' },
      { value: 'eu-west', label: 'Europe (Ireland)' },
      { value: 'ap-northeast', label: 'Asia Pacific (Tokyo)' },
    ]);
    wrapper.append(select, caption('mobile-sheet="always" docks at bottom with >= 44px rows'));
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      createSelect({
        label: 'Model',
        placeholder: 'Select a model',
        value: 'sonnet',
        size: 'md',
        disabled: false,
        invalid: false,
        mobileSheet: 'auto',
      }),
    ),
};
