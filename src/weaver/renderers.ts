/**
 * Pure `<fx-*>` renderers for Mason's three A2UI v0.9.1 catalog packs.
 *
 * Every renderer is a pure `(input) => Node` function. They build nodes strictly
 * through `createElement` / `setAttribute` / `textContent` / `appendChild`, so
 * there is not a single HTML sink in this module. `WebSurfaceRenderer` replaces
 * the whole subtree on each render, so renderers never retain mutable state
 * across renders:
 *
 *  - discrete UI state (active tab, open modal) lives in mount-local state via
 *    `interactions.getLocalState` / `setLocalState`;
 *  - inputs write through `interactions.writeInput` and register a stable
 *    control identity so focus/caret survive the atomic replace;
 *  - action triggers dispatch through `interactions.dispatchAction`;
 *  - layout resolves children from `location`-aware relationships and applies
 *    `flex-grow` from `childProperties.weight`.
 */

import type { HydratedValue, JsonValue } from '@cylayo/weaver-core';
import type {
  RendererRegistration,
  WebComponentRenderInput,
  WebRenderedRelationship,
} from '@cylayo/weaver-web';

import type {} from './register';

import {
  MASON_CORE_CATALOG_ID,
  MASON_DASHBOARD_CATALOG_ID,
  MASON_EDITORIAL_CATALOG_ID,
  MASON_MOBILE_CATALOG_ID,
} from './catalogs';

type Input = WebComponentRenderInput;

/* ------------------------------------------------------------------ *
 * Guarded value readers
 * ------------------------------------------------------------------ */

