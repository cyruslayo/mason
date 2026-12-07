/**
 * Assembles the unified GitHub Pages static bundle in `dist-pages/`:
 *   dist-pages/            ← Mason Component Explorer (`dist-site/`)
 *   dist-pages/studio/     ← Mason Agent Studio (`dist-studio/`)
 *   dist-pages/storybook/  ← Full Storybook (`storybook-static/`)
 *   dist-pages/.nojekyll   ← Disables Jekyll so underscore assets serve cleanly
 *
 * Zero dependencies — Node's built-in `fs` and `path` only.
 */
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const distSite = join(root, 'dist-site');
const distStudio = join(root, 'dist-studio');
const storybookStatic = join(root, 'storybook-static');
const distPages = join(root, 'dist-pages');

const countFiles = async (dir) => {
  let total = 0;
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      total += await countFiles(join(dir, entry.name));
    } else {
      total += 1;
    }
  }
  return total;
};

await rm(distPages, { recursive: true, force: true });
await mkdir(distPages, { recursive: true });

await cp(distSite, distPages, { recursive: true, force: true });
await cp(distStudio, join(distPages, 'studio'), { recursive: true, force: true });
await cp(storybookStatic, join(distPages, 'storybook'), { recursive: true, force: true });
await writeFile(join(distPages, '.nojekyll'), '');

const explorerFiles = await countFiles(distPages);
const studioFiles = await countFiles(join(distPages, 'studio'));
const explorerLucide = await countFiles(join(distPages, 'icons', 'lucide'));
const storybookLucide = await countFiles(join(distPages, 'storybook', 'icons', 'lucide'));

const sbIndexRaw = await readFile(join(distPages, 'storybook', 'index.json'), 'utf8');
const sbIndex = JSON.parse(sbIndexRaw);
const storybookEntries = Object.keys(sbIndex.entries ?? {}).length;

console.log(
  `dist-pages/ assembled: ${explorerFiles} total files (${studioFiles} Studio) | ${storybookEntries} Storybook entries | Lucide SVGs: ${explorerLucide} (Explorer) + ${storybookLucide} (Storybook)`,
);
