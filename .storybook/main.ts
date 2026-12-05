import type { StorybookConfig } from '@storybook/html-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-mcp'],
  framework: '@storybook/html-vite',
  // Self-host lucide-static's `icons/` directory so `lucide:*` resolves offline.
  staticDirs: [{ from: '../node_modules/lucide-static/icons', to: '/icons/lucide' }],
};

export default config;