const asString = (value: HydratedValue, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;

const asOptionalString = (value: HydratedValue): string | undefined =>
  typeof value === 'string' ? value : undefined;

const asNumber = (value: HydratedValue, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const asOptionalNumber = (value: HydratedValue): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined;

const asBoolean = (value: HydratedValue, fallback = false): boolean =>
  typeof value === 'boolean' ? value : fallback;

const asArray = (value: HydratedValue): readonly HydratedValue[] =>
  Array.isArray(value) ? value : [];

const asRecordArray = (value: HydratedValue): ReadonlyArray<Record<string, HydratedValue>> =>
  asArray(value).filter(
    (entry): entry is Record<string, HydratedValue> =>
      entry !== null && typeof entry === 'object' && !Array.isArray(entry),
  );

const oneOf = (value: HydratedValue, allowed: readonly string[], fallback: string): string =>
  typeof value === 'string' && allowed.includes(value) ? value : fallback;

const setAttr = (element: Element, name: string, value: string | undefined): void => {
  if (value === undefined) return;
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
};

const text = (document: Document, value: string): Text => document.createTextNode(value);

const el = <K extends keyof HTMLElementTagNameMap>(
  document: Document,
  tag: K,
): HTMLElementTagNameMap[K] => document.createElement(tag);


/* ------------------------------------------------------------------ *
 * Relationship helpers
 * ------------------------------------------------------------------ */

/** Children of a named relationship, honouring both `list` and `template` kinds. */
const relationshipChildren = (
  relationships: readonly WebRenderedRelationship[],
  property: string,
): readonly Node[] => {
  const relationship = relationships.find((candidate) => candidate.property === property);
  if (relationship === undefined) return [];
  return relationship.kind === 'single'
    ? relationship.child === undefined
      ? []
      : [relationship.child]
    : relationship.children;
};

/** The single child of a named relationship (`child`, `trigger`, `content`). */
const relationshipChild = (
  relationships: readonly WebRenderedRelationship[],
  property: string,
): Node | undefined => {
  const relationship = relationships.find(
    (candidate) => candidate.property === property && candidate.kind === 'single',
  );
  return relationship !== undefined && relationship.kind === 'single'
    ? relationship.child
    : undefined;
};

/** Per-child hydrated properties for a named relationship. */
const relationshipChildProperties = (
  relationships: readonly WebRenderedRelationship[],
  property: string,
): ReadonlyArray<Readonly<Record<string, HydratedValue>>> => {
  const relationship = relationships.find((candidate) => candidate.property === property);
  if (relationship === undefined) return [];
  if (relationship.kind === 'single') {
    return relationship.childProperties === undefined ? [] : [relationship.childProperties];
  }
  return relationship.childProperties ?? [];
};

const weightOf = (
  properties: Readonly<Record<string, HydratedValue>> | undefined,
): number | undefined => {
  if (properties === undefined) return undefined;
  const weight = properties.weight;
  return typeof weight === 'number' && Number.isFinite(weight) && weight >= 0 ? weight : undefined;
};

const applyWeight = (node: Node, weight: number | undefined): void => {
  if (weight === undefined || weight === 0) return;
  if (node.nodeType === 1 && 'style' in node) {
    (node as HTMLElement).style.flexGrow = String(weight);
  }
};

/**
 * Appends a named relationship's children, applying `flex-grow` from each
 * child's `childProperties.weight`. Weight applies in any flex parent, so it is
 * applied unconditionally; `stretch` weights default to 1.
 */
const appendChildren = (
  parent: Element,
  relationships: readonly WebRenderedRelationship[],
  property: string,
  options: { stretch?: boolean } = {},
): void => {
  const children = relationshipChildren(relationships, property);
  const props = relationshipChildProperties(relationships, property);
  children.forEach((child, index) => {
    const explicit = weightOf(props[index]);
    const weight = explicit ?? (options.stretch ? 1 : undefined);
    applyWeight(child, weight);
    parent.appendChild(child);
  });
};

/* ------------------------------------------------------------------ *
 * Shared styling helpers (inline; no stylesheet dependency)
 * ------------------------------------------------------------------ */

const stack = (document: Document, direction: 'row' | 'column'): HTMLDivElement => {
  const node = el(document, 'div');
  node.style.display = 'flex';
  node.style.flexDirection = direction;
  node.style.minWidth = '0';
  node.style.minHeight = '0';
  return node;
};

const mapJustify = (value: HydratedValue): string => {
  switch (value) {
    case 'center':
      return 'center';
    case 'end':
      return 'flex-end';
    case 'spaceBetween':
      return 'space-between';
    case 'spaceAround':
      return 'space-around';
    case 'spaceEvenly':
      return 'space-evenly';
    case 'stretch':
    case 'start':
    default:
      return 'flex-start';
  }
};

const mapAlign = (value: HydratedValue): string => {
  switch (value) {
    case 'center':
      return 'center';
    case 'end':
      return 'flex-end';
    case 'start':
      return 'flex-start';
    case 'stretch':
    default:
      return 'stretch';
  }
};

const gapFor = (direction: 'row' | 'column'): string => (direction === 'row' ? '12px' : '12px');

/* ------------------------------------------------------------------ *
 * Layout & structural primitives
 * ------------------------------------------------------------------ */

const setAgentState = (element: Element, state: HydratedValue): void => {
  const normalized = oneOf(
    state,
    ['idle', 'thinking', 'streaming', 'updated', 'needs-approval'],
    '',
  );
  if (normalized !== '') element.setAttribute('agent-state', normalized);
};

const setThemeMode = (element: Element, mode: HydratedValue): void => {
  const normalized = oneOf(mode, ['dark', 'light'], '');
  if (normalized !== '') element.setAttribute('data-theme', normalized);
};

const renderColumn = ({ document, properties, relationships }: Input): Node => {
  const node = stack(document, 'column');
  node.style.gap = gapFor('column');
  node.style.justifyContent = mapJustify(properties.justify);
  node.style.alignItems = mapAlign(properties.align);
  setThemeMode(node, properties.themeMode);
  appendChildren(node, relationships, 'children', {
    stretch: properties.justify === 'stretch',
  });
  return node;
};

const renderRow = ({ document, properties, relationships }: Input): Node => {
  const node = stack(document, 'row');
  node.style.gap = gapFor('row');
  node.style.flexWrap = 'wrap';
  node.style.justifyContent = mapJustify(properties.justify);
  node.style.alignItems = mapAlign(properties.align);
  appendChildren(node, relationships, 'children', {
    stretch: properties.justify === 'stretch',
  });
  return node;
};

const renderList = ({ document, properties, relationships }: Input): Node => {
  const horizontal = properties.direction === 'horizontal';
  const node = stack(document, horizontal ? 'row' : 'column');
  node.style.gap = '10px';
  node.setAttribute('role', 'list');
  if (horizontal) {
    node.style.overflowX = 'auto';
    node.style.flexWrap = 'nowrap';
  }
  const children = relationshipChildren(relationships, 'children');
  for (const child of children) {
    const item = el(document, 'div');
    item.setAttribute('role', 'listitem');
    item.style.minWidth = '0';
    if (horizontal) {
      item.style.flexShrink = '0';
      item.style.maxWidth = '100%';
    }
    item.appendChild(child);
    node.appendChild(item);
  }
  return node;
};

const renderCard = ({ document, properties, relationships }: Input): Node => {
  const card = el(document, 'fx-card');
  setAttr(card, 'elevation', oneOf(properties.elevation, ['0', '1', '2'], '1'));
  if (asBoolean(properties.interactive)) card.setAttribute('interactive', '');
  setAgentState(card, properties.agentState);
  const child = relationshipChild(relationships, 'child');
  if (child !== undefined) card.appendChild(child);
  return card;
};

const renderSurface = ({ document, properties, relationships }: Input): Node => {
  const surface = el(document, 'fx-surface');
  setAttr(surface, 'elevation', oneOf(properties.elevation, ['0', '1', '2'], '1'));
  setAttr(surface, 'padding', oneOf(properties.padding, ['none', 'sm', 'md', 'lg'], 'md'));
  setAgentState(surface, properties.agentState);
  setThemeMode(surface, properties.themeMode);
  appendChildren(surface, relationships, 'children');
  return surface;
};

const renderDivider = ({ document, properties }: Input): Node => {
  const divider = el(document, 'fx-divider');
  setAttr(divider, 'orientation', oneOf(properties.orientation, ['horizontal', 'vertical'], 'horizontal'));
  return divider;
};

/* ------------------------------------------------------------------ *
 * Display primitives
 * ------------------------------------------------------------------ */

const renderText = ({ document, properties }: Input): Node => {
  const variant = oneOf(properties.variant, ['h1', 'h2', 'h3', 'h4', 'h5', 'caption', 'body'], 'body');
  const tag =
    variant === 'caption'
      ? 'small'
      : variant === 'body'
        ? 'p'
        : (variant as 'h1' | 'h2' | 'h3' | 'h4' | 'h5');
  const node = el(document, tag);
  node.style.margin = '0';
  if (variant === 'caption') {
    node.style.fontSize = 'var(--fx-text-xs, 0.6875rem)';
    node.style.color = 'var(--fx-ink-muted, inherit)';
  } else if (variant === 'body') {
    node.style.fontSize = 'var(--fx-text-md, 0.9375rem)';
    node.style.lineHeight = 'var(--fx-leading-normal, 1.5)';
  } else {
    node.style.lineHeight = 'var(--fx-leading-tight, 1.25)';
    node.style.fontWeight = variant === 'h1' || variant === 'h2' ? '600' : '550';
  }
  node.textContent = asString(properties.text);
  return node;
};

const renderBadge = ({ document, properties }: Input): Node => {
  const badge = el(document, 'fx-badge');
  setAttr(badge, 'variant', oneOf(properties.variant, ['default', 'accent', 'success', 'warning', 'danger'], 'default'));
  if (asBoolean(properties.dot)) badge.setAttribute('dot', '');
  badge.appendChild(text(document, asString(properties.text)));
  return badge;
};

const renderAlert = ({ document, properties, relationships }: Input): Node => {
  const alert = el(document, 'fx-alert');
  setAttr(alert, 'variant', oneOf(properties.variant, ['info', 'success', 'warning', 'danger'], 'info'));
  setAttr(alert, 'heading', asString(properties.title));
  const body = asOptionalString(properties.description);
  if (body !== undefined) alert.appendChild(text(document, body));
  for (const child of relationshipChildren(relationships, 'children')) alert.appendChild(child);
  return alert;
};

const renderProgress = ({ document, properties }: Input): Node => {
  const progress = el(document, 'fx-progress');
  progress.setAttribute('value', String(asNumber(properties.value)));
  progress.setAttribute('max', String(asNumber(properties.max, 100)));
  setAttr(progress, 'variant', oneOf(properties.variant, ['accent', 'success', 'warning', 'danger'], 'accent'));
  const label = asOptionalString(properties.label);
  if (label !== undefined && label !== '') {
    progress.setAttribute('label', label);
    progress.setAttribute('show-value', '');
  }
  return progress;
};

const renderIcon = ({ document, properties }: Input): Node => {
  const icon = el(document, 'fx-icon');
  setAttr(icon, 'name', asString(properties.name));
  setAttr(icon, 'size', oneOf(properties.size, ['xs', 'sm', 'md', 'lg', 'xl'], 'md'));
  return icon;
};

const renderEmptyState = ({ document, properties }: Input): Node => {
  const empty = el(document, 'fx-empty-state');
  setAttr(empty, 'icon', asOptionalString(properties.icon) ?? 'sparkles');
  setAttr(empty, 'heading', asString(properties.title));
  setAttr(empty, 'description', asString(properties.description));
  return empty;
};

/* ------------------------------------------------------------------ *
 * Tabs & modal (discrete local state)
 * ------------------------------------------------------------------ */

const tabIndexForRelationship = (relationship: WebRenderedRelationship): number | undefined => {
  if (relationship.kind !== 'single' || relationship.location.length !== 3) return undefined;
  const [tabsSegment, indexSegment, childSegment] = relationship.location;
  return tabsSegment?.kind === 'property' &&
    tabsSegment.name === 'tabs' &&
    indexSegment?.kind === 'arrayIndex' &&
    childSegment?.kind === 'property' &&
    childSegment.name === 'child'
    ? indexSegment.index
    : undefined;
};

const renderTabs = ({ document, properties, relationships, interactions }: Input): Node => {
  const container = el(document, 'div');
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '12px';

  const tabs = asRecordArray(properties.tabs);
  if (tabs.length === 0) return container;

  const stored = interactions.getLocalState<JsonValue>('selectedIndex', 0);
  const selectedIndex =
    typeof stored === 'number' && Number.isInteger(stored) && stored >= 0 && stored < tabs.length
      ? stored
      : 0;

  const childByIndex = new Map<number, Node>();
  for (const relationship of relationships) {
    const index = tabIndexForRelationship(relationship);
    if (index !== undefined && relationship.kind === 'single' && relationship.child !== undefined) {
      childByIndex.set(index, relationship.child);
    }
  }

  const tablist = el(document, 'div');
  tablist.setAttribute('role', 'tablist');
  tablist.style.display = 'flex';
  tablist.style.gap = '4px';
  tablist.style.borderBottom = '1px solid var(--fx-border, rgba(255,255,255,0.08))';

  const panel = el(document, 'div');
  panel.setAttribute('role', 'tabpanel');
  panel.style.paddingTop = '4px';

  tabs.forEach((tab, index) => {
    const button = el(document, 'button');
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.textContent = asString(tab.title);
    const selected = index === selectedIndex;
    button.setAttribute('aria-selected', selected ? 'true' : 'false');
    button.tabIndex = selected ? 0 : -1;
    button.style.cssText = `appearance:none;border:0;background:transparent;cursor:pointer;font:inherit;padding:8px 10px;color:${
      selected ? 'var(--fx-ink, inherit)' : 'var(--fx-ink-muted, inherit)'
    };border-bottom:2px solid ${selected ? 'var(--fx-accent, #5e6ad2)' : 'transparent'};margin-bottom:-1px;`;
    interactions.registerControl(button, `tab:${index}`);
    const select = (next: number): void => {
      interactions.setLocalState('selectedIndex', next);
    };
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', (event) => {
      const key = (event as KeyboardEvent).key;
      let next: number | undefined;
      if (key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (key === 'Home') next = 0;
      else if (key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      (event as KeyboardEvent).preventDefault();
      interactions.registerControl(button, `tab:${next}`);
      select(next);
    });
    tablist.appendChild(button);
  });

  const selectedChild = childByIndex.get(selectedIndex);
  if (selectedChild !== undefined) panel.appendChild(selectedChild);

  container.appendChild(tablist);
  container.appendChild(panel);
  return container;
};

const focusableSelector = 'button,input,select,textarea,a[href],[tabindex]';

const findFocusable = (root: Element): HTMLElement[] => {
  const elements: HTMLElement[] = [];
  if (root.nodeType === 1 && root.matches(focusableSelector)) elements.push(root as HTMLElement);
  for (const node of root.querySelectorAll<HTMLElement>(focusableSelector)) elements.push(node);
  return elements.filter(
    (node) => node.getAttribute('tabindex') !== '-1' && !(node as HTMLInputElement).disabled,
  );
};

const renderModal = ({ document, relationships, interactions }: Input): Node => {
  const container = el(document, 'div');
  const trigger = relationshipChild(relationships, 'trigger');
  if (trigger === undefined) return container;

  const stored = interactions.getLocalState<JsonValue>('open', false);
  const open = stored === true;

  if (!open) {
    const wrapper = el(document, 'div');
    wrapper.appendChild(trigger);
    const firstFocusable = findFocusable(wrapper)[0];
    const openModal = (): void => {
      interactions.setLocalState('open', true);
    };
    wrapper.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        openModal();
      },
      true,
    );
    if (firstFocusable !== undefined) interactions.registerControl(firstFocusable, 'modal-focus');
    else interactions.registerControl(wrapper, 'modal-focus');
    container.appendChild(wrapper);
    return container;
  }

  const dialog = el(document, 'dialog');
  dialog.setAttribute('open', '');
  dialog.setAttribute('aria-modal', 'true');
  dialog.style.cssText =
    'border:1px solid var(--fx-border-strong, rgba(255,255,255,0.16));border-radius:var(--fx-radius-lg, 14px);background:var(--fx-surface-elevated, #121316);color:var(--fx-ink, inherit);padding:20px;max-width:min(560px, calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;';

  const close = el(document, 'fx-close-button');
  close.setAttribute('label', 'Close');
  interactions.registerControl(close, 'modal-focus');
  const closeModal = (): void => {
    interactions.setLocalState('open', false);
  };
  close.addEventListener('click', closeModal);

  const head = el(document, 'div');
  head.style.display = 'flex';
  head.style.justifyContent = 'flex-end';
  head.appendChild(close);

  const content = relationshipChild(relationships, 'content');
  dialog.appendChild(head);
  if (content !== undefined) dialog.appendChild(content);

  dialog.addEventListener('keydown', (event) => {
    if ((event as KeyboardEvent).key === 'Escape') {
      (event as KeyboardEvent).preventDefault();
      closeModal();
    }
  });

  container.appendChild(dialog);
  return container;
};

