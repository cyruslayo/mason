import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const PKG_ROOT = path.resolve(here, '..');
export const DIST_DIR = path.join(PKG_ROOT, 'dist');
export const SKILLS_DIR = path.join(PKG_ROOT, 'skills');

function readJson(filePath, label) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing ${label} at ${filePath}. Run "npm run build" first.`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function loadPackageJson() {
  return readJson(path.join(PKG_ROOT, 'package.json'), 'package.json');
}

export function loadCustomElements() {
  return readJson(path.join(DIST_DIR, 'custom-elements.json'), 'dist/custom-elements.json');
}

export function loadTokensManifest() {
  return readJson(path.join(DIST_DIR, 'tokens.json'), 'dist/tokens.json');
}

export function loadMigrationMap() {
  return readJson(path.join(DIST_DIR, 'migration-map.json'), 'dist/migration-map.json');
}

export function loadDistFileRaw(filename) {
  const filePath = path.join(DIST_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing dist/${filename} at ${filePath}. Run "npm run build" first.`);
  }
  return fs.readFileSync(filePath, 'utf8');
}

export function loadLlmsTxt() {
  return loadDistFileRaw('llms.txt');
}

export function getAllDeclarations(cem) {
  const out = [];
  for (const mod of cem.modules ?? []) {
    for (const decl of mod.declarations ?? []) {
      if (decl.tagName) out.push(decl);
    }
  }
  return out;
}

export function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function findClosestTags(tagName, validTags, max = 3) {
  const scored = [];
  for (const candidate of validTags) {
    const d = levenshtein(tagName, candidate);
    if (d <= 6) scored.push({ tag: candidate, dist: d });
  }
  scored.sort((a, b) => a.dist - b.dist || a.tag.localeCompare(b.tag));
  return scored.slice(0, max).map((s) => s.tag);
}

export function findClosestTag(tagName, validTags) {
  return findClosestTags(tagName, validTags, 1)[0] ?? null;
}
