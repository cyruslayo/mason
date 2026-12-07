import { defineConfig } from 'vite';

/**
 * ESM library build for `mason-design-system`.
 *
 * Run with `npm run build:js` (Storybook ignores `build` here — the builder
 * strips it — so `build-storybook` is unaffected by library mode).
 *
 * `gsap` is a runtime peer: it stays in `dependencies` and is externalized so
 * consuming apps dedupe a single GSAP instance. The A2UI bridge lives in the
 * optional `weaver/index` entry and externalizes the critical Weaver peers, so
 * `mason` core stays 100% Weaver-free.
 */
export default defineConfig({
  build: {
    lib: {
      entry: {
        index: 'src/index.ts',
        'kinetic/index': 'src/entries/kinetic.ts',
        'icons/index': 'src/entries/icons.ts',
        'atoms/index': 'src/entries/atoms.ts',
        'molecules/index': 'src/entries/molecules.ts',
        'organisms/index': 'src/entries/organisms.ts',
        'dashboard/index': 'src/entries/dashboard.ts',
        'mobile/index': 'src/entries/mobile.ts',
        'sections/index': 'src/entries/sections.ts',
        'react/index': 'src/entries/react.ts',
        'weaver/index': 'src/weaver/index.ts',
        'weaver/catalogs': 'src/weaver/catalogs-entry.ts',
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    sourcemap: true,
    emptyOutDir: true,
    // `public/` holds the demo app's favicon; it must not ship in the library.
    copyPublicDir: false,
    rollupOptions: {
      external: [/^gsap(\/.*)?$/, '@cylayo/weaver-core', '@cylayo/weaver-web'],
      output: {
        chunkFileNames: 'chunks/[name]-[hash].js',
        // Vite's lib default keeps whitespace (`codegen: false`). Ship fully
        // minified output: tag names are string literals and no component reads
        // `.name` / `constructor.name`, so mangling is safe.
        minify: { compress: true, mangle: true, codegen: true },
      },
    },
  },
});