/* ------------------------------------------------------------------ *
 * Inputs (write via interactions.writeInput + registerControl)
 * ------------------------------------------------------------------ */

const renderTextField = ({ document, properties, interactions }: Input): Node => {
  const variant = oneOf(properties.variant, ['shortText', 'longText', 'number', 'obscured'], 'shortText');
  const input = el(document, 'fx-input');
  setAttr(input, 'label', asString(properties.label));
  setAttr(input, 'placeholder', asOptionalString(properties.placeholder));
  const value = asString(properties.value);
  if (value !== '') input.setAttribute('value', value);
  if (variant === 'number') input.setAttribute('type', 'number');
  if (variant === 'obscured') input.setAttribute('type', 'password');

  const read = (): string => input.value || value;

  if (variant === 'longText') {
    const textarea = el(document, 'fx-textarea');
    setAttr(textarea, 'label', asString(properties.label));
    setAttr(textarea, 'placeholder', asOptionalString(properties.placeholder));
    if (value !== '') textarea.setAttribute('value', value);
    interactions.registerControl(textarea, 'value');
    textarea.addEventListener('fx-input', (event) => {
      const detail = (event as CustomEvent<{ value?: string }>).detail;
      interactions.writeInput('value', detail?.value ?? '');
    });
    return textarea;
  }

  interactions.registerControl(input, 'value');
  input.addEventListener('fx-input', () => {
    interactions.writeInput('value', read());
  });
  return input;
};

