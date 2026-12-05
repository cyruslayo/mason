import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-surface';
import './fx-divider';
import './fx-kbd';
import './fx-code';
import './fx-close-button';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from './story-utils';

type Elevation = '0' | '1' | '2';
type Padding = 'none' | 'sm' | 'md' | 'lg';
type Radius = 'sm' | 'md' | 'lg';

interface SurfaceArgs {
  elevation: Elevation;
  padding: Padding;
  radius: Radius;
  interactive: boolean;
  bordered: boolean;
  title: string;
  body: string;
}

const create = (args: SurfaceArgs): HTMLElement => {
  const node = document.createElement('fx-surface');
  node.setAttribute('elevation', args.elevation);
  node.setAttribute('padding', args.padding);
  node.setAttribute('radius', args.radius);
  setFlag(node, 'interactive', args.interactive);
  if (!args.bordered) node.setAttribute('bordered', 'false');

  const heading = document.createElement('strong');
  heading.style.display = 'block';
  heading.style.fontSize = '0.9375rem';
  heading.style.marginBottom = '6px';
  heading.textContent = args.title;

  const body = document.createElement('p');
  body.style.margin = '0';
  body.style.fontSize = '0.875rem';
  body.style.lineHeight = '1.55';
  body.style.color = 'var(--fx-ink-muted)';
  body.textContent = args.body;

  node.append(heading, body);
  return node;
};

const base: SurfaceArgs = {
  elevation: '1',
  padding: 'md',
  radius: 'md',
  interactive: false,
  bordered: true,
  title: 'Edge cache',
  body: 'A foundational darkroom container for cards, panels, callouts and bento tiles.',
};

const backdrop = (): HTMLDivElement => {
  const node = document.createElement('div');
  node.style.display = 'flex';
  node.style.flexWrap = 'wrap';
  node.style.gap = '16px';
  node.style.width = '100%';
  node.style.padding = '24px';
  node.style.borderRadius = '12px';
  node.style.background = 'var(--fx-surface-hover)';
  return node;
};

const meta = {
  title: 'Atoms/Surface',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.append(create(args));
    wrapper.append(caption(`elevation ${args.elevation} · padding ${args.padding} · radius ${args.radius}`));
    return wrapper;
  },
  argTypes: {
    elevation: { control: { type: 'inline-radio' }, options: ['0', '1', '2'] },
    padding: { control: { type: 'inline-radio' }, options: ['none', 'sm', 'md', 'lg'] },
    radius: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
    interactive: { control: 'boolean' },
    bordered: { control: 'boolean' },
    title: { control: 'text' },
    body: { control: 'text' },
  },
  args: base,
} satisfies Meta<SurfaceArgs>;

export default meta;
type Story = StoryObj<SurfaceArgs>;

export const Default: Story = {};

export const Elevations: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });
    const panel = backdrop();
    panel.style.flexDirection = 'column';
    for (const elevation of ['0', '1', '2'] as const) {
      const cell = document.createElement('div');
      cell.style.display = 'flex';
      cell.style.flexDirection = 'column';
      cell.style.gap = '8px';
      cell.append(caption(`elevation ${elevation}`));
      const node = create({ ...base, elevation, title: `Elevation ${elevation}` });
      node.style.width = '100%';
      cell.append(node);
      panel.append(cell);
    }
    wrapper.append(panel);
    return wrapper;
  },
};

export const PaddingAndRadius: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '18px' });
    const line = row();
    for (const padding of ['none', 'sm', 'md', 'lg'] as const) {
      const node = create({ ...base, padding, title: `padding ${padding}` });
      node.style.width = '150px';
      line.append(node);
    }
    wrapper.append(line);

    const line2 = row();
    for (const radius of ['sm', 'md', 'lg'] as const) {
      const node = create({ ...base, radius, title: `radius ${radius}` });
      node.style.width = '150px';
      line2.append(node);
    }
    wrapper.append(line2);
    return wrapper;
  },
};

export const Interactive: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.append(caption('hover: border brightens, top-edge sheen lifts'));
    const node = create({ ...base, interactive: true, elevation: '1', title: 'Interactive tile' });
    node.style.maxWidth = '360px';
    wrapper.append(node);
    return wrapper;
  },
};

export const ComposedPreview: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '18px' });

    const surface = document.createElement('fx-surface');
    surface.setAttribute('elevation', '2');
    surface.setAttribute('padding', 'lg');
    surface.setAttribute('radius', 'lg');
    surface.style.maxWidth = '460px';

    const header = document.createElement('div');
    header.style.display = 'flex';
    header.style.alignItems = 'center';
    header.style.justifyContent = 'space-between';
    header.style.gap = '12px';

    const heading = document.createElement('div');
    heading.innerHTML =
      '<strong style="display:block;font-size:0.9375rem;">Deploy preview</strong>' +
      '<span style="font-size:0.8125rem;color:var(--fx-ink-muted);">mason · pr-128</span>';

    const close = document.createElement('fx-close-button');
    close.setAttribute('label', 'Dismiss deploy preview');

    header.append(heading, close);

    const divider = document.createElement('fx-divider');
    divider.setAttribute('inset', '');
    divider.style.margin = '16px 0';

    const body = document.createElement('p');
    body.style.margin = '0';
    body.style.fontSize = '0.875rem';
    body.style.lineHeight = '1.6';
    body.style.color = 'var(--fx-ink-muted)';
    body.append('Run ');
    const code = document.createElement('fx-code');
    code.textContent = 'npm run build-storybook';
    code.setAttribute('copyable', '');
    code.setAttribute('variant', 'accent');
    body.append(code, ' to render the static edition.');

    const divider2 = document.createElement('fx-divider');
    divider2.style.margin = '16px 0';

    const footer = document.createElement('div');
    footer.style.display = 'flex';
    footer.style.alignItems = 'center';
    footer.style.justifyContent = 'space-between';
    footer.style.gap = '12px';

    const hint = document.createElement('span');
    hint.style.display = 'inline-flex';
    hint.style.alignItems = 'center';
    hint.style.gap = '6px';
    hint.style.fontSize = '0.8125rem';
    hint.style.color = 'var(--fx-ink-muted)';
    hint.append('Press ');
    const kbd1 = document.createElement('fx-kbd');
    kbd1.textContent = '⌘';
    const kbd2 = document.createElement('fx-kbd');
    kbd2.textContent = 'K';
    hint.append(kbd1, kbd2, ' to search');

    const kbd3 = document.createElement('fx-kbd');
    kbd3.setAttribute('pressed', '');
    kbd3.textContent = 'Enter';
    footer.append(hint, kbd3);

    surface.append(header, divider, body, divider2, footer);
    wrapper.append(surface);
    wrapper.append(caption('surface + divider + code + kbd + close-button composing cleanly'));
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const col = document.createElement('div');
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.gap = '12px';
      col.style.width = '100%';
      for (const elevation of ['0', '1', '2'] as const) {
        const node = create({ ...base, elevation, title: `Elevation ${elevation}` });
        node.style.width = '100%';
        col.append(node);
      }
      return col;
    }),
};
