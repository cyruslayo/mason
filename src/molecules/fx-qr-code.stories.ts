import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3z';
import type { FxQrCode } from '../molecules/fx-qr-code';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from '../atoms/story-utils';

type Level = 'L' | 'M' | 'Q' | 'H';
type Variant = 'square' | 'rounded' | 'dots';

interface QrArgs {
  value: string;
  size: number;
  level: Level;
  variant: Variant;
  quietZone: number;
  label: string;
  logo: boolean;
}

const create = (args: QrArgs): FxQrCode => {
  const node = document.createElement('fx-qr-code') as FxQrCode;
  node.setAttribute('value', args.value);
  node.setAttribute('size', String(args.size));
  node.setAttribute('level', args.level);
  node.setAttribute('variant', args.variant);
  node.setAttribute('quiet-zone', String(args.quietZone));
  if (args.label) node.setAttribute('label', args.label);

  if (args.logo) {
    const badge = document.createElement('span');
    badge.slot = 'logo';
    badge.style.display = 'inline-flex';
    badge.style.alignItems = 'center';
    badge.style.justifyContent = 'center';
    badge.style.width = '100%';
    badge.style.height = '100%';
    badge.style.fontWeight = '700';
    badge.style.fontSize = '0.75rem';
    badge.style.color = 'var(--fx-accent)';
    badge.textContent = 'FX';
    node.append(badge);
  }
  return node;
};

const button = (label: string, onClick: () => void): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', 'secondary');
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
};

const base: QrArgs = {
  value: 'https://mason.design/fx',
  size: 180,
  level: 'M',
  variant: 'rounded',
  quietZone: 2,
  label: 'Scan to open Mason FX',
  logo: false,
};

const meta = {
  title: 'Molecules/QR Code',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    value: { control: 'text' },
    size: { control: { type: 'range', min: 96, max: 320, step: 4 } },
    level: { control: 'inline-radio', options: ['L', 'M', 'Q', 'H'] },
    variant: { control: 'inline-radio', options: ['square', 'rounded', 'dots'] },
    quietZone: { control: { type: 'number', min: 0, max: 8 } },
    label: { control: 'text' },
    logo: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<QrArgs>;

export default meta;
type Story = StoryObj<QrArgs>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const grid = row('20px');
    for (const variant of ['square', 'rounded', 'dots'] as const) {
      const cell = document.createElement('div');
      cell.style.display = 'flex';
      cell.style.flexDirection = 'column';
      cell.style.alignItems = 'center';
      cell.style.gap = '8px';
      cell.append(create({ ...base, variant, label: `${variant} variant` }), caption(variant));
      grid.append(cell);
    }
    wrapper.append(grid);
    return wrapper;
  },
};

export const ErrorLevels: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const grid = row('16px');
    for (const level of ['L', 'M', 'Q', 'H'] as const) {
      const cell = document.createElement('div');
      cell.style.display = 'flex';
      cell.style.flexDirection = 'column';
      cell.style.alignItems = 'center';
      cell.style.gap = '8px';
      cell.append(create({ ...base, level, size: 140, label: `Level ${level}` }), caption(`level ${level}`));
      grid.append(cell);
    }
    wrapper.append(caption('error correction L · M · Q · H'), grid);
    return wrapper;
  },
};

export const WithLogo: Story = {
  args: { level: 'H', logo: true, size: 200 },
  render: (args) => {
    const wrapper = stage({ align: 'start' });
    wrapper.append(
      caption('slotted logo auto-upgrades to level H for scannability'),
      create(args),
    );
    return wrapper;
  },
};

export const DynamicUpdate: Story = {
  render: () => {
    const wrapper = stage({ align: 'start' });
    const node = create({ ...base });
    const dataOut = document.createElement('div');
    dataOut.style.fontFamily = 'var(--fx-font-mono)';
    dataOut.style.fontSize = '0.6875rem';
    dataOut.style.color = 'var(--fx-ink-muted)';
    dataOut.style.wordBreak = 'break-all';
    dataOut.style.maxWidth = '360px';

    let step = 0;
    const controls = row('8px');
    controls.append(
      button('Next value', () => {
        step += 1;
        node.setAttribute('value', `https://mason.design/fx?v=${step}`);
      }),
      button('Export toDataUrl()', () => {
        const url = node.toDataUrl();
        dataOut.textContent = `${url.slice(0, 64)}… (${url.length} chars)`;
      }),
    );

    wrapper.append(caption('real-time re-encode as value changes'), node, controls, dataOut);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexWrap = 'wrap';
      column.style.gap = '14px';
      column.style.alignItems = 'center';
      column.append(
        create({ ...base, size: 140, variant: 'rounded' }),
        create({ ...base, size: 140, variant: 'square' }),
      );
      return column;
    }),
};
