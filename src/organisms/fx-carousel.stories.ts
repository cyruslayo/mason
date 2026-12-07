import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch7B } from '../molecules/batch-7b';

registerBatch7B();
import type { FxCarousel } from './fx-carousel';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

const makeSlide = (title: string, subtitle: string, badge: string): HTMLElement => {
  const card = document.createElement('div');
  card.style.cssText =
    'padding:24px;border-radius:var(--fx-radius-lg);border:1px solid var(--fx-border);background:var(--fx-surface-elevated);display:flex;flex-direction:column;gap:8px;';

  const pill = document.createElement('fx-badge');
  pill.setAttribute('tone', 'accent');
  pill.textContent = badge;
  pill.style.alignSelf = 'flex-start';

  const h3 = document.createElement('h3');
  h3.textContent = title;
  h3.style.cssText = 'margin:0;font-size:var(--fx-text-lg);font-weight:var(--fx-weight-semibold);';

  const p = document.createElement('p');
  p.textContent = subtitle;
  p.style.cssText = 'margin:0;font-size:var(--fx-text-sm);color:var(--fx-ink-muted);line-height:1.5;';

  card.append(pill, h3, p);
  return card;
};

const meta = {
  title: 'Organisms/Carousel',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    const carousel = document.createElement('fx-carousel') as FxCarousel;
    carousel.append(
      makeSlide('Touch-first gestures', 'Native CSS scroll-snap with spring-synced pagination.', 'Slide 1'),
      makeSlide('Accessible controls', '44x44px arrow targets and ArrowLeft/ArrowRight support.', 'Slide 2'),
      makeSlide('Reduced motion ready', 'Autoplay disables automatically under reduced motion.', 'Slide 3'),
    );

    const log = document.createElement('p');
    log.textContent = 'fx-slide-change: { index: 0, count: 3 }';
    log.style.cssText =
      'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';
    carousel.addEventListener('fx-slide-change', (e) => {
      const detail = (e as CustomEvent<{ index: number; count: number }>).detail;
      log.textContent = `fx-slide-change: { index: ${detail.index}, count: ${detail.count} }`;
    });

    wrapper.append(
      caption('scroll-snap carousel · >=44px arrows · synced dots'),
      carousel,
      log,
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const OnboardingDeck: Story = {};

export const MultiPerViewKpi: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    const carousel = document.createElement('fx-carousel') as FxCarousel;
    carousel.setAttribute('per-view', '2');
    carousel.setAttribute('gap', '12px');
    [
      ['Latency p95', '42 ms', 'Healthy'],
      ['Throughput', '18.4k/s', 'Peak'],
      ['Error rate', '0.02%', 'Nominal'],
      ['Uptime', '99.98%', '30d'],
    ].forEach(([label, metric, tag]) => {
      carousel.append(makeSlide(metric, label, tag));
    });
    wrapper.append(caption('per-view="2" · KPI card deck'), carousel);
    return wrapper;
  },
};

export const AutoplayLoop: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.style.boxSizing = 'border-box';
    const carousel = document.createElement('fx-carousel') as FxCarousel;
    carousel.setAttribute('loop', '');
    carousel.setAttribute('autoplay', '3000');
    carousel.append(
      makeSlide('Looping Slide A', 'Pauses on hover or focus.', 'Auto'),
      makeSlide('Looping Slide B', 'Disabled under prefers-reduced-motion.', 'Auto'),
      makeSlide('Looping Slide C', 'Wraps cleanly at boundaries.', 'Auto'),
    );
    wrapper.append(caption('loop + autoplay="3000" (pauses on hover/focus)'), carousel);
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const carousel = document.createElement('fx-carousel') as FxCarousel;
      carousel.append(
        makeSlide('First card', 'Themed surface and controls.', '1/2'),
        makeSlide('Second card', 'Consistent contrast in both modes.', '2/2'),
      );
      return carousel;
    }),
};
