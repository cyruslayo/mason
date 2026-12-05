/**
 * Generates `src/icons/icon-manifest.json`.
 *
 * AI agents and the Storybook MCP need to look up valid icon names without
 * guessing, and without paying to load 2,500 lucide modules. This script reads
 * the core/brand registries straight from their source (the single source of
 * truth) and lists the self-hosted lucide files from `node_modules`.
 *
 * Usage: node scripts/generate-icon-manifest.mjs
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

/** Pull the keys out of a `Readonly<Record<string, string>>` literal block. */
const keysFromSource = async (file, marker) => {
  const source = await readFile(join(root, file), 'utf8');
  const start = source.indexOf(marker);
  if (start < 0) throw new Error(`marker not found in ${file}: ${marker}`);
  const block = source.slice(start);
  const names = [];
  const re = /^\s*'?([a-z0-9-]+)'?:\s*'/gim;
  for (const match of block.matchAll(re)) names.push(match[1]);
  return names;
};

const lucideDir = join(root, 'node_modules/lucide-static/icons');
const lucide = (await readdir(lucideDir))
  .filter((name) => name.endsWith('.svg'))
  .map((name) => name.slice(0, -4))
  .sort();

const manifest = {
  generatedAt: new Date().toISOString(),
  core: await keysFromSource('src/icons/core.ts', 'export const CORE_ICONS'),
  brand: await keysFromSource('src/icons/brands.ts', 'export const BRAND_ICONS'),
  lucide,
};

await writeFile(
  join(root, 'src/icons/icon-manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
);

console.log(
  `icon-manifest.json → core ${manifest.core.length}, brand ${manifest.brand.length}, lucide ${manifest.lucide.length}`,
);
