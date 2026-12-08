import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const binPath = path.join(root, 'bin', 'mason.mjs');

function runMason(args, cwd = root) {
  try {
    const stdout = execFileSync(process.execPath, [binPath, ...args], {
      cwd,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    return { status: 0, stdout, stderr: '' };
  } catch (err) {
    return {
      status: err.status ?? 1,
      stdout: err.stdout ?? '',
      stderr: err.stderr ?? '',
    };
  }
}

test('mason info fx-tree-view --json returns exact attributes, events, and subpath', () => {
  const res = runMason(['info', 'fx-tree-view', '--json']);
  assert.equal(res.status, 0);
  const data = JSON.parse(res.stdout);
  assert.equal(data.matchType, 'exact');
  assert.equal(data.element.tagName, 'fx-tree-view');
  assert.equal(data.element.recommendedSubpath, 'mason-design-system/dashboard');
  assert.ok(data.element.events.some((e) => e.name === 'fx-select'));
  assert.ok(data.element.events.some((e) => e.name === 'fx-load-children'));
});

test('mason map AlertDialog --from shadcn --json maps to fx-confirm-dialog & confirmDialog()', () => {
  const res = runMason(['map', 'AlertDialog', '--from', 'shadcn', '--json']);
  assert.equal(res.status, 0);
  const data = JSON.parse(res.stdout);
  assert.ok(data.matches.length >= 1);
  assert.ok(data.matches[0].targets.includes('fx-confirm-dialog'));
  assert.equal(data.matches[0].helper, 'confirmDialog()');
});

test('mason init --dir <tmp> --skills --yes detects React + shadcn, writes setup files, and respects --dry-run', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-cli-init-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, 'package.json'),
      JSON.stringify({
        name: 'fixture-react-shadcn',
        dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
        devDependencies: { typescript: '^5.7.0', tailwindcss: '^4.0.0' },
      }),
    );
    fs.writeFileSync(path.join(tmpDir, 'components.json'), '{}');
    fs.writeFileSync(path.join(tmpDir, 'src', 'App.tsx'), 'export const App = () => null;\n');

    // Dry-run writes 0 files
    const dry = runMason(['init', '--dir', tmpDir, '--skills', '--yes', '--dry-run', '--json']);
    assert.equal(dry.status, 0);
    const dryJson = JSON.parse(dry.stdout);
    assert.equal(dryJson.dryRun, true);
    assert.equal(dryJson.detected.framework, 'react');
    assert.ok(dryJson.detected.uiLibraries.includes('shadcn'));
    assert.equal(fs.existsSync(path.join(tmpDir, 'src', 'mason.setup.css')), false);
    assert.equal(fs.existsSync(path.join(tmpDir, 'src', 'mason-jsx.d.ts')), false);
    assert.equal(fs.existsSync(path.join(tmpDir, '.mcp.json')), false);

    // Pre-seed .mcp.json with another server to verify non-destructive merge
    fs.writeFileSync(
      path.join(tmpDir, '.mcp.json'),
      JSON.stringify({ mcpServers: { other: { command: 'node', args: ['other.js'] } } }, null, 2),
    );

    // Real init writes setup CSS, JSX d.ts, 4 skills, and merges .mcp.json while preserving App.tsx & other MCP servers
    const real = runMason(['init', '--dir', tmpDir, '--skills', '--yes', '--json']);
    assert.equal(real.status, 0);
    const realJson = JSON.parse(real.stdout);
    assert.ok(Array.isArray(realJson.nextSteps) && realJson.nextSteps.length > 0);
    for (const step of realJson.nextSteps) {
      assert.equal(
        /\bnpx\s+mason\s+/.test(step),
        false,
        `Bare "npx mason " found in nextSteps: ${step}`,
      );
    }
    assert.ok(realJson.nextSteps.some((s) => s.includes('npx mason-design-system')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'src', 'mason.setup.css')));
    assert.ok(fs.existsSync(path.join(tmpDir, 'src', 'mason-jsx.d.ts')));
    for (const skill of ['mason-migrate', 'mason-build', 'mason-mobile', 'mason-weaver']) {
      assert.ok(fs.existsSync(path.join(tmpDir, '.agents', 'skills', skill, 'SKILL.md')));
    }
    const mcpJson = JSON.parse(fs.readFileSync(path.join(tmpDir, '.mcp.json'), 'utf8'));
    assert.deepEqual(mcpJson.mcpServers.other, { command: 'node', args: ['other.js'] });
    assert.deepEqual(mcpJson.mcpServers.mason, {
      command: 'npx',
      args: ['-y', 'mason-design-system', 'mcp'],
    });
    assert.equal(
      fs.readFileSync(path.join(tmpDir, 'src', 'App.tsx'), 'utf8'),
      'export const App = () => null;\n',
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('mason audit detects all violation types on bad fixture and passes on clean fixture', () => {
  const badDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-audit-bad-'));
  const cleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-audit-clean-'));
  try {
    // Bad fixture: unknown <fx-btn>, unimported <fx-data-table>, House Rule #5 <fx-hero title="Oops">,
    // --fx-accent without --fx-on-accent, and HTML sink.
    const sinkProp = ['inner', 'HTML'].join('');
    fs.writeFileSync(
      path.join(badDir, 'app.tsx'),
      `import 'mason-design-system/atoms';
export function Bad() {
  const el = document.querySelector('fx-button');
  if (el) (el as any).${sinkProp} = 'hi';
  return (
    <div>
      <fx-btn>Save</fx-btn>
      <fx-data-table></fx-data-table>
      <fx-hero title="Oops"></fx-hero>
      <fx-dialog title="Old"></fx-dialog>
      <fx-drawer title="Old"></fx-drawer>
      <fx-alert title="Old"></fx-alert>
      <fx-empty-state title="Old"></fx-empty-state>
    </div>
  );
}
`,
    );
    fs.writeFileSync(
      path.join(badDir, 'theme.css'),
      `:root { --fx-accent: #dc2626; }\n`,
    );

    const badRes = runMason(['audit', badDir, '--json']);
    assert.equal(badRes.status, 1);
    const badReport = JSON.parse(badRes.stdout);
    const errorRules = new Set(badReport.errors.map((e) => e.rule));
    const warnRules = new Set(badReport.warnings.map((w) => w.rule));

    assert.ok(errorRules.has('unknown-tag'));
    const unknownErr = badReport.errors.find((e) => e.rule === 'unknown-tag');
    assert.equal(unknownErr.suggestion, 'fx-button');
    assert.ok(errorRules.has('unimported-tag'));
    assert.ok(errorRules.has('house-rule-5-title-shadow'));
    const titleShadowTags = new Set(
      badReport.errors.filter((e) => e.rule === 'house-rule-5-title-shadow').map((e) => e.tag),
    );
    assert.ok(titleShadowTags.has('fx-hero'));
    const heroErr = badReport.errors.find(
      (e) => e.rule === 'house-rule-5-title-shadow' && e.tag === 'fx-hero',
    );
    assert.equal(heroErr.preferredAttr, 'headline');
    assert.ok(titleShadowTags.has('fx-dialog'));
    assert.ok(titleShadowTags.has('fx-drawer'));
    assert.ok(titleShadowTags.has('fx-alert'));
    assert.ok(titleShadowTags.has('fx-empty-state'));
    assert.ok(errorRules.has('unsafe-html-sink'));
    assert.ok(warnRules.has('accent-contrast-hazard'));
    assert.ok(warnRules.has('missing-tokens-css'));

    // Clean fixture
    fs.writeFileSync(
      path.join(cleanDir, 'app.tsx'),
      `import 'mason-design-system/tokens.css';
import 'mason-design-system/atoms';
export const Clean = () => <fx-button variant="primary">Deploy</fx-button>;
`,
    );
    const cleanRes = runMason(['audit', cleanDir, '--strict', '--json']);
    assert.equal(cleanRes.status, 0);
    const cleanReport = JSON.parse(cleanRes.stdout);
    assert.equal(cleanReport.errors.length, 0);
    assert.equal(cleanReport.warnings.length, 0);
    assert.deepEqual(cleanReport.optimalSubpaths, ['mason-design-system/atoms']);
  } finally {
    fs.rmSync(badDir, { recursive: true, force: true });
    fs.rmSync(cleanDir, { recursive: true, force: true });
  }
});

test('mason skills install --target claude --dir <tmp> --json copies all 4 skills', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-skills-'));
  try {
    const res = runMason(['skills', 'install', '--target', 'claude', '--dir', tmpDir, '--json']);
    assert.equal(res.status, 0);
    const data = JSON.parse(res.stdout);
    assert.equal(data.skills.length, 4);
    for (const skill of ['mason-migrate', 'mason-build', 'mason-mobile', 'mason-weaver']) {
      assert.ok(fs.existsSync(path.join(tmpDir, '.claude', 'skills', skill, 'SKILL.md')));
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('mason init creates .mcp.json by default and respects --no-mcp', () => {
  const freshDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-mcp-init-fresh-'));
  const optOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-mcp-init-optout-'));
  try {
    const freshRes = runMason(['init', '--dir', freshDir, '--no-skills', '--yes', '--json']);
    assert.equal(freshRes.status, 0);
    const mcpJson = JSON.parse(fs.readFileSync(path.join(freshDir, '.mcp.json'), 'utf8'));
    assert.deepEqual(mcpJson, {
      mcpServers: {
        mason: {
          command: 'npx',
          args: ['-y', 'mason-design-system', 'mcp'],
        },
      },
    });

    const optOutRes = runMason(['init', '--dir', optOutDir, '--no-skills', '--no-mcp', '--yes', '--json']);
    assert.equal(optOutRes.status, 0);
    assert.equal(fs.existsSync(path.join(optOutDir, '.mcp.json')), false);
  } finally {
    fs.rmSync(freshDir, { recursive: true, force: true });
    fs.rmSync(optOutDir, { recursive: true, force: true });
  }
});
