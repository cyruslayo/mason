/**
 * Storybook-only helpers. Not part of the published component surface.
 */

export const stage = (
  options: { gap?: string; align?: 'start' | 'center' | 'stretch' } = {},
): HTMLDivElement => {
  const wrapper = document.createElement('div');
  wrapper.style.display = 'flex';
  wrapper.style.flexDirection = 'column';
  wrapper.style.gap = options.gap ?? '20px';
  wrapper.style.alignItems =
    options.align === 'start' ? 'flex-start' : options.align === 'stretch' ? 'stretch' : 'center';
  wrapper.style.padding = '40px';
  wrapper.style.boxSizing = 'border-box';
  wrapper.style.width = '100%';
  wrapper.style.maxWidth = '720px';
  wrapper.style.fontFamily = 'var(--fx-font-sans)';
  wrapper.style.color = 'var(--fx-ink)';
  return wrapper;
};

export const row = (gap = '16px'): HTMLDivElement => {
  const wrapper = document.createElement('div');
  wrapper.style.display = 'flex';
  wrapper.style.flexWrap = 'wrap';
  wrapper.style.alignItems = 'center';
  wrapper.style.gap = gap;
  wrapper.style.width = '100%';
  return wrapper;
};

export const caption = (text: string): HTMLParagraphElement => {
  const node = document.createElement('p');
  node.textContent = text;
  node.style.margin = '0';
  node.style.fontSize = '0.6875rem';
  node.style.lineHeight = '1.4';
  node.style.letterSpacing = '0.08em';
  node.style.textTransform = 'uppercase';
  node.style.fontFamily = 'var(--fx-font-mono)';
  node.style.color = 'var(--fx-ink-muted)';
  return node;
};

export const setFlag = (el: Element, name: string, on: boolean): void => {
  if (on) el.setAttribute(name, '');
  else el.removeAttribute(name);
};

/** A standalone panel that resolves the design tokens for one theme. */
export const themePanel = (theme: 'light' | 'dark'): HTMLDivElement => {
  const panel = document.createElement('div');
  panel.setAttribute('data-theme', theme);
  panel.style.display = 'flex';
  panel.style.flexWrap = 'wrap';
  panel.style.alignItems = 'center';
  panel.style.gap = '14px';
  panel.style.flex = '1 1 240px';
  panel.style.padding = '24px';
  panel.style.borderRadius = '12px';
  panel.style.background = 'var(--fx-surface)';
  panel.style.color = 'var(--fx-ink)';
  panel.style.border = '1px solid var(--fx-border)';
  panel.style.fontFamily = 'var(--fx-font-sans)';
  return panel;
};

/** Side-by-side light + dark rendering of a component factory. */
export const themeMatrix = (
  build: (theme: 'light' | 'dark') => Node,
): HTMLDivElement => {
  const wrapper = document.createElement('div');
  wrapper.style.display = 'flex';
  wrapper.style.flexWrap = 'wrap';
  wrapper.style.gap = '16px';
  wrapper.style.width = '100%';

  for (const theme of ['light', 'dark'] as const) {
    const panel = themePanel(theme);
    const label = caption(`${theme} theme`);
    panel.append(label, build(theme));
    wrapper.append(panel);
  }

  return wrapper;
};
