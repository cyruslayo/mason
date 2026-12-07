import type { Preview } from '@storybook/html-vite';

import '../src/tokens/tokens.css';
import { registerAll } from '../src/index';
import { registerLucideLibrary } from '../src/icons/lucide';

// The package marks `sideEffects` for clean publishing, so a bare
// `import '../src/index'` would be tree-shaken in the Storybook build. Import
// the registry entry and call it explicitly to guarantee every <fx-*> element
// is defined. Idempotent, so a double call is harmless.
registerAll();

// Serve self-hosted lucide marks relative to document.baseURI (works at / and /mason/storybook/).
registerLucideLibrary();

const withTheme = (Story: () => HTMLElement, context: { globals: { theme?: string } }) => {
  const theme = context.globals.theme ?? 'dark';

  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
  }

  const wrapper = document.createElement('div');
  wrapper.style.display = 'grid';
  wrapper.style.placeItems = 'center';
  wrapper.style.minHeight = '100vh';
  wrapper.style.background = 'var(--fx-surface)';
  wrapper.style.color = 'var(--fx-ink)';
  wrapper.append(Story());

  return wrapper;
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Global theme for the design system',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'dark', title: 'Dark', icon: 'moon' },
          { value: 'light', title: 'Light', icon: 'sun' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'dark',
  },
  parameters: {
    layout: 'fullscreen',
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'todo',
    },
  },
};

export default preview;
