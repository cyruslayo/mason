import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-2b';
import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from './story-utils';

type Placement = 'top' | 'bottom' | 'left' | 'right';

interface TooltipArgs {
  text: string;
  placement: Placement;
  delay: number;
}

const create = (args: TooltipArgs): HTMLElement => {
  const tip = document.createElement('fx-tooltip');
  tip.setAttribute('text', args.text);
  tip.setAttribute('placement', args.placement);
  tip.setAttribute('delay', String(args.delay));

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.textContent = `Hover · ${args.placement}`;
  trigger.style.font = 'inherit';
  trigger.style.fontSize = '0.8125rem';
  trigger.style.fontWeight = '500';
  trigger.style.padding = '8px 14px';
  trigger.style.borderRadius = '8px';
  trigger.style.border = '1px solid var(--fx-border-strong)';
  trigger.style.background = 'var(--fx-surface-elevated)';
  trigger.style.color = 'var(--fx-ink)';
  trigger.style.cursor = 'pointer';

  tip.append(trigger);
  return tip;
};

const meta = {
  title: 'Atoms/Tooltip',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'center', gap: '18px' });
    wrapper.style.paddingTop = '80px';
    wrapper.style.paddingBottom = '80px';
    wrapper.append(create(args));
    wrapper.append(caption('opens on hover & keyboard focus · Escape dismisses'));
    return wrapper;
  },
  argTypes: {
    text: { control: 'text' },
    placement: { control: { type: 'inline-radio' }, options: ['top', 'bottom', 'left', 'right'] },
    delay: { control: 'number' },
  },
  args: {
    text: 'Rendered in the top layer',
    placement: 'top',
    delay: 250,
  },
} satisfies Meta<TooltipArgs>;

export default meta;
type Story = StoryObj<TooltipArgs>;

export const Default: Story = {};

export const Interactive: Story = {
  args: { text: 'Tooltip in the top layer', placement: 'top', delay: 150 },
};

export const Placements: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '28px' });
    wrapper.style.paddingTop = '80px';
    wrapper.style.paddingBottom = '80px';
    wrapper.append(caption('top · bottom · left · right'));
    const line = row('20px');
    for (const placement of ['top', 'bottom', 'left', 'right'] as const) {
      line.append(create({ text: `Placed ${placement}`, placement, delay: 100 }));
    }
    wrapper.append(line);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => create({ text: 'Themed tooltip', placement: 'top', delay: 100 })),
};
