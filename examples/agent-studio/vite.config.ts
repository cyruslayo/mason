import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  base: './',
  root: path.resolve(__dirname),
  define: {
    'import.meta.env.VITE_STUDIO_STATIC': JSON.stringify(command === 'build' ? 'true' : 'false'),
  },
  resolve: {
    alias: {
      'mason/tokens.css': path.resolve(__dirname, '../../src/tokens/tokens.css'),
      'mason/weaver': path.resolve(__dirname, '../../src/weaver/index.ts'),
      'mason/kinetic': path.resolve(__dirname, '../../src/entries/kinetic.ts'),
      'mason-design-system/weaver/catalogs': path.resolve(__dirname, '../../src/weaver/catalogs-entry.ts'),
      mason: path.resolve(__dirname, '../../src/index.ts'),
    },
  },
  build: {
    outDir: path.resolve(__dirname, '../../dist-studio'),
    emptyOutDir: true,
  },
  server: {
    host: '127.0.0.1',
    port: 6121,
    strictPort: true,
    fs: {
      allow: [path.resolve(__dirname, '../..')],
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:6120',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 6121,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:6120',
        changeOrigin: true,
      },
    },
  },
}));