const renderCheckBox = ({ document, properties, interactions }: Input): Node => {
  const checkbox = el(document, 'fx-checkbox');
  setAttr(checkbox, 'label', asString(properties.label));
  if (asBoolean(properties.value)) checkbox.setAttribute('checked', '');
  interactions.registerControl(checkbox, 'value');
  checkbox.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ checked?: boolean }>).detail;
    interactions.writeInput('value', detail?.checked === true);
  });
  return checkbox;
};

const renderSelect = ({ document, properties, interactions }: Input): Node => {
  const dropdown = el(document, 'fx-dropdown');
  setAttr(dropdown, 'label', asString(properties.label));
  setAttr(dropdown, 'placeholder', asOptionalString(properties.placeholder));
  const options = asRecordArray(properties.options).map((option) => ({
    value: asString(option.value),
    label: asString(option.label),
  }));
  dropdown.setAttribute('options', JSON.stringify(options));
  const value = asString(properties.value);
  if (value !== '') dropdown.setAttribute('value', value);
  interactions.registerControl(dropdown, 'value');
  dropdown.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value?: string }>).detail;
    if (typeof detail?.value === 'string') interactions.writeInput('value', detail.value);
  });
  return dropdown;
};

const renderDatePicker = ({ document, properties, interactions }: Input): Node => {
  const picker = el(document, 'fx-date-picker');
  setAttr(picker, 'label', asString(properties.label));
  setAttr(picker, 'placeholder', asOptionalString(properties.placeholder));
  const value = asString(properties.value);
  if (value !== '') picker.setAttribute('value', value);
  interactions.registerControl(picker, 'value');
  picker.addEventListener('fx-change', (event) => {
    const detail = (event as CustomEvent<{ value?: string }>).detail;
    if (typeof detail?.value === 'string') interactions.writeInput('value', detail.value);
  });
  return picker;
};

const renderSlider = ({ document, properties, interactions }: Input): Node => {
  const slider = el(document, 'fx-slider');
  setAttr(slider, 'label', asString(properties.label));
  slider.setAttribute('min', String(asNumber(properties.min, 0)));
  slider.setAttribute('max', String(asNumber(properties.max, 100)));
  const step = asOptionalNumber(properties.step);
  if (step !== undefined) slider.setAttribute('step', String(step));
  slider.setAttribute('value', String(asNumber(properties.value)));
  interactions.registerControl(slider, 'value');
  slider.addEventListener('fx-input', (event) => {
    const detail = (event as CustomEvent<{ value?: number }>).detail;
    if (typeof detail?.value === 'number') interactions.writeInput('value', detail.value);
  });
  return slider;
};

/* ------------------------------------------------------------------ *
 * Actions
 * ------------------------------------------------------------------ */

const renderButton = ({ document, properties, relationships, interactions }: Input): Node => {
  const button = el(document, 'fx-button');
  setAttr(button, 'variant', oneOf(properties.variant, ['default', 'primary', 'secondary', 'ghost'], 'default'));
  if (asBoolean(properties.disabled)) button.setAttribute('disabled', '');
  const child = relationshipChild(relationships, 'child');
  if (child !== undefined) button.appendChild(child);
  interactions.registerControl(button, 'action');
  button.addEventListener('click', () => {
    interactions.dispatchAction('action');
  });
  return button;
};

/* ------------------------------------------------------------------ *
 * Dashboard renderers
 * ------------------------------------------------------------------ */

const renderStatCard = ({ document, properties }: Input): Node => {
  const card = el(document, 'fx-stat-card');
  setAttr(card, 'label', asString(properties.label));
  card.setAttribute('value', String(asNumber(properties.value)));
  setAttr(card, 'value-prefix', asOptionalString(properties.prefix));
  setAttr(card, 'suffix', asOptionalString(properties.suffix));
  const decimals = asOptionalNumber(properties.decimals);
  if (decimals !== undefined) card.setAttribute('decimals', String(decimals));
  setAttr(card, 'delta', asOptionalString(properties.delta));
  setAttr(card, 'trend', oneOf(properties.trend, ['up', 'down', 'neutral'], 'neutral'));
  setAttr(card, 'sparkline', asOptionalString(properties.sparkline));
  setAgentState(card, properties.agentState);
  return card;
};

const renderDataTable = ({ document, properties }: Input): Node => {
  const wrapper = el(document, 'div');
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('tabindex', '0');
  wrapper.setAttribute('aria-label', 'Data table, scrollable');
  wrapper.style.overflowX = 'auto';

  const table = el(document, 'fx-data-table');
  const columns = asRecordArray(properties.columns).map((column) => ({
    key: asString(column.key),
    label: asString(column.label),
    numeric: asBoolean(column.numeric),
    sortable: asBoolean(column.sortable),
    align: asOptionalString(column.align),
    width: asOptionalString(column.width),
  }));
  table.setAttribute('columns', JSON.stringify(columns));
  table.setAttribute('rows', JSON.stringify(asRecordArray(properties.rows)));
  setAttr(table, 'density', oneOf(properties.density, ['comfortable', 'compact'], 'comfortable'));
  setAttr(table, 'empty-title', asOptionalString(properties.emptyTitle));
  setAgentState(table, properties.agentState);

  wrapper.appendChild(table);
  return wrapper;
};

