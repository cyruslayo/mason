import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3z';
import type { FxVideoPlayer } from '../molecules/fx-video-player';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface VideoArgs {
  title: string;
  src: string;
  poster: string;
  autoplay: boolean;
  loop: boolean;
  muted: boolean;
  aspect: string;
  duration: number;
}

/**
 * Create a synthetic animated canvas and capture it as a MediaStream so the
 * player plays real, locally-generated video with zero network requests. This
 * keeps Storybook / headless Chrome free of external media errors.
 */
const attachCanvasStream = (player: FxVideoPlayer, seconds: number): void => {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const start = performance.now();
  const draw = (): void => {
    const t = ((performance.now() - start) / 1000) % seconds;
    const hue = (t / seconds) * 360;
    const g = ctx.createLinearGradient(0, 0, 640, 360);
    g.addColorStop(0, `hsl(${hue}, 60%, 18%)`);
    g.addColorStop(1, `hsl(${(hue + 120) % 360}, 55%, 8%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 640, 360);

    // Orbiting accent disc.
    const cx = 320 + Math.cos(t * 1.4) * 180;
    const cy = 180 + Math.sin(t * 1.4) * 90;
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 90);
    rg.addColorStop(0, 'rgba(94,106,210,0.95)');
    rg.addColorStop(1, 'rgba(94,106,210,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, 90, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(247,248,248,0.92)';
    ctx.font = '600 30px Inter, system-ui, sans-serif';
    ctx.fillText('SYNTHETIC REEL', 32, 320);
    ctx.font = '14px ui-monospace, monospace';
    ctx.fillStyle = 'rgba(247,248,248,0.6)';
    ctx.fillText(`t=${t.toFixed(1)}s`, 32, 44);
    requestAnimationFrame(draw);
  };
  draw();

  const stream = canvas.captureStream(30);
  player.setStream(stream);
};

const create = (args: VideoArgs): FxVideoPlayer => {
  const node = document.createElement('fx-video-player') as FxVideoPlayer;
  node.setAttribute('title', args.title);
  node.setAttribute('aspect', args.aspect);
  node.setAttribute('duration', String(args.duration));
  if (args.poster) node.setAttribute('poster', args.poster);
  setFlag(node, 'autoplay', args.autoplay);
  setFlag(node, 'loop', args.loop);
  setFlag(node, 'muted', args.muted);
  node.style.width = '100%';
  return node;
};

const log = (node: FxVideoPlayer): HTMLElement => {
  const out = document.createElement('p');
  out.textContent = 'events: —';
  out.style.margin = '0';
  out.style.fontFamily = 'var(--fx-font-mono)';
  out.style.fontSize = '0.6875rem';
  out.style.color = 'var(--fx-ink-muted)';
  for (const name of ['fx-play', 'fx-pause', 'fx-seek', 'fx-rate-change']) {
    node.addEventListener(name, (event) => {
      out.textContent = `${name}: ${JSON.stringify((event as CustomEvent).detail)}`;
    });
  }
  return out;
};

const button = (label: string, onClick: () => void): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', 'secondary');
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
};

const base: VideoArgs = {
  title: 'Kinetic Reel — Synthetic',
  src: '',
  poster: '',
  autoplay: false,
  loop: true,
  muted: true,
  aspect: '16/9',
  duration: 90,
};

const meta = {
  title: 'Molecules/Video Player',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '760px';
    const node = create(args);
    requestAnimationFrame(() => attachCanvasStream(node, args.duration));
    wrapper.append(node, log(node));
    return wrapper;
  },
  argTypes: {
    title: { control: 'text' },
    poster: { control: 'text' },
    autoplay: { control: 'boolean' },
    loop: { control: 'boolean' },
    muted: { control: 'boolean' },
    aspect: { control: 'inline-radio', options: ['16/9', '4/3', '1/1', '21/9'] },
    duration: { control: { type: 'number' } },
  },
  args: base,
} satisfies Meta<VideoArgs>;

export default meta;
type Story = StoryObj<VideoArgs>;

export const Default: Story = {};

export const AutoplayDemo: Story = {
  args: { autoplay: true, muted: true },
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '760px';
    const node = create(args);
    requestAnimationFrame(() => {
      attachCanvasStream(node, args.duration);
      const play = node.shadowRoot?.querySelector<HTMLButtonElement>('.play');
      play?.click();
    });
    wrapper.append(caption('autoplay + synthetic canvas stream · controls auto-hide while playing'), node, log(node));
    return wrapper;
  },
};

export const TimerFallback: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '760px';
    // No stream and no src → built-in timer demo drives the timeline.
    const node = create({ ...base, title: 'Timer Demo Reel', duration: 30 });
    wrapper.append(caption('no src & no stream → built-in timer demo (still plays, scrubs and rates)'), node, log(node));
    return wrapper;
  },
};

export const Interactive: Story = {
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.maxWidth = '760px';
    const node = create(args);
    requestAnimationFrame(() => attachCanvasStream(node, args.duration));

    const controls = row('8px');
    controls.append(
      button('Toggle play', () => {
        const play = node.shadowRoot?.querySelector<HTMLButtonElement>('.play');
        play?.click();
      }),
      button('Seek +10s', () => {
        node.seek(node.currentSec + 10);
      }),
      button('Cycle rate', () => node.shadowRoot?.querySelector<HTMLButtonElement>('.rate')?.click()),
      button('Toggle mute', () => node.shadowRoot?.querySelector<HTMLButtonElement>('.mute')?.click()),
    );

    wrapper.append(caption('Space/K play · M mute · F fullscreen · ←/→ ±5s'), node, controls, log(node));
    return wrapper;
  },
};

export const Square: Story = {
  args: { aspect: '1/1' },
};

export const Cinematic: Story = {
  args: { aspect: '21/9', title: 'Wide — Cinematic 21:9' },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const node = create({ ...base });
      node.style.width = '100%';
      requestAnimationFrame(() => attachCanvasStream(node, 60));
      return node;
    }),
};
