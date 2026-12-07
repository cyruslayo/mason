/**
 * Verifies the assembled `dist-pages/` bundle:
 *   - `.nojekyll`, `index.html`, `studio/index.html`, `storybook/index.json` exist
 *   - All 108 `storybookId` entries in `site/src/previews-*.ts` resolve in `storybook/index.json`
 *   - Lucide SVGs exist under both `dist-pages/icons/lucide/` and `dist-pages/storybook/icons/lucide/`
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distPages = path.join(root, 'dist-pages');

for (const rel of ['.nojekyll', 'index.html', 'studio/index.html', 'storybook/index.json']) {
  assert.ok(fs.existsSync(path.join(distPages, rel)), `Missing dist-pages/${rel}`);
}

const sbIndex = JSON.parse(fs.readFileSync(path.join(distPages, 'storybook/index.json'), 'utf8'));
const sbEntries = new Set(Object.keys(sbIndex.entries ?? {}));

const previewFiles = [
  'previews-atoms.ts',
  'previews-molecules.ts',
  'previews-organisms.ts',
  'previews-sections.ts',
];

const storybookIds = [];
for (const file of previewFiles) {
  const raw = fs.readFileSync(path.join(root, 'site/src', file), 'utf8');
  for (const match of raw.matchAll(/storybookId:\s*'([^']+)'/g)) {
    storybookIds.push(match[1]);
  }
}

assert.equal(storybookIds.length, 108, `Expected 108 storybookId entries, found ${storybookIds.length}`);
const missingIds = storybookIds.filter((id) => !sbEntries.has(id));
assert.deepEqual(missingIds, [], `Dead storybookId links found: ${missingIds.join(', ')}`);

const explorerLucide = fs.readdirSync(path.join(distPages, 'icons/lucide')).filter((f) => f.endsWith('.svg'));
const storybookLucide = fs
  .readdirSync(path.join(distPages, 'storybook/icons/lucide'))
  .filter((f) => f.endsWith('.svg'));

assert.ok(explorerLucide.length >= 2500, `Expected >= 2500 Explorer Lucide SVGs, found ${explorerLucide.length}`);
assert.ok(storybookLucide.length >= 2500, `Expected >= 2500 Storybook Lucide SVGs, found ${storybookLucide.length}`);

console.log(
  `verify-pages-links OK: ${storybookIds.length}/108 storybookIds verified | Lucide SVGs: ${explorerLucide.length} (Explorer) + ${storybookLucide.length} (Storybook)`,
);