const renderChart = ({ document, properties }: Input): Node => {
  const series = asRecordArray(properties.series)
    .map((entry) => ({
      name: asString(entry.name),
      color: asOptionalString(entry.color),
      data: asRecordArray(entry.data).map((point) => ({
        label: asString(point.label),
        value: asNumber(point.value),
      })),
    }))
    .filter((entry) => entry.name !== '' && entry.data.length > 0);

  const chart = el(document, 'fx-chart');
  chart.setAttribute('type', oneOf(properties.type, ['line', 'area', 'bar', 'donut'], 'line'));
  setAttr(chart, 'title', asString(properties.title));
  chart.setAttribute('series', JSON.stringify(series));
  chart.setAttribute('height', String(asNumber(properties.height, 200)));
  chart.setAttribute('show-legend', asBoolean(properties.showLegend, true) ? '' : 'false');
  setAttr(chart, 'value-prefix', asOptionalString(properties.valuePrefix));
  setAttr(chart, 'value-suffix', asOptionalString(properties.valueSuffix));
  setAgentState(chart, properties.agentState);

  const label = asString(properties.title) || 'Chart';
  chart.setAttribute('role', 'img');
  chart.setAttribute('aria-label', label);

  const summary = el(document, 'span');
  summary.style.cssText =
    'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;';
  summary.textContent = series.length === 0 ? `${label}: no data` : `${label}: ${series.map((entry) => entry.name).join(', ')}`;

  const wrapper = el(document, 'div');
  wrapper.style.position = 'relative';
  wrapper.appendChild(chart);
  wrapper.appendChild(summary);
  return wrapper;
};

const renderActivityGauge = ({ document, properties }: Input): Node => {
  const gauge = el(document, 'fx-activity-gauge');
  const rings = asRecordArray(properties.rings).map((ring) => ({
    id: asString(ring.id),
    label: asString(ring.label),
    value: asNumber(ring.value),
    max: asOptionalNumber(ring.max),
    color: asOptionalString(ring.color),
  }));
  gauge.setAttribute('rings', JSON.stringify(rings));
  setAttr(gauge, 'center-label', asOptionalString(properties.centerLabel));
  const centerValue = asOptionalNumber(properties.centerValue);
  if (centerValue !== undefined) gauge.setAttribute('center-value', String(centerValue));
  setAttr(gauge, 'center-suffix', asOptionalString(properties.centerSuffix));
  gauge.setAttribute('show-legend', asBoolean(properties.showLegend, true) ? '' : 'false');
  return gauge;
};

const renderBentoGrid = ({ document, properties, relationships }: Input): Node => {
  const grid = el(document, 'fx-bento-grid');
  const columns = asOptionalNumber(properties.columns);
  if (columns !== undefined) grid.setAttribute('columns', String(columns));
  appendChildren(grid, relationships, 'children');
  return grid;
};

const renderStepper = ({ document, properties }: Input): Node => {
  const stepper = el(document, 'fx-stepper');
  const steps = asRecordArray(properties.steps).map((step) => ({
    id: asString(step.id),
    label: asString(step.label),
    description: asOptionalString(step.description),
    status: asOptionalString(step.status),
  }));
  stepper.setAttribute('steps', JSON.stringify(steps));
  const active = asOptionalNumber(properties.active);
  if (active !== undefined) stepper.setAttribute('active', String(active));
  setAttr(stepper, 'orientation', oneOf(properties.orientation, ['horizontal', 'vertical'], 'horizontal'));
  return stepper;
};

const renderActivityFeed = ({ document, properties }: Input): Node => {
  const feed = el(document, 'fx-activity-feed');
  const items = asRecordArray(properties.items).map((item) => ({
    id: asString(item.id),
    actor: asString(item.actor),
    action: asString(item.action),
    target: asOptionalString(item.target),
    detail: asOptionalString(item.detail),
    timestamp: asString(item.timestamp),
    badge: asOptionalString(item.badge),
    badgeVariant: asOptionalString(item.badgeVariant),
    icon: asOptionalString(item.icon),
    attachments: asRecordArray(item.attachments).map((attachment) => ({
      name: asString(attachment.name),
      size: asOptionalString(attachment.size),
    })),
  }));
  feed.setAttribute('items', JSON.stringify(items));
  setAttr(feed, 'density', oneOf(properties.density, ['comfortable', 'compact'], 'comfortable'));
  feed.setAttribute('show-connectors', asBoolean(properties.showConnectors, true) ? '' : 'false');
  return feed;
};

const renderInlineCta = ({ document, properties, interactions }: Input): Node => {
  const cta = el(document, 'fx-inline-cta');
  setAttr(cta, 'title', asString(properties.title));
  setAttr(cta, 'description', asOptionalString(properties.description));
  setAttr(cta, 'icon', asOptionalString(properties.icon));
  setAttr(cta, 'variant', oneOf(properties.variant, ['accent', 'default'], 'accent'));
  setAttr(cta, 'layout', oneOf(properties.layout, ['inline', 'stacked'], 'inline'));

  const actions = el(document, 'div');
  actions.setAttribute('slot', 'actions');
  const button = el(document, 'fx-button');
  button.setAttribute('variant', 'primary');
  button.setAttribute('size', 'sm');
  button.textContent = 'Action';
  interactions.registerControl(button, 'action');
  button.addEventListener('click', () => {
    interactions.dispatchAction('action');
  });
  actions.appendChild(button);
  cta.appendChild(actions);
  return cta;
};

/* ------------------------------------------------------------------ *
 * Editorial renderers
 * ------------------------------------------------------------------ */

const renderHero = ({ document, properties, interactions }: Input): Node => {
  const hero = el(document, 'fx-hero');
  setAttr(hero, 'eyebrow', asOptionalString(properties.eyebrow));
  setAttr(hero, 'badge', asOptionalString(properties.badge));
  setAttr(hero, 'badge-message', asOptionalString(properties.badgeMessage));
  setAttr(hero, 'headline', asString(properties.headline));
  setAttr(hero, 'subheadline', asOptionalString(properties.subheadline));
  setAttr(hero, 'primary-label', asOptionalString(properties.primaryLabel));
  setAttr(hero, 'primary-href', asOptionalString(properties.primaryHref));
  setAttr(hero, 'secondary-label', asOptionalString(properties.secondaryLabel));
  setAttr(hero, 'secondary-href', asOptionalString(properties.secondaryHref));
  setAttr(hero, 'layout', oneOf(properties.layout, ['centered', 'split', 'minimal'], 'centered'));

  const primaryLabel = asOptionalString(properties.primaryLabel);
  if (primaryLabel !== undefined && primaryLabel !== '') {
    interactions.registerControl(hero, 'action');
    hero.addEventListener('fx-primary-click', () => {
      interactions.dispatchAction('action');
    });
  }
  return hero;
};

