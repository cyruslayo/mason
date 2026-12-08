import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('dist/custom-elements.json has schemaVersion 1.0.0 and all 123 <fx-*> declarations', () => {
  const cem = JSON.parse(fs.readFileSync(path.join(distDir, 'custom-elements.json'), 'utf8'));
  assert.equal(cem.schemaVersion, '1.0.0');
  assert.equal(cem.mason.tagCount, 123);
  assert.equal(cem.mason.templates.length, 5);

  const decls = cem.modules.flatMap((m) => m.declarations ?? []);
  assert.equal(decls.length, 123);

  const byTag = new Map(decls.map((d) => [d.tagName, d]));
  for (const decl of decls) {
    assert.ok(decl.recommendedSubpath, `Missing recommendedSubpath on ${decl.tagName}`);
    assert.ok(decl.storybookId, `Missing storybookId on ${decl.tagName}`);
    assert.ok(decl.summary, `Missing summary on ${decl.tagName}`);
  }

  const appShell = byTag.get('fx-app-shell');
  assert.ok(appShell);
  assert.ok(appShell.attributes.some((a) => a.name === 'breakpoint'));
  assert.ok(appShell.events.some((e) => e.name === 'fx-layout-change'));

  const treeView = byTag.get('fx-tree-view');
  assert.ok(treeView);
  assert.ok(treeView.attributes.some((a) => a.name === 'nodes'));
  assert.ok(treeView.events.some((e) => e.name === 'fx-select'));
  assert.ok(treeView.events.some((e) => e.name === 'fx-load-children'));

  const confirmDlg = byTag.get('fx-confirm-dialog');
  assert.ok(confirmDlg);
  assert.ok(confirmDlg.attributes.some((a) => a.name === 'heading'));
  assert.ok(confirmDlg.events.some((e) => e.name === 'fx-confirm'));
  assert.ok(confirmDlg.events.some((e) => e.name === 'fx-cancel'));
  assert.ok(confirmDlg.houseRules.some((r) => r.rule === 'noNativeTitleShadow'));

  const dialogDecl = byTag.get('fx-dialog');
  assert.ok(dialogDecl);
  assert.ok(dialogDecl.attributes.some((a) => a.name === 'heading'));
  assert.ok(dialogDecl.events.some((e) => e.name === 'fx-request-close'));

  const drawerDecl = byTag.get('fx-drawer');
  assert.ok(drawerDecl);
  assert.ok(drawerDecl.attributes.some((a) => a.name === 'heading'));
  assert.ok(drawerDecl.events.some((e) => e.name === 'fx-request-close'));

  const shader = byTag.get('fx-shader-surface');
  assert.ok(shader);
  assert.ok(shader.attributes.some((a) => a.name === 'scrim'));

  for (const tpl of cem.mason.templates) {
    assert.ok(tpl.htmlSnippet && tpl.htmlSnippet.length > 0, `Missing htmlSnippet for ${tpl.slug}`);
    assert.ok(tpl.esmSnippet && tpl.esmSnippet.length > 0, `Missing esmSnippet for ${tpl.slug}`);
    assert.ok(Array.isArray(tpl.subpaths) && tpl.subpaths.length > 0, `Missing subpaths for ${tpl.slug}`);
    assert.ok(Array.isArray(tpl.tags) && tpl.tags.length > 0, `Missing tags for ${tpl.slug}`);
    for (const tag of tpl.tags) {
      assert.ok(byTag.has(tag), `Template ${tpl.slug} references unknown tag ${tag}`);
    }
  }
});

test('dist/tokens.json parses cleanly with Dark/Light defaults, OKLCH derivations, and 5 WCAG presets', () => {
  const tokens = JSON.parse(fs.readFileSync(path.join(distDir, 'tokens.json'), 'utf8'));
  assert.deepEqual(tokens.themes, ['dark', 'light']);
  assert.ok(tokens.groups.accent['--fx-accent']);
  assert.ok(tokens.groups.accent['--fx-on-accent']);
  assert.ok(tokens.groups.accent['--fx-accent-text']);
  assert.ok(tokens.groups.accent['--fx-accent-text'].oklch?.dark);
  assert.ok(tokens.groups.accent['--fx-accent-text'].oklch?.light);

  for (const key of ['indigo', 'emerald', 'vermilion', 'amber', 'cyan']) {
    const preset = tokens.accentPresets[key];
    assert.ok(preset?.accent, `Missing accent for ${key}`);
    assert.ok(preset?.onAccent, `Missing onAccent for ${key}`);
  }
});

