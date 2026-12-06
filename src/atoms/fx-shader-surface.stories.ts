import type { Meta, StoryObj } from '@storybook/html-vite';

import './fx-shader-surface';
import { FxShaderSurface } from './fx-shader-surface';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from './story-utils';

type Variant = 'darkroom-grain' | 'aurora-pulse' | 'thinking-mesh' | 'ambient-glow';

interface ShaderArgs {
  variant: Variant;
  intensity: number;
  speed: number;
  paused: boolean;
  interactive: boolean;
  radius: 'none' | 'sm' | 'md' | 'lg';
  label: string;
}

const create = (args: ShaderArgs): HTMLElement => {
  const node = document.createElement('fx-shader-surface');
  node.setAttribute('variant', args.variant);
  node.setAttribute('intensity', String(args.intensity));
  node.setAttribute('speed', String(args.speed));
  node.setAttribute('radius', args.radius);
  setFlag(node, 'paused', args.paused);
  setFlag(node, 'interactive', args.interactive);
  node.style.width = '100%';
  node.style.height = '220px';

  const inner = document.createElement('div');
  inner.style.display = 'flex';
  inner.style.flexDirection = 'column';
  inner.style.justifyContent = 'flex-end';
  inner.style.height = '100%';
  inner.style.padding = '20px';
  inner.style.gap = '4px';
  inner.innerHTML =
    `<strong style="font-size:0.95rem;">${args.label}</strong>` +
    `<span style="font-family:var(--fx-font-mono);font-size:0.7rem;color:var(--fx-ink-muted);">` +
    `${args.variant} · intensity ${args.intensity} · speed ${args.speed}</span>`;
  node.append(inner);
  return node;
};

const base: ShaderArgs = {
  variant: 'aurora-pulse',
  intensity: 0.65,
  speed: 1,
  paused: false,
  interactive: false,
  radius: 'md',
  label: 'Aurora pulse',
};

const meta = {
  title: 'Atoms/Shader Surface',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    variant: {
      control: { type: 'inline-radio' },
      options: ['darkroom-grain', 'aurora-pulse', 'thinking-mesh', 'ambient-glow'],
    },
    intensity: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    speed: { control: { type: 'range', min: 0.2, max: 3, step: 0.1 } },
    paused: { control: 'boolean' },
    interactive: { control: 'boolean' },
    radius: { control: { type: 'inline-radio' }, options: ['none', 'sm', 'md', 'lg'] },
    label: { control: 'text' },
  },
  args: base,
} satisfies Meta<ShaderArgs>;

export default meta;
type Story = StoryObj<ShaderArgs>;

export const Default: Story = {};

const VARIANTS: ReadonlyArray<{ variant: Variant; label: string }> = [
  { variant: 'darkroom-grain', label: 'Darkroom grain' },
  { variant: 'aurora-pulse', label: 'Aurora pulse' },
  { variant: 'thinking-mesh', label: 'Thinking mesh' },
  { variant: 'ambient-glow', label: 'Ambient glow' },
];

export const Variants: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    for (const v of VARIANTS) {
      wrapper.append(
        create({ ...base, variant: v.variant, label: v.label, intensity: 0.7 }),
      );
    }
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const col = document.createElement('div');
      col.style.display = 'flex';
      col.style.flexDirection = 'column';
      col.style.gap = '10px';
      col.style.width = '100%';
      for (const v of VARIANTS) {
        const node = create({ ...base, variant: v.variant, label: v.label, intensity: 0.6 });
        node.style.height = '120px';
        col.append(node);
      }
      return col;
    }),
};

export const InteractivePointer: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    const card = create({
      ...base,
      variant: 'aurora-pulse',
      interactive: true,
      intensity: 0.85,
      label: 'Interactive agent card',
    });
    card.style.height = '280px';
    wrapper.append(
      caption('move the pointer across the surface — light follows on a magnetic spring'),
      card,
    );
    return wrapper;
  },
};

export const MultiInstancePoolStress: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });

    const grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
    grid.style.gap = '12px';
    grid.style.width = '100%';

    const variants: Variant[] = [
      'darkroom-grain',
      'aurora-pulse',
      'thinking-mesh',
      'ambient-glow',
      'aurora-pulse',
      'thinking-mesh',
    ];

    for (let i = 0; i < 6; i += 1) {
      const tile = create({
        ...base,
        variant: variants[i],
        intensity: 0.55 + (i % 3) * 0.12,
        label: `Tile ${i + 1}`,
      });
      tile.style.height = '150px';
      tile.style.width = '100%';
      grid.append(tile);
    }

    const stats = document.createElement('div');
    stats.style.fontFamily = 'var(--fx-font-mono)';
    stats.style.fontSize = '0.75rem';
    stats.style.color = 'var(--fx-ink-muted)';
    stats.style.whiteSpace = 'pre-wrap';

    wrapper.append(
      caption('6 instances · one shared WebGL2 context · pointer-safe'),
      grid,
      stats,
    );

    const update = (): void => {
      const s = FxShaderSurface.getPoolStats();
      stats.textContent =
        `activeInstances=${s.activeInstances} visibleInstances=${s.visibleInstances} ` +
        `webglContexts=${s.webglContexts} rendererMode=${s.rendererMode}`;
    };
    requestAnimationFrame(update);
    const timer = setInterval(update, 400);
    // Stop polling when the story is torn down.
    wrapper.addEventListener('DOMNodeRemovedFromDocument', () => clearInterval(timer));

    // Verification handle for the headless harness.
    (window as unknown as Record<string, unknown>).__fxShaderPool = () =>
      FxShaderSurface.getPoolStats();

    return wrapper;
  },
};

export const ReducedMotionStatic: Story = {
  name: 'Reduced Motion (static)',
  render: () => {
    const wrapper = stage({ align: 'stretch', gap: '14px' });
    const node = create({ ...base, variant: 'aurora-pulse', label: 'Calm static frame' });
    wrapper.append(
      caption('one calm static frame · no scheduled animation'),
      node,
    );
    return wrapper;
  },
};
