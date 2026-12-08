import type { Meta, StoryObj } from '@storybook/html-vite';

import '../index';
import '../tokens/tokens.css';
import { setFlag, themeMatrix } from '../atoms/story-utils';

/**
 * Cross-batch molecule composition.
 *
 * Every molecule here was built in a separate, parallel worktree: Batch 3A
 * (forms & input controls), 3B (navigation & overlays) and 3C (content, cards
 * & data). They snap together purely through the public attribute API, named
 * slots and composed events — no shared module, no cross-molecule imports.
 *
 * Layout: a top bar, a metric row and a content area, plus an action button
 * that opens a dialog composing four 3A controls.
 */

const MEDIA_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#5e6ad2"/><stop offset="1" stop-color="#121316"/>' +
    '</linearGradient></defs><rect width="800" height="450" fill="url(#g)"/></svg>',
)}`;

const BREADCRUMB = [
  { label: 'Workspace' },
  { label: 'Design System' },
  { label: 'Molecules' },
  { label: 'Composition' },
];

const MENU_ITEMS = [
  { id: 'new', label: 'New document', icon: 'plus', shortcut: '⌘N' },
  { id: 'duplicate', label: 'Duplicate', icon: 'copy', shortcut: '⌘D' },
  { id: 'sparkles', label: 'Summarise', icon: 'sparkles' },
  { id: 'divider', divider: true },
  { id: 'archive', label: 'Archive', icon: 'alert' },
  { id: 'delete', label: 'Delete', icon: 'close', shortcut: '⌫', danger: true },
];

const COMBO_OPTIONS = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'design', label: 'Design' },
  { value: 'product', label: 'Product' },
  { value: 'research', label: 'Research' },
  { value: 'support', label: 'Support' },
];

const CODE = `const debounce = (fn, wait = 220) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
};`;

const column = (gap: string): HTMLDivElement => {
  const node = document.createElement('div');
  node.style.display = 'flex';
  node.style.flexDirection = 'column';
  node.style.gap = gap;
  node.style.minWidth = '0';
  return node;
};

const menuTrigger = (): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Actions';
  button.setAttribute('slot', 'trigger');
  button.style.cssText =
    'display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;' +
    'border-radius:var(--fx-radius-md);border:1px solid var(--fx-border-strong);' +
    'background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;' +
    'font-size:var(--fx-text-sm);cursor:pointer;';
  return button;
};

const buildTopBar = (): HTMLElement => {
  const bar = document.createElement('div');
  bar.style.display = 'flex';
  bar.style.flexWrap = 'wrap';
  bar.style.alignItems = 'center';
  bar.style.gap = '12px';
  bar.style.width = '100%';
  bar.style.paddingBottom = '14px';
  bar.style.borderBottom = '1px solid var(--fx-border)';

  const breadcrumb = document.createElement('fx-breadcrumb');
  breadcrumb.setAttribute('items', JSON.stringify(BREADCRUMB));
  breadcrumb.setAttribute('separator', 'chevron');
  breadcrumb.style.flex = '1 1 220px';
  breadcrumb.style.minWidth = '0';

  const search = document.createElement('fx-search-input');
  search.setAttribute('placeholder', 'Search molecules…');
  search.setAttribute('shortcut', '⌘K');
  search.setAttribute('aria-label', 'Search molecules');
  search.style.flex = '0 1 280px';

  const menu = document.createElement('fx-menu');
  menu.setAttribute('items', JSON.stringify(MENU_ITEMS));
  menu.setAttribute('placement', 'bottom-end');
  menu.append(menuTrigger());

  bar.append(breadcrumb, search, menu);
  return bar;
};

const buildMetricRow = (): HTMLElement => {
  const row = document.createElement('div');
  row.style.display = 'grid';
  row.style.gridTemplateColumns = 'repeat(auto-fit, minmax(200px, 1fr))';
  row.style.gap = '14px';
  row.style.width = '100%';

  const stat = document.createElement('fx-stat-card');
  stat.setAttribute('label', 'Monthly recurring revenue');
  stat.setAttribute('value', '128400');
  stat.setAttribute('prefix', '$');
  stat.setAttribute('decimals', '0');
  stat.setAttribute('delta', '+12.4%');
  stat.setAttribute('trend', 'up');
  stat.setAttribute('sparkline', '42,48,46,58,55,68,64,79,86,92,88,104,118,126');
  stat.style.width = '100%';

  // Interactive card with an edge-to-edge <fx-image> in the media slot.
  const card = document.createElement('fx-card');
  card.setAttribute('elevation', '1');
  card.setAttribute('padding', 'md');
  setFlag(card, 'interactive', true);
  card.style.width = '100%';

  const image = document.createElement('fx-image');
  image.setAttribute('src', MEDIA_SRC);
  image.setAttribute('alt', 'Abstract gradient artwork');
  image.setAttribute('aspect', '16 / 9');
  image.setAttribute('radius', 'none');
  image.setAttribute('data-testid', 'card-media');
  image.slot = 'media';
  card.append(image);

  const header = document.createElement('strong');
  header.slot = 'header';
  header.style.fontSize = '0.9375rem';
  header.style.letterSpacing = 'var(--fx-tracking-tight)';
  header.textContent = 'Molecules, composed';
  card.append(header);

  const body = document.createElement('p');
  body.style.margin = '0';
  body.style.fontSize = '0.875rem';
  body.style.lineHeight = '1.6';
  body.style.color = 'var(--fx-ink-muted)';
  body.textContent =
    'Media runs edge to edge; the 3C card hosts a 3C image that was built before the margin fix landed on 3B.';
  card.append(body);

  const pill = document.createElement('fx-media-pill');
  pill.setAttribute('title', 'Ambient Systems');
  pill.setAttribute('artist', 'Mason · voiceover');
  pill.setAttribute('duration', '180');
  pill.setAttribute('current-time', '72');

  row.append(stat, card, pill);
  return row;
};

const buildAccordion = (): HTMLElement => {
  const accordion = document.createElement('fx-accordion');
  accordion.setAttribute('variant', 'bordered');

  const sections: ReadonlyArray<{ heading: string; meta: string; body: string }> = [
    {
      heading: 'Spatial spring',
      meta: '170 / 22',
      body: 'Large layout surfaces settle on the calm 170/22 spatial spring — deliberately softer than the 320–340 control springs.',
    },
    {
      heading: 'Reveal grammar',
      meta: '0.46 s',
      body: 'Panels expand on the spatial spring and collapse crisper, on a 0.24 s power2.inOut curve.',
    },
  ];

  sections.forEach((section, index) => {
    const item = document.createElement('fx-accordion-item');
    item.setAttribute('heading', section.heading);
    if (index === 0) item.setAttribute('open', '');

    const meta = document.createElement('span');
    meta.slot = 'meta';
    meta.textContent = section.meta;
    item.append(meta);

    const text = document.createElement('p');
    text.style.margin = '0';
    text.textContent = section.body;
    item.append(text);

    accordion.append(item);
  });

  return accordion;
};

const buildDialog = (): { trigger: HTMLElement; dialog: HTMLElement } => {
  const trigger = document.createElement('fx-button');
  trigger.setAttribute('variant', 'primary');
  trigger.setAttribute('size', 'md');
  trigger.textContent = 'New feedback';
  trigger.setAttribute('data-testid', 'dialog-trigger');

  const dialog = document.createElement('fx-dialog');
  dialog.setAttribute('heading', 'Share feedback');
  dialog.setAttribute('description', 'Batch 3A controls, composed inside a 3B dialog.');
  dialog.setAttribute('size', 'md');

  type DialogApi = HTMLElement & { show: () => void; hide: (reason?: string) => void };
  const api = dialog as DialogApi;

  const form = column('16px');

  const field = document.createElement('fx-form-field');
  field.setAttribute('label', 'Title');
  field.setAttribute('required', '');
  field.setAttribute('helper', 'A short summary that fits in a notification.');
  const input = document.createElement('fx-input');
  input.setAttribute('placeholder', 'e.g. Motion tokens feel heavy');
  field.append(input);

  const combo = document.createElement('fx-combobox');
  combo.setAttribute('label', 'Team');
  combo.setAttribute('placeholder', 'Pick a team…');
  combo.setAttribute('options', JSON.stringify(COMBO_OPTIONS));
  combo.setAttribute('clearable', '');

  const tags = document.createElement('fx-tag-input');
  tags.setAttribute('label', 'Labels');
  tags.setAttribute('placeholder', 'Type a label, then Enter');
  tags.setAttribute('values', JSON.stringify(['motion', 'tokens']));

  const rating = document.createElement('fx-rating');
  rating.setAttribute('label', 'How strong is the signal?');
  rating.setAttribute('value', '3');

  form.append(field, combo, tags, rating);

  const cancel = document.createElement('fx-button');
  cancel.setAttribute('variant', 'ghost');
  cancel.setAttribute('slot', 'footer');
  cancel.textContent = 'Cancel';
  cancel.addEventListener('click', () => api.hide('cancel'));

  const publish = document.createElement('fx-button');
  publish.setAttribute('variant', 'primary');
  publish.setAttribute('slot', 'footer');
  publish.textContent = 'Share';
  publish.addEventListener('click', () => api.hide('confirm'));

  dialog.append(form, cancel, publish);
  trigger.addEventListener('click', () => api.show());

  return { trigger, dialog };
};

const buildShowcase = (): HTMLElement => {
  const shell = column('18px');
  shell.style.width = '100%';
  shell.style.minWidth = '0';
  shell.style.padding = '28px';
  shell.style.borderRadius = '16px';
  shell.style.border = '1px solid var(--fx-border)';
  shell.style.background = 'var(--fx-surface)';

  const { trigger, dialog } = buildDialog();

  const headline = document.createElement('div');
  headline.style.display = 'flex';
  headline.style.alignItems = 'center';
  headline.style.justifyContent = 'space-between';
  headline.style.gap = '12px';
  headline.style.flexWrap = 'wrap';

  const title = document.createElement('h3');
  title.style.margin = '0';
  title.style.fontSize = '1.0625rem';
  title.style.letterSpacing = 'var(--fx-tracking-tight)';
  title.textContent = 'Three worktrees, one surface';

  headline.append(title, trigger);

  const alert = document.createElement('fx-alert');
  alert.setAttribute('variant', 'info');
  alert.setAttribute('heading', 'Composed from parallel branches');
  setFlag(alert, 'dismissible', true);
  alert.textContent =
    'Breadcrumb, search, menu, stat card, media pill and dialog came from three independent worktrees and render together with no glue code.';
  alert.style.width = '100%';

  const contentRow = column('16px');
  contentRow.append(alert, buildAccordion());

  const code = document.createElement('fx-code-block');
  code.setAttribute('language', 'ts');
  code.setAttribute('filename', 'debounce.ts');
  code.setAttribute('code', CODE);
  setFlag(code, 'line-numbers', true);
  code.style.width = '100%';

  const pagination = document.createElement('fx-pagination');
  pagination.setAttribute('variant', 'dots');
  pagination.setAttribute('total', '6');
  pagination.setAttribute('page', '2');

  contentRow.append(code, pagination);

  shell.append(headline, buildTopBar(), buildMetricRow(), contentRow, dialog);
  return shell;
};

const meta = {
  title: 'Molecules/Composition Showcase',
  tags: ['autodocs'],
  render: () => themeMatrix(() => buildShowcase()),
  parameters: {
    docs: {
      description: {
        component:
          'Cross-batch composition proving that molecules built in separate ' +
          'worktrees snap together: a 3B breadcrumb + 3A search + 3B menu top bar, ' +
          '3C stat-card + card (edge-to-edge 3C image) + media-pill metric row, ' +
          'and a 3C alert + 3B accordion + 3C code-block + 3B pagination content ' +
          'area, with a 3A form-field + combobox + tag-input + rating inside a 3B dialog.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Showcase: Story = {};