const renderFeatureGrid = ({ document, properties }: Input): Node => {
  const grid = el(document, 'fx-feature-grid');
  setAttr(grid, 'eyebrow', asOptionalString(properties.eyebrow));
  setAttr(grid, 'title', asOptionalString(properties.title));
  setAttr(grid, 'description', asOptionalString(properties.description));
  const columns = asOptionalNumber(properties.columns);
  if (columns !== undefined) grid.setAttribute('columns', String(columns));
  const items = asRecordArray(properties.items).map((item) => ({
    icon: asOptionalString(item.icon),
    title: asOptionalString(item.title),
    description: asOptionalString(item.description),
    badge: asOptionalString(item.badge),
  }));
  grid.setAttribute('items', JSON.stringify(items));
  return grid;
};

const renderPricingTable = ({ document, properties, interactions }: Input): Node => {
  const table = el(document, 'fx-pricing-table');
  setAttr(table, 'eyebrow', asOptionalString(properties.eyebrow));
  setAttr(table, 'title', asOptionalString(properties.title));
  setAttr(table, 'description', asOptionalString(properties.description));
  setAttr(table, 'billing', oneOf(properties.billing, ['monthly', 'annual'], 'monthly'));
  setAttr(table, 'currency', asOptionalString(properties.currency));
  table.setAttribute('show-toggle', asBoolean(properties.showToggle, true) ? '' : 'false');
  const tiers = asRecordArray(properties.tiers).map((tier) => ({
    id: asOptionalString(tier.id),
    name: asOptionalString(tier.name),
    description: asOptionalString(tier.description),
    monthlyPrice: asOptionalNumber(tier.monthlyPrice),
    annualPrice: asOptionalNumber(tier.annualPrice),
    customPriceLabel: asOptionalString(tier.customPriceLabel),
    badge: asOptionalString(tier.badge),
    highlighted: asBoolean(tier.highlighted),
    ctaLabel: asOptionalString(tier.ctaLabel),
    features: asArray(tier.features).filter((entry): entry is string => typeof entry === 'string'),
  }));
  table.setAttribute('tiers', JSON.stringify(tiers));
  interactions.registerControl(table, 'action');
  table.addEventListener('fx-select-tier', () => {
    interactions.dispatchAction('action');
  });
  return table;
};

const renderMetricsBand = ({ document, properties }: Input): Node => {
  const band = el(document, 'fx-metrics-band');
  setAttr(band, 'eyebrow', asOptionalString(properties.eyebrow));
  setAttr(band, 'title', asOptionalString(properties.title));
  setAttr(band, 'variant', oneOf(properties.variant, ['band', 'cards', 'divided'], 'band'));
  const items = asRecordArray(properties.items).map((item) => ({
    label: asOptionalString(item.label),
    value: asOptionalNumber(item.value),
    prefix: asOptionalString(item.prefix),
    suffix: asOptionalString(item.suffix),
    decimals: asOptionalNumber(item.decimals),
    delta: asOptionalString(item.delta),
    detail: asOptionalString(item.detail),
  }));
  band.setAttribute('items', JSON.stringify(items));
  return band;
};

const renderFaqSection = ({ document, properties }: Input): Node => {
  const faq = el(document, 'fx-faq-section');
  setAttr(faq, 'eyebrow', asOptionalString(properties.eyebrow));
  setAttr(faq, 'title', asOptionalString(properties.title));
  setAttr(faq, 'description', asOptionalString(properties.description));
  setAttr(faq, 'layout', oneOf(properties.layout, ['stacked', 'split'], 'stacked'));
  setAttr(faq, 'searchable', asBoolean(properties.searchable, true) ? '' : 'false');
  const items = asRecordArray(properties.items).map((item) => ({
    id: asOptionalString(item.id),
    question: asOptionalString(item.question),
    answer: asOptionalString(item.answer),
    category: asOptionalString(item.category),
  }));
  faq.setAttribute('items', JSON.stringify(items));
  return faq;
};

const renderTestimonialGrid = ({ document, properties }: Input): Node => {
  const grid = el(document, 'fx-testimonial-grid');
  setAttr(grid, 'eyebrow', asOptionalString(properties.eyebrow));
  setAttr(grid, 'title', asOptionalString(properties.title));
  setAttr(grid, 'description', asOptionalString(properties.description));
  setAttr(grid, 'layout', oneOf(properties.layout, ['grid', 'masonry', 'featured'], 'grid'));
  const columns = asOptionalNumber(properties.columns);
  if (columns !== undefined) grid.setAttribute('columns', String(columns));
  const items = asRecordArray(properties.items).map((item) => ({
    quote: asOptionalString(item.quote),
    author: asOptionalString(item.author),
    role: asOptionalString(item.role),
    company: asOptionalString(item.company),
    rating: asOptionalNumber(item.rating),
    featured: asBoolean(item.featured),
  }));
  grid.setAttribute('items', JSON.stringify(items));
  return grid;
};

const renderCtaSection = ({ document, properties, interactions }: Input): Node => {
  const cta = el(document, 'fx-cta-section');
  setAttr(cta, 'eyebrow', asOptionalString(properties.eyebrow));
  setAttr(cta, 'title', asString(properties.title));
  setAttr(cta, 'description', asOptionalString(properties.description));
  setAttr(cta, 'primary-label', asOptionalString(properties.primaryLabel));
  setAttr(cta, 'secondary-label', asOptionalString(properties.secondaryLabel));
  setAttr(cta, 'align', oneOf(properties.align, ['left', 'center'], 'center'));
  setAttr(cta, 'variant', oneOf(properties.variant, ['accent', 'default'], 'default'));
  interactions.registerControl(cta, 'action');
  cta.addEventListener('fx-primary-click', () => {
    interactions.dispatchAction('action');
  });
  return cta;
};

const renderNewsletterBox = ({ document, properties, interactions }: Input): Node => {
  const box = el(document, 'fx-newsletter-box');
  setAttr(box, 'eyebrow', asOptionalString(properties.eyebrow));
  setAttr(box, 'title', asString(properties.title));
  setAttr(box, 'description', asOptionalString(properties.description));
  setAttr(box, 'placeholder', asOptionalString(properties.placeholder));
  setAttr(box, 'button-label', asOptionalString(properties.buttonLabel));
  setAttr(box, 'privacy-note', asOptionalString(properties.privacyNote));
  setAttr(box, 'layout', oneOf(properties.layout, ['inline', 'stacked'], 'inline'));
  interactions.registerControl(box, 'action');
  box.addEventListener('fx-subscribe', () => {
    interactions.dispatchAction('action');
  });
  return box;
};

