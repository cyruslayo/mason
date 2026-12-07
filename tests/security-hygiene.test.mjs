import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function walkFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

test('zero HTML sinks (innerHTML, outerHTML, insertAdjacentHTML, eval, new Function) in weaver, templates, site, studio, bin, cli, and manifest generator', () => {
  const dirs = [
    path.join(root, 'src', 'weaver'),
    path.join(root, 'src', 'templates'),
    path.join(root, 'site', 'src'),
    path.join(root, 'examples', 'agent-studio', 'src'),
    path.join(root, 'bin'),
    path.join(root, 'cli'),
  ];
  const sinkRe = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|eval\s*\(|new\s+Function)\b/;

  for (const dir of dirs) {
    const files = walkFiles(dir, ['.ts', '.tsx', '.js', '.mjs', '.mts']);
    assert.ok(files.length > 0, `Expected source files in ${dir}`);
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      assert.equal(
        sinkRe.test(content),
        false,
        `Forbidden HTML/eval sink found in ${path.relative(root, file)}`,
      );
    }
  }

  const genManifests = path.join(root, 'scripts', 'generate-manifests.mjs');
  assert.equal(
    sinkRe.test(fs.readFileSync(genManifests, 'utf8')),
    false,
    'Forbidden HTML/eval sink found in scripts/generate-manifests.mjs',
  );
});

test('no CSS imports leaked into dist/**/*.d.ts', () => {
  const dtsFiles = walkFiles(path.join(root, 'dist'), ['.d.ts']);
  assert.ok(dtsFiles.length > 0, 'Expected generated .d.ts files in dist/');
  const cssImportRe = /import\s+['"][^'"]+\.css['"]/;
  for (const file of dtsFiles) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      cssImportRe.test(content),
      false,
      `Forbidden CSS import leaked into ${path.relative(root, file)}`,
    );
  }
});

test('package root docs exist and .commandcode is untracked', () => {
  for (const doc of ['README.md', 'LICENSE', 'CHANGELOG.md']) {
    assert.ok(fs.existsSync(path.join(root, doc)), `Missing ${doc} at package root`);
  }

  if (fs.existsSync(path.join(root, '.git'))) {
    const tracked = execFileSync('git', ['ls-files', '.commandcode'], {
      cwd: root,
      encoding: 'utf8',
    }).trim();
    assert.equal(tracked, '', '.commandcode must not be tracked by Git');
  }
});
