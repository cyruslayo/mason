import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { caption, row, themeMatrix } from './story-utils';

/**
 * Cross-batch composition.
 *
 * Every atom here was built in a separate worktree (2B selection/feedback,
 * 2C progress/data, 2D advanced inputs) plus the Sprint 1 / 2A foundation.
 * They snap together purely through the public attribute API, default slots
 * and composed events — no shared module, no cross-atom imports.
 */

/** Rough password score 0–100, driving the slotted `<fx-meter>` live. */
const strengthFor = (value: string): number => {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score += 30;
  else score += value.length * 3;
  if (value.length >= 12) score += 10;
  if (/[a-z]/.test(value)) score += 15;
  if (/[A-Z]/.test(value)) score += 15;
  if (/[0-9]/.test(value)) score += 15;
  if (/[^A-Za-z0-9]/.test(value)) score += 15;
  return Math.min(100, score);
};

const buildAvatar = (): HTMLElement => {
  const avatar = document.createElement('fx-avatar');
  avatar.setAttribute('name', 'Ada Lovelace');
  avatar.setAttribute('size', 'xl');

  const dot = document.createElement('fx-status-dot');
  dot.setAttribute('slot', 'status');
  dot.setAttribute('status', 'online');
  dot.setAttribute('pulse', '');
  dot.setAttribute('label', 'Online');
  avatar.append(dot);
  return avatar;
};

const buildPassword = (): HTMLElement => {
  const password = document.createElement('fx-password-input');
  password.setAttribute('label', 'Password');
  password.setAttribute('placeholder', 'Type a password…');

  const meter = document.createElement('fx-meter');
  meter.setAttribute('slot', 'strength');
  meter.setAttribute('value', '0');
  meter.setAttribute('segments', '4');
  meter.setAttribute('low', '0.33');
  meter.setAttribute('high', '0.66');
  meter.setAttribute('label', 'Strength');
  password.append(meter);

  // The atom emits `fx-input` (bubbling, composed); the meter is driven by
  // the public `value` attribute — composition without a shared parent module.
  password.addEventListener('fx-input', (event) => {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    meter.setAttribute('value', String(strengthFor(detail.value)));
  });

  return password;
};

const buildSurface = (): HTMLElement => {
  const surface = document.createElement('fx-surface');
  surface.setAttribute('elevation', '1');
  surface.setAttribute('padding', 'md');
  surface.setAttribute('radius', 'lg');

  const head = row('14px');

  const badge = document.createElement('fx-badge');
  badge.setAttribute('variant', 'success');
  badge.setAttribute('dot', '');
  badge.textContent = 'Live';

  const flow = document.createElement('fx-number-flow');
  flow.setAttribute('value', '48219');
  flow.setAttribute('prefix', '$');
  flow.setAttribute('decimals', '0');

  const ring = document.createElement('fx-progress-ring');
  ring.setAttribute('value', '72');
  ring.setAttribute('size', '44');
  ring.setAttribute('show-value', '');
  ring.setAttribute('variant', 'accent');
  ring.setAttribute('label', 'Quota');

  head.append(badge, flow, ring);

  const actions = row('12px');

  const tooltip = document.createElement('fx-tooltip');
  tooltip.setAttribute('text', 'Copy share link');
  tooltip.setAttribute('placement', 'top');

  const iconButton = document.createElement('fx-icon-button');
  iconButton.setAttribute('label', 'Copy share link');
  iconButton.setAttribute('variant', 'ghost');
  iconButton.setAttribute('shape', 'circle');

  const icon = document.createElement('fx-icon');
  icon.setAttribute('name', 'copy');
  icon.setAttribute('size', 'sm');
  iconButton.append(icon);
  tooltip.append(iconButton);

  const chip = document.createElement('fx-chip');
  chip.setAttribute('variant', 'accent');
  chip.setAttribute('removable', '');
  chip.textContent = 'Realtime';

  const kbd = document.createElement('fx-kbd');
  kbd.textContent = '⌘ K';

  actions.append(tooltip, chip, kbd);

  surface.append(head, actions);
  return surface;
};

const buildShowcase = (): HTMLElement => {
  const column = document.createElement('div');
  column.style.display = 'flex';
  column.style.flexDirection = 'column';
  column.style.gap = '18px';
  column.style.width = '100%';
  column.style.minWidth = '0';

  const identity = row('14px');
  identity.append(
    buildAvatar(),
    caption('2C avatar + 2B status dot (slot="status")'),
  );

  const password = buildPassword();
  password.style.maxWidth = '360px';

  const surface = buildSurface();
  surface.style.width = '100%';

  column.append(identity, password, surface);
  return column;
};

const meta = {
  title: 'Atoms/Composition Showcase',
  tags: ['autodocs'],
  render: () =>
    themeMatrix(() => buildShowcase()),
  parameters: {
    docs: {
      description: {
        component:
          'Proves that atoms built independently across batches snap together: ' +
          'a 2C avatar wrapping a 2B status dot, a 2D password input feeding a ' +
          '2C meter through the composed `fx-input` event, and a 2A surface ' +
          'hosting 2B badges/chips/tooltips, a 2C number-flow + progress-ring, ' +
          'and a 2A kbd.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Showcase: Story = {};