const renderGallery = ({ document, properties }: Input): Node => {
  const gallery = el(document, 'fx-gallery');
  setAttr(gallery, 'layout', oneOf(properties.layout, ['masonry', 'polaroid', 'carousel'], 'masonry'));
  const columns = asOptionalNumber(properties.columns);
  if (columns !== undefined) gallery.setAttribute('columns', String(columns));
  gallery.setAttribute('lightbox', asBoolean(properties.lightbox, true) ? '' : 'false');
  const items = asRecordArray(properties.items).map((item) => ({
    id: asString(item.id),
    src: asString(item.src),
    alt: asString(item.alt),
    caption: asOptionalString(item.caption),
    tag: asOptionalString(item.tag),
  }));
  gallery.setAttribute('items', JSON.stringify(items));
  return gallery;
};

/* ------------------------------------------------------------------ *
 * Mobile renderers
 * ------------------------------------------------------------------ */

const renderAppShell = ({ document, properties, relationships }: Input): Node => {
  const shell = el(document, 'fx-app-shell');
  setAttr(
    shell,
    'show-bottom-nav',
    oneOf(properties.showBottomNav, ['mobile', 'always', 'never'], 'mobile'),
  );
  setAgentState(shell, properties.agentState);

  const headerChild = relationshipChild(relationships, 'header');
  if (headerChild !== undefined) {
    if (headerChild instanceof Element) headerChild.setAttribute('slot', 'header');
    shell.appendChild(headerChild);
  } else {
    const pageTitle = asOptionalString(properties.pageTitle);
    if (pageTitle !== undefined && pageTitle !== '') {
      const navbar = el(document, 'fx-navbar');
      navbar.setAttribute('slot', 'header');
      navbar.setAttribute('page-title', pageTitle);
      navbar.setAttribute('bordered', '');
      shell.appendChild(navbar);
    }
  }

  const sidebarChild = relationshipChild(relationships, 'sidebar');
  if (sidebarChild !== undefined) {
    if (sidebarChild instanceof Element) sidebarChild.setAttribute('slot', 'sidebar');
    shell.appendChild(sidebarChild);
  }

  const bottomNavChild = relationshipChild(relationships, 'bottomNav');
  if (bottomNavChild !== undefined) {
    if (bottomNavChild instanceof Element) bottomNavChild.setAttribute('slot', 'bottom-nav');
    shell.appendChild(bottomNavChild);
  }

  const mainChild = relationshipChild(relationships, 'child');
  if (mainChild !== undefined) {
    shell.appendChild(mainChild);
  }

  return shell;
};

const renderBottomNav = ({ document, properties, interactions }: Input): Node => {
  const nav = el(document, 'fx-bottom-nav');
  setAttr(nav, 'variant', oneOf(properties.variant, ['bar', 'floating'], 'bar'));
  setAttr(nav, 'value', asOptionalString(properties.value));
  const items = asRecordArray(properties.items).map((item) => ({
    id: asString(item.id),
    label: asString(item.label),
    icon: asString(item.icon),
    ...(item.badge !== undefined ? { badge: item.badge } : {}),
    ...(asBoolean(item.disabled) ? { disabled: true } : {}),
  }));
  nav.setAttribute('items', JSON.stringify(items));
  if (properties.action !== undefined) {
    interactions.registerControl(nav, 'action');
    nav.addEventListener('fx-change', () => {
      interactions.dispatchAction('action');
    });
  }
  return nav;
};

const renderMobileList = ({ document, properties, interactions }: Input): Node => {
  const list = el(document, 'fx-list');
  const variant = oneOf(properties.variant, ['plain', 'inset', 'grouped'], 'inset');
  setAttr(list, 'variant', variant === 'grouped' ? 'bordered' : variant);
  const interactive = properties.interactive !== false;
  if (interactive) list.setAttribute('interactive', '');

  for (const item of asRecordArray(properties.items)) {
    const row = el(document, 'fx-list-item');
    setAttr(row, 'heading', asString(item.label));
    setAttr(row, 'description', asOptionalString(item.subtitle));
    setAttr(row, 'value', asOptionalString(item.id));
    setAttr(row, 'icon', asOptionalString(item.icon));
    if (asBoolean(item.chevron)) row.setAttribute('chevron', '');
    if (interactive) row.setAttribute('interactive', '');

    const badge = asOptionalString(item.badge);
    const trailingText = asOptionalString(item.trailingText);
    if (badge !== undefined && badge !== '') {
      const b = el(document, 'fx-badge');
      b.setAttribute('slot', 'trailing');
      b.setAttribute('variant', 'accent');
      b.textContent = badge;
      row.appendChild(b);
    } else if (trailingText !== undefined && trailingText !== '') {
      const span = el(document, 'span');
      span.setAttribute('slot', 'trailing');
      span.textContent = trailingText;
      row.appendChild(span);
    }
    list.appendChild(row);
  }

  if (properties.action !== undefined) {
    interactions.registerControl(list, 'action');
    list.addEventListener('fx-select', () => {
      interactions.dispatchAction('action');
    });
  }
  return list;
};

const renderActionSheet = ({ document, properties, interactions }: Input): Node => {
  const sheet = el(document, 'fx-action-sheet');
  setAttr(sheet, 'heading', asOptionalString(properties.title));
  setAttr(sheet, 'description', asOptionalString(properties.description));
  setAttr(sheet, 'cancel-label', asOptionalString(properties.cancelLabel));
  if (asBoolean(properties.open)) sheet.setAttribute('open', '');
  const actions = asRecordArray(properties.items).map((item) => ({
    id: asString(item.id),
    label: asString(item.label),
    icon: asOptionalString(item.icon),
    destructive: asBoolean(item.destructive),
    disabled: asBoolean(item.disabled),
  }));
  sheet.setAttribute('actions', JSON.stringify(actions));
  if (properties.action !== undefined) {
    interactions.registerControl(sheet, 'action');
    sheet.addEventListener('fx-select', () => {
      interactions.dispatchAction('action');
    });
  }
  return sheet;
};

