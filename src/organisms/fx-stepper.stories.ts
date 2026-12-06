import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-4c';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface StepperArgs {
  orientation: 'horizontal' | 'vertical';
  active: number;
  clickable: boolean;
  linear: boolean;
  errorStep: number;
}

const stepLabels = [
  { id: 'account', label: 'Account', description: 'Profile & email' },
  { id: 'workspace', label: 'Workspace', description: 'Team & settings' },
  { id: 'billing', label: 'Billing', description: 'Plan & payment' },
  { id: 'review', label: 'Review', description: 'Confirm & launch' },
];

const buildSteps = (errorStep: number): string =>
  JSON.stringify(
    stepLabels.map((step, index) => (index === errorStep ? { ...step, status: 'error' } : step)),
  );

const createStepper = (args: StepperArgs): HTMLElement => {
  const el = document.createElement('fx-stepper');
  el.setAttribute('steps', buildSteps(args.errorStep));
  el.setAttribute('active', String(args.active));
  el.setAttribute('orientation', args.orientation);
  setFlag(el, 'clickable', args.clickable);
  if (!args.linear) el.setAttribute('linear', 'false');
  el.style.width = '100%';
  return el;
};

const log = (host: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-step-change: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-step-change', (event) => {
    const detail = (event as CustomEvent<{ index: number; id: string }>).detail;
    output.textContent = `fx-step-change: { index: ${detail.index}, id: "${detail.id}" }`;
  });

  return output;
};

const meta = {
  title: 'Organisms/Stepper',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    const stepper = createStepper(args);
    wrapper.append(
      caption(args.orientation === 'vertical' ? 'ArrowUp / ArrowDown to move' : 'ArrowLeft / ArrowRight to move'),
      stepper,
      log(stepper),
    );
    return wrapper;
  },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    active: { control: { type: 'range', min: 0, max: 3, step: 1 } },
    clickable: { control: 'boolean' },
    linear: { control: 'boolean' },
    errorStep: { control: { type: 'range', min: -1, max: 3, step: 1 } },
  },
  args: {
    orientation: 'horizontal',
    active: 1,
    clickable: true,
    linear: true,
    errorStep: -1,
  },
} satisfies Meta<StepperArgs>;

export default meta;
type Story = StoryObj<StepperArgs>;

export const Horizontal: Story = {};

export const Vertical: Story = {
  args: { orientation: 'vertical', active: 2 },
};

export const WithError: Story = {
  args: { active: 2, errorStep: 1, linear: false },
};

export const ReadOnly: Story = {
  args: { clickable: false, active: 2 },
};

export const InteractiveProgression: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    let active = 0;
    const steps = JSON.stringify(stepLabels);

    const stepper = document.createElement('fx-stepper');
    stepper.setAttribute('steps', steps);
    stepper.setAttribute('active', '0');
    stepper.setAttribute('clickable', '');
    stepper.style.width = '100%';

    const controls = row('10px');
    const backBtn = document.createElement('fx-button');
    backBtn.setAttribute('variant', 'secondary');
    backBtn.setAttribute('size', 'sm');
    backBtn.textContent = 'Back';

    const nextBtn = document.createElement('fx-button');
    nextBtn.setAttribute('size', 'sm');
    nextBtn.textContent = 'Next step';

    const finishBtn = document.createElement('fx-button');
    finishBtn.setAttribute('variant', 'secondary');
    finishBtn.setAttribute('size', 'sm');
    finishBtn.textContent = 'Finish';

    const statusEl = document.createElement('p');
    statusEl.style.margin = '0';
    statusEl.style.fontFamily = 'var(--fx-font-mono)';
    statusEl.style.fontSize = '0.6875rem';
    statusEl.style.color = 'var(--fx-ink-muted)';
    statusEl.textContent = `active: 0 (${stepLabels[0].label})`;

    const renderState = (): void => {
      stepper.setAttribute('active', String(active));
      statusEl.textContent = `active: ${active} (${stepLabels[active]?.label ?? 'done'})`;
      backBtn.toggleAttribute('disabled', active === 0);
      nextBtn.toggleAttribute('hidden', active >= stepLabels.length - 1);
      finishBtn.toggleAttribute('hidden', active < stepLabels.length - 1);
    };

    backBtn.addEventListener('click', () => {
      if (active > 0) {
        active -= 1;
        renderState();
      }
    });
    nextBtn.addEventListener('click', () => {
      if (active < stepLabels.length - 1) {
        active += 1;
        renderState();
      }
    });
    finishBtn.addEventListener('click', () => {
      active = 0;
      renderState();
    });

    const listen = document.createElement('p');
    listen.style.margin = '0';
    listen.style.fontFamily = 'var(--fx-font-mono)';
    listen.style.fontSize = '0.6875rem';
    listen.style.color = 'var(--fx-ink-muted)';
    listen.textContent = 'clickable: click a marker or use arrow keys to jump';
    stepper.addEventListener('fx-step-change', (event) => {
      const detail = (event as CustomEvent<{ index: number; id: string }>).detail;
      active = detail.index;
      renderState();
      listen.textContent = `fx-step-change: { index: ${detail.index}, id: "${detail.id}" }`;
    });

    controls.append(backBtn, nextBtn, finishBtn);
    wrapper.append(caption('interactive step progression'), stepper, controls, statusEl, listen);
    renderState();
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const box = document.createElement('div');
      box.style.display = 'flex';
      box.style.flexDirection = 'column';
      box.style.gap = '24px';
      box.style.width = '100%';
      box.append(
        createStepper({ orientation: 'horizontal', active: 1, clickable: true, linear: true, errorStep: -1 }),
        createStepper({ orientation: 'vertical', active: 2, clickable: true, linear: true, errorStep: -1 }),
      );
      return box;
    }),
};
