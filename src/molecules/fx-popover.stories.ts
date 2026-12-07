import type { Meta, StoryObj } from '@storybook/html-vite';

import '../tokens/tokens.css';
import { caption, row, stage, themeMatrix } from '../atoms/story-utils';
import { registerBatch8A } from './batch-8a';

registerBatch8A();

interface PopoverArgs {
  heading: string;
  placement:
    | 'bottom-start'
    | 'bottom'
    | 'bottom-end'
    | 'top-start'
    | 'top'
    | 'top-end'
    | 'left'
    | 'right';
  offset: number;
  arrow: boolean;
  closeOnOutside: boolean;
  closeOnEscape: boolean;
}

const buildPopover = (args: PopoverArgs): HTMLElement => {
  const pop = document.createElement('fx-popover');
  if (args.heading) pop.setAttribute('heading', args.heading);
  pop.setAttribute('placement', args.placement);
  pop.setAttribute('offset', String(args.offset));
  if (args.arrow) pop.setAttribute('arrow', '');
  pop.setAttribute('close-on-outside', args.closeOnOutside ? 'true' : 'false');
  pop.setAttribute('close-on-escape', args.closeOnEscape ? 'true' : 'false');

  const trigger = document.createElement('fx-button');
  trigger.setAttribute('slot', 'trigger');
  trigger.setAttribute('variant', 'secondary');
  trigger.textContent = 'Open Popover';
  pop.append(trigger);

  const bodyText = document.createElement('p');
  bodyText.style.margin = '0 0 10px';
  bodyText.style.color = 'var(--fx-ink-muted)';
  bodyText.textContent =
    'Anchored interactive surface for quick-edit forms, account menus, and notifications.';
  pop.append(bodyText);

  const actionBtn = document.createElement('fx-button');
  actionBtn.setAttribute('size', 'sm');
  actionBtn.setAttribute('variant', 'primary');
  actionBtn.textContent = 'Mark all read';
  actionBtn.addEventListener('click', () => {
    actionBtn.textContent = 'Marked read';
  });
  pop.append(actionBtn);

  const footerBtn = document.createElement('fx-button');
  footerBtn.setAttribute('slot', 'footer');
  footerBtn.setAttribute('size', 'sm');
  footerBtn.setAttribute('variant', 'ghost');
  footerBtn.textContent = 'Close';
  footerBtn.addEventListener('click', () => {
    (pop as unknown as { hide: (reason?: string) => void }).hide('footer');
  });
  pop.append(footerBtn);

  return pop;
};

const meta = {
  title: 'Molecules/Popover',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.minHeight = '320px';
    const pop = buildPopover(args);
    const status = caption('Closed');
    pop.addEventListener('fx-open', () => {
      status.textContent = 'fx-open';
    });
    pop.addEventListener('fx-close', (e) => {
      const reason = (e as CustomEvent<{ reason: string }>).detail?.reason ?? '';
      status.textContent = `fx-close (${reason})`;
    });
    wrapper.append(pop, status);
    return wrapper;
  },
  argTypes: {
    heading: { control: 'text' },
    placement: {
      control: 'select',
      options: [
        'bottom-start',
        'bottom',
        'bottom-end',
        'top-start',
        'top',
        'top-end',
        'left',
        'right',
      ],
    },
    offset: { control: 'number' },
    arrow: { control: 'boolean' },
    closeOnOutside: { control: 'boolean' },
    closeOnEscape: { control: 'boolean' },
  },
  args: {
    heading: 'Notifications',
    placement: 'bottom-start',
    offset: 8,
    arrow: false,
    closeOnOutside: true,
    closeOnEscape: true,
  },
} satisfies Meta<PopoverArgs>;

export default meta;
type Story = StoryObj<PopoverArgs>;

export const Default: Story = {};

export const WithArrow: Story = {
  args: { arrow: true, placement: 'bottom' },
};

export const Placements: Story = {
  render: () => {
    const wrapper = stage({ align: 'center', gap: '20px' });
    wrapper.style.minHeight = '340px';
    const r = row('12px');
    for (const placement of ['bottom-start', 'top', 'left', 'right'] as const) {
      const pop = buildPopover({
        heading: placement,
        placement,
        offset: 8,
        arrow: true,
        closeOnOutside: true,
        closeOnEscape: true,
      });
      const trigger = pop.querySelector('[slot="trigger"]');
      if (trigger) trigger.textContent = placement;
      r.append(pop);
    }
    wrapper.append(r, caption('Automatic viewport collision flipping & clamping'));
    return wrapper;
  },
};

export const QuickEditForm: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '16px' });
    wrapper.style.minHeight = '320px';

    const pop = document.createElement('fx-popover');
    pop.setAttribute('heading', 'Rename workspace');
    pop.setAttribute('placement', 'bottom-start');
    pop.setAttribute('arrow', '');

    const trigger = document.createElement('fx-button');
    trigger.setAttribute('slot', 'trigger');
    trigger.setAttribute('variant', 'secondary');
    trigger.textContent = 'Edit workspace';
    pop.append(trigger);

    const input = document.createElement('fx-input');
    input.setAttribute('label', 'Workspace name');
    input.setAttribute('value', 'Mason Core');
    pop.append(input);

    const save = document.createElement('fx-button');
    save.setAttribute('slot', 'footer');
    save.setAttribute('size', 'sm');
    save.setAttribute('variant', 'primary');
    save.textContent = 'Save';
    save.addEventListener('click', () => {
      trigger.textContent = `Workspace: ${input.getAttribute('value') || 'Mason Core'}`;
      (pop as unknown as { hide: (r?: string) => void }).hide('save');
    });
    pop.append(save);

    wrapper.append(pop);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      buildPopover({
        heading: 'Account switcher',
        placement: 'bottom-start',
        offset: 8,
        arrow: true,
        closeOnOutside: true,
        closeOnEscape: true,
      }),
    ),
};
