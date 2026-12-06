import { defineConfig } from 'vite';

/**
 * ESM library build for `mason-design-system`.
 *
 * Run with `npm run build:js` (Storybook ignores `build` here — the builder
 * strips it — so `build-storybook` is unaffected by library mode).
 *
 * `gsap` is a runtime peer: it stays in `dependencies` and is externalized so
 * consuming apps dedupe a single GSAP instance. Entry points are an explicit
 * object map so Phase 6C-2 can add `'weaver/index': 'src/weaver/index.ts'`
 * with a one-line change.
 */
export default defineConfig({
  build: {
    lib: {
      entry: {
        index: 'src/index.ts',
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    sourcemap: true,
    emptyOutDir: true,
    // `public/` holds the demo app's favicon; it must not ship in the library.
    copyPublicDir: false,
    rollupOptions: {
      external: [/^gsap(\/.*)?$/],
      output: {
        // Vite's lib default keeps whitespace (`codegen: false`). Ship fully
        // minified output: tag names are string literals and no component reads
        // `.name` / `constructor.name`, so mangling is safe.
        minify: { compress: true, mangle: true, codegen: true },
      },
    },
  },
});