const renderFab = ({ document, properties, interactions }: Input): Node => {
  const fab = el(document, 'fx-fab');
  setAttr(fab, 'icon', asString(properties.icon, 'plus'));
  const label = asOptionalString(properties.label);
  if (label !== undefined && label !== '') {
    fab.setAttribute('label', label);
    fab.setAttribute('extended', '');
  }
  const variant = oneOf(properties.variant, ['accent', 'surface', 'contrast'], 'accent');
  setAttr(fab, 'variant', variant === 'contrast' ? 'danger' : variant);
  const size = oneOf(properties.size, ['sm', 'md', 'lg'], 'md');
  setAttr(fab, 'size', size === 'sm' ? 'md' : size);
  setAttr(
    fab,
    'position',
    oneOf(properties.position, ['bottom-right', 'bottom-left', 'bottom-center'], 'bottom-right'),
  );
  const actions = asRecordArray(properties.actions);
  if (actions.length > 0) {
    fab.setAttribute(
      'actions',
      JSON.stringify(
        actions.map((a) => ({
          id: asString(a.id),
          label: asString(a.label),
          icon: asString(a.icon),
        })),
      ),
    );
  }
  if (properties.action !== undefined) {
    interactions.registerControl(fab, 'action');
    const fire = (): void => {
      interactions.dispatchAction('action');
    };
    fab.addEventListener('fx-click', fire);
    fab.addEventListener('fx-action', fire);
  }
  return fab;
};

const renderCarousel = ({ document, properties, relationships }: Input): Node => {
  const carousel = el(document, 'fx-carousel');
  carousel.setAttribute('per-view', String(asNumber(properties.perView, 1)));
  carousel.setAttribute('gap', String(asNumber(properties.gap, 16)));
  if (asBoolean(properties.loop)) carousel.setAttribute('loop', '');
  if (properties.controls !== false) carousel.setAttribute('show-arrows', '');
  const indicators = oneOf(properties.indicators, ['dots', 'numbers', 'none'], 'dots');
  if (indicators !== 'none') carousel.setAttribute('show-dots', '');
  appendChildren(carousel, relationships, 'children');
  return carousel;
};

/* ------------------------------------------------------------------ *
 * Registration bundles
 * ------------------------------------------------------------------ */

type RenderFn = (input: Input) => Node;

const register = (
  catalogId: string,
  component: string,
  render: RenderFn,
): RendererRegistration => ({ catalogId, component, render });

const coreRenderers = (catalogId: string): RendererRegistration[] => [
  register(catalogId, 'Column', renderColumn),
  register(catalogId, 'Row', renderRow),
  register(catalogId, 'Surface', renderSurface),
  register(catalogId, 'Card', renderCard),
  register(catalogId, 'Divider', renderDivider),
  register(catalogId, 'Tabs', renderTabs),
  register(catalogId, 'Modal', renderModal),
  register(catalogId, 'Text', renderText),
  register(catalogId, 'Badge', renderBadge),
  register(catalogId, 'Alert', renderAlert),
  register(catalogId, 'Progress', renderProgress),
  register(catalogId, 'Icon', renderIcon),
  register(catalogId, 'EmptyState', renderEmptyState),
  register(catalogId, 'Button', renderButton),
  register(catalogId, 'TextField', renderTextField),
  register(catalogId, 'CheckBox', renderCheckBox),
  register(catalogId, 'Select', renderSelect),
  register(catalogId, 'DatePicker', renderDatePicker),
  register(catalogId, 'Slider', renderSlider),
];

const sharedPrimitiveRenderers = (catalogId: string): RendererRegistration[] => [
  register(catalogId, 'Column', renderColumn),
  register(catalogId, 'Row', renderRow),
  register(catalogId, 'Card', renderCard),
  register(catalogId, 'Text', renderText),
  register(catalogId, 'Button', renderButton),
  register(catalogId, 'Badge', renderBadge),
  register(catalogId, 'Divider', renderDivider),
  register(catalogId, 'List', renderList),
];

const dashboardRenderers = (catalogId: string): RendererRegistration[] => [
  ...sharedPrimitiveRenderers(catalogId),
  register(catalogId, 'StatCard', renderStatCard),
  register(catalogId, 'DataTable', renderDataTable),
  register(catalogId, 'Chart', renderChart),
  register(catalogId, 'ActivityGauge', renderActivityGauge),
  register(catalogId, 'BentoGrid', renderBentoGrid),
  register(catalogId, 'Stepper', renderStepper),
  register(catalogId, 'ActivityFeed', renderActivityFeed),
  register(catalogId, 'InlineCta', renderInlineCta),
];

const editorialRenderers = (catalogId: string): RendererRegistration[] => [
  ...sharedPrimitiveRenderers(catalogId),
  register(catalogId, 'Hero', renderHero),
  register(catalogId, 'FeatureGrid', renderFeatureGrid),
  register(catalogId, 'PricingTable', renderPricingTable),
  register(catalogId, 'MetricsBand', renderMetricsBand),
  register(catalogId, 'FaqSection', renderFaqSection),
  register(catalogId, 'TestimonialGrid', renderTestimonialGrid),
  register(catalogId, 'CtaSection', renderCtaSection),
  register(catalogId, 'NewsletterBox', renderNewsletterBox),
  register(catalogId, 'Gallery', renderGallery),
];

const mobileRenderers = (catalogId: string): RendererRegistration[] => [
  ...sharedPrimitiveRenderers(catalogId),
  register(catalogId, 'AppShell', renderAppShell),
  register(catalogId, 'BottomNav', renderBottomNav),
  register(catalogId, 'MobileList', renderMobileList),
  register(catalogId, 'ActionSheet', renderActionSheet),
  register(catalogId, 'Fab', renderFab),
  register(catalogId, 'Carousel', renderCarousel),
  register(catalogId, 'StatCard', renderStatCard),
  register(catalogId, 'TextField', renderTextField),
  register(catalogId, 'CheckBox', renderCheckBox),
];

export const createMasonCoreRenderers = (
  catalogId: string = MASON_CORE_CATALOG_ID,
): RendererRegistration[] => coreRenderers(catalogId);

export const createMasonDashboardRenderers = (
  catalogId: string = MASON_DASHBOARD_CATALOG_ID,
): RendererRegistration[] => dashboardRenderers(catalogId);

export const createMasonEditorialRenderers = (
  catalogId: string = MASON_EDITORIAL_CATALOG_ID,
): RendererRegistration[] => editorialRenderers(catalogId);

export const createMasonMobileRenderers = (
  catalogId: string = MASON_MOBILE_CATALOG_ID,
): RendererRegistration[] => mobileRenderers(catalogId);

/** Combines every pack with exact `(catalogId, component)` keys and no duplicates. */
export const createAllMasonRenderers = (): RendererRegistration[] => [
  ...createMasonCoreRenderers(),
  ...createMasonDashboardRenderers(),
  ...createMasonEditorialRenderers(),
  ...createMasonMobileRenderers(),
];
