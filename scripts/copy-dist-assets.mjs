/**
 * Copies the non-JS library assets into `dist/` after the Vite + tsc builds.
 *
 * The token sheet and icon manifest are hand-authored source files, not Vite
 * bundles, so they are copied verbatim rather than fingerprinted. Consumers
 * import them via the package `exports` map:
 *
 *   import 'mason-design-system/tokens.css';
 *   import manifest from 'mason-design-system/icons/manifest' with { type: 'json' };
 *
 * Zero dependencies — Node's own `fs` only. Runs as `npm run build:assets`,
 * the final step of `npm run build`.
 */
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const dist = join(root, 'dist');

const assets = [
  ['src/tokens/tokens.css', 'tokens.css'],
  ['src/icons/icon-manifest.json', 'icon-manifest.json'],
];

await mkdir(dist, { recursive: true });

for (const [from, to] of assets) {
  await copyFile(join(root, from), join(dist, to));
  console.log(`copied ${from} → dist/${to}`);
}
