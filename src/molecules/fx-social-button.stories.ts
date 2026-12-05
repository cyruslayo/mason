import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3x';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

type Provider = 'google' | 'github' | 'apple' | 'x' | 'discord' | 'linkedin';

interface SocialArgs {
  provider: Provider;
  theme: 'darkroom' | 'brand';
  label: string;
  iconOnly: boolean;
  fullWidth: boolean;
  loading: boolean;
  disabled: boolean;
}

const PROVIDERS: readonly Provider[] = ['google', 'github', 'apple', 'x', 'discord', 'linkedin'];

const create = (args: SocialArgs): HTMLElement => {
  const node = document.createElement('fx-social-button');
  node.setAttribute('provider', args.provider);
  node.setAttribute('theme', args.theme);
  if (args.label) node.setAttribute('label', args.label);
  setFlag(node, 'icon-only', args.iconOnly);
  setFlag(node, 'full-width', args.fullWidth);
  setFlag(node, 'loading', args.loading);
  setFlag(node, 'disabled', args.disabled);
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'click: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';
  let count = 0;
  node.addEventListener('click', () => {
    count += 1;
    output.textContent = `click: ${count}`;
  });
  return output;
};

const base: SocialArgs = {
  provider: 'github',
  theme: 'darkroom',
  label: '',
  iconOnly: false,
  fullWidth: false,
  loading: false,
  disabled: false,
};

const meta = {
  title: 'Molecules/Social Button',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    const node = create(args);
    if (args.fullWidth) node.style.width = '320px';
    wrapper.append(node, log(wrapper));
    return wrapper;
  },
  argTypes: {
    provider: { control: 'inline-radio', options: PROVIDERS },
    theme: { control: 'inline-radio', options: ['darkroom', 'brand'] },
    label: { control: 'text' },
    iconOnly: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<SocialArgs>;

export default meta;
type Story = StoryObj<SocialArgs>;

export const Default: Story = {};

export const AllProviders: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const column = document.createElement('div');
    column.style.display = 'flex';
    column.style.flexDirection = 'column';
    column.style.gap = '10px';
    column.style.width = '320px';
    for (const provider of PROVIDERS) {
      const node = create({ ...base, provider });
      node.setAttribute('full-width', '');
      node.style.width = '100%';
      column.append(node);
    }
    wrapper.append(caption('real brand:* SVGs · darkroom theme'), column);
    return wrapper;
  },
};

export const BrandTheme: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const column = document.createElement('div');
    column.style.display = 'flex';
    column.style.flexDirection = 'column';
    column.style.gap = '10px';
    column.style.width = '320px';
    for (const provider of PROVIDERS) {
      const node = create({ ...base, provider, theme: 'brand' });
      node.setAttribute('full-width', '');
      node.style.width = '100%';
      column.append(node);
    }
    wrapper.append(caption('theme="brand" · official provider fill/contrast'), column);
    return wrapper;
  },
};

export const IconOnly: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const line = row('12px');
    for (const provider of PROVIDERS) {
      line.append(create({ ...base, provider, iconOnly: true }));
    }
    wrapper.append(caption('icon-only square buttons · aria-label from provider'), line);
    return wrapper;
  },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const CustomLabel: Story = {
  args: { provider: 'google', label: 'Sign in with Google' },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '10px';
      column.style.width = '260px';
      for (const provider of ['github', 'google', 'discord'] as const) {
        const node = create({ ...base, provider });
        node.setAttribute('full-width', '');
        node.style.width = '100%';
        column.append(node);
      }
      return column;
    }),
};
