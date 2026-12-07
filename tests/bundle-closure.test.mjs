import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

function collectClosure(entryRel) {
  const visited = new Set();
  const queue = [path.resolve(distDir, entryRel)];
  const externalImports = new Set();
  let combinedCode = '';

  const importRe = /(?:import|export)\s*(?:[^'"]*?\s*from\s*)?['"]([^'"]+)['"]/g;

  while (queue.length > 0) {
    const filePath = queue.pop();
    if (visited.has(filePath)) continue;
    visited.add(filePath);

    const code = fs.readFileSync(filePath, 'utf8');
    combinedCode += `\n${code}`;

    for (const match of code.matchAll(importRe)) {
      const spec = match[1];
      if (spec.startsWith('.')) {
        const target = path.resolve(path.dirname(filePath), spec);
        if (fs.existsSync(target)) {
          queue.push(target);
        }
      } else {
        externalImports.add(spec);
      }
    }
  }

  return { files: [...visited], externalImports: [...externalImports], combinedCode };
}

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

test('package.json exports map to existing files on disk', () => {
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    if (typeof target === 'string') {
      assert.ok(fs.existsSync(path.resolve(root, target)), `Missing export target ${subpath}: ${target}`);
    } else {
      assert.ok(fs.existsSync(path.resolve(root, target.import)), `Missing import target ${subpath}: ${target.import}`);
      assert.ok(fs.existsSync(path.resolve(root, target.types)), `Missing types target ${subpath}: ${target.types}`);
    }
  }
});

test('dist/weaver/catalogs.js has zero DOM, fx-*, gsap, or weaver-web leakage', () => {
  const closure = collectClosure('weaver/catalogs.js');
  assert.deepEqual(closure.externalImports, ['@cylayo/weaver-core']);
  assert.equal(/customElements\.define/.test(closure.combinedCode), false);
  assert.equal(/\bHTMLElement\b/.test(closure.combinedCode), false);
  assert.equal(/['"]fx-[a-z0-9-]+['"]/.test(closure.combinedCode), false);
  assert.equal(/\bgsap\b/.test(closure.combinedCode), false);
  assert.equal(/@cylayo\/weaver-web/.test(closure.combinedCode), false);
});

test('dist/kinetic/index.js registers zero fx-* custom elements', () => {
  const closure = collectClosure('kinetic/index.js');
  assert.equal(/customElements\.define/.test(closure.combinedCode), false);
  assert.equal(/['"]fx-[a-z0-9-]+['"]/.test(closure.combinedCode), false);
});

test('dist/atoms/index.js excludes molecule, organism, and section tags', () => {
  const closure = collectClosure('atoms/index.js');
  for (const forbidden of ['fx-card', 'fx-chart', 'fx-data-table', 'fx-hero', 'fx-pricing-table']) {
    assert.equal(
      closure.combinedCode.includes(forbidden),
      false,
      `atoms closure unexpectedly includes ${forbidden}`,
    );
  }
});

test('dist/dashboard/index.js includes Phase 8 desktop tags and excludes heavy unrelated organisms and sections', () => {
  const closure = collectClosure('dashboard/index.js');
  for (const required of [
    'fx-popover',
    'fx-select',
    'fx-confirm-dialog',
    'fx-description-list',
    'fx-bulk-bar',
    'fx-tree-view',
  ]) {
    assert.equal(
      closure.combinedCode.includes(required),
      true,
      `dashboard closure is missing ${required}`,
    );
  }
  for (const forbidden of [
    'fx-video-player',
    'fx-qr-code',
    'fx-rich-text-editor',
    'fx-kanban-board',
    'fx-gallery',
    'fx-hero',
    'fx-shader-surface',
  ]) {
    assert.equal(
      closure.combinedCode.includes(forbidden),
      false,
      `dashboard closure unexpectedly includes ${forbidden}`,
    );
  }
});

test('dist/mobile/index.js includes mobile tags and excludes heavy unrelated desktop/editorial tags', () => {
  const closure = collectClosure('mobile/index.js');
  for (const required of [
    'fx-app-shell',
    'fx-bottom-nav',
    'fx-fab',
    'fx-list',
    'fx-list-item',
    'fx-swipe-row',
    'fx-action-sheet',
    'fx-pull-to-refresh',
    'fx-carousel',
    'fx-drawer',
  ]) {
    assert.equal(
      closure.combinedCode.includes(required),
      true,
      `mobile closure is missing ${required}`,
    );
  }
  for (const forbidden of [
    'fx-data-table',
    'fx-chart',
    'fx-video-player',
    'fx-qr-code',
    'fx-rich-text-editor',
    'fx-kanban-board',
    'fx-gallery',
    'fx-hero',
    'fx-pricing-table',
    'fx-shader-surface',
  ]) {
    assert.equal(
      closure.combinedCode.includes(forbidden),
      false,
      `mobile closure unexpectedly includes ${forbidden}`,
    );
  }
});

test('dist/ excludes site/, examples/, tests/, cli/, bin/, and skills/ artifacts and ships valid tokens + icon manifest', () => {
  const distFiles = walkFiles(distDir).map((f) => path.relative(distDir, f).replace(/\\/g, '/'));
  for (const file of distFiles) {
    assert.equal(file.startsWith('site/'), false, `Unexpected site/ file in dist: ${file}`);
    assert.equal(file.startsWith('examples/'), false, `Unexpected examples/ file in dist: ${file}`);
    assert.equal(file.startsWith('tests/'), false, `Unexpected tests/ file in dist: ${file}`);
    assert.equal(file.startsWith('cli/'), false, `Unexpected cli/ file in dist: ${file}`);
    assert.equal(file.startsWith('bin/'), false, `Unexpected bin/ file in dist: ${file}`);
    assert.equal(file.startsWith('skills/'), false, `Unexpected skills/ file in dist: ${file}`);
  }

  const reactJs = fs.readFileSync(path.join(distDir, 'react', 'index.js'), 'utf8');
  assert.ok(reactJs.length < 5120, `dist/react/index.js should be < 5 kB, got ${reactJs.length} bytes`);
  assert.equal(/customElements\.define/.test(reactJs), false);
  assert.equal(/['"]fx-[a-z0-9-]+['"]/.test(reactJs), false);

  const tokensCss = fs.readFileSync(path.join(distDir, 'tokens.css'), 'utf8');
  assert.ok(tokensCss.length > 500, 'dist/tokens.css should be non-empty');

  const manifest = JSON.parse(fs.readFileSync(path.join(distDir, 'icon-manifest.json'), 'utf8'));
  const iconCount =
    (manifest.core?.length ?? 0) +
    (manifest.brand?.length ?? 0) +
    (manifest.lucide?.length ?? 0);
  assert.ok(iconCount >= 2500, `Expected >= 2500 icons in icon-manifest.json, got ${iconCount}`);
});