test('dist/migration-map.json has zero dangling target tags or subpaths', () => {
  const cem = JSON.parse(fs.readFileSync(path.join(distDir, 'custom-elements.json'), 'utf8'));
  const validTags = new Set(cem.modules.flatMap((m) => m.declarations ?? []).map((d) => d.tagName));
  const validSubpaths = new Set(
    Object.keys(pkg.exports).map((k) =>
      k === '.' ? 'mason-design-system' : `mason-design-system/${k.slice(2)}`,
    ),
  );

  const map = JSON.parse(fs.readFileSync(path.join(distDir, 'migration-map.json'), 'utf8'));
  assert.ok(map.patterns.length >= 45);
  assert.deepEqual(map.ecosystems, ['shadcn', 'mui', 'chakra', 'bootstrap', 'ionic', 'html']);

  for (const p of map.patterns) {
    assert.ok(validSubpaths.has(p.subpath), `Dangling subpath ${p.subpath} in ${p.id}`);
    for (const t of p.targets) {
      assert.ok(validTags.has(t), `Dangling target tag ${t} in ${p.id}`);
    }
  }
});

test('dist/llms.txt is concise and references all 123 tags and 5 templates', () => {
  const cem = JSON.parse(fs.readFileSync(path.join(distDir, 'custom-elements.json'), 'utf8'));
  const llms = fs.readFileSync(path.join(distDir, 'llms.txt'), 'utf8');
  assert.ok(llms.length > 2000 && llms.length < 25000, `Unexpected llms.txt length: ${llms.length}`);

  for (const mod of cem.modules) {
    for (const d of mod.declarations) {
      assert.ok(llms.includes(`<${d.tagName}>`), `llms.txt missing <${d.tagName}>`);
    }
  }
  for (const tpl of cem.mason.templates) {
    assert.ok(llms.includes(tpl.slug), `llms.txt missing template ${tpl.slug}`);
  }
  assert.equal(/\bnpx\s+mason\s+/.test(llms), false, 'dist/llms.txt must not contain bare "npx mason "');
});

test('every (subpath, tag) in custom-elements.json subpathTags is declared in dist/entries/<subpath>.d.ts', () => {
  const cem = JSON.parse(fs.readFileSync(path.join(distDir, 'custom-elements.json'), 'utf8'));
  const subpathTags = cem.mason?.subpathTags ?? {};

  for (const [subpath, tags] of Object.entries(subpathTags)) {
    if (subpath === 'mason-design-system') continue;
    const entryName = subpath.replace('mason-design-system/', '');
    const dtsPath = path.join(distDir, 'entries', `${entryName}.d.ts`);
    assert.ok(fs.existsSync(dtsPath), `Missing entry declaration file ${dtsPath}`);
    const dts = fs.readFileSync(dtsPath, 'utf8');
    const missing = tags.filter((t) => !dts.includes(`'${t}':`) && !dts.includes(`"${t}":`));
    assert.deepEqual(
      missing,
      [],
      `${subpath} is missing HTMLElementTagNameMap declarations in ${entryName}.d.ts: ${missing.join(', ')}`,
    );
  }
});

test('all 4 portable SKILL.md files exist with valid YAML frontmatter and zero broken <fx-*> tags', () => {
  const cem = JSON.parse(fs.readFileSync(path.join(distDir, 'custom-elements.json'), 'utf8'));
  const validTags = new Set(cem.modules.flatMap((m) => m.declarations ?? []).map((d) => d.tagName));

  for (const skillName of ['mason-migrate', 'mason-build', 'mason-mobile', 'mason-weaver']) {
    const file = path.join(root, 'skills', skillName, 'SKILL.md');
    assert.ok(fs.existsSync(file), `Missing ${file}`);
    const content = fs.readFileSync(file, 'utf8');
    const fm = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(fm, `Missing YAML frontmatter in ${skillName}`);
    assert.ok(new RegExp(`^name:\\s*${skillName}\\s*$`, 'm').test(fm[1]), `Invalid name in ${skillName}`);
    assert.ok(/^description:\s*.+$/m.test(fm[1]), `Missing description in ${skillName}`);

    for (const m of content.matchAll(/<(fx-[a-z0-9-]+)(?:[\s>])/g)) {
      const tag = m[1];
      if (tag === 'fx-*') continue;
      assert.ok(validTags.has(tag), `Unknown tag <${tag}> referenced in ${skillName}/SKILL.md`);
    }
  }
});
