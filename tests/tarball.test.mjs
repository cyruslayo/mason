import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const isWin = process.platform === 'win32';

function runCmd(cmd, args, cwd) {
  try {
    const stdout = execFileSync(cmd, args, {
      cwd,
      encoding: 'utf8',
      shell: isWin,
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

function createStdioMcpClient(entryPath, cwd) {
  const child = spawn(process.execPath, [entryPath, 'mcp'], {
    cwd,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let stdoutBuf = '';
  let stderrBuf = '';
  const pending = new Map();
  const strayLines = [];

  child.stderr.on('data', (chunk) => {
    stderrBuf += chunk.toString('utf8');
  });

  child.stdout.on('data', (chunk) => {
    stdoutBuf += chunk.toString('utf8');
    let idx = stdoutBuf.indexOf('\n');
    while (idx !== -1) {
      const raw = stdoutBuf.slice(0, idx).replace(/\r$/, '');
      stdoutBuf = stdoutBuf.slice(idx + 1);
      if (raw.trim()) {
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch {
          strayLines.push(raw);
          idx = stdoutBuf.indexOf('\n');
          continue;
        }
        const key = parsed.id === undefined || parsed.id === null ? '__null__' : String(parsed.id);
        const waiter = pending.get(key);
        if (waiter) {
          pending.delete(key);
          waiter(parsed);
        } else {
          strayLines.push(raw);
        }
      }
      idx = stdoutBuf.indexOf('\n');
    }
  });

  function sendRaw(line) {
    child.stdin.write(line + '\n');
  }

  function notify(method, params) {
    sendRaw(JSON.stringify({ jsonrpc: '2.0', method, ...(params !== undefined ? { params } : {}) }));
  }

  function request(id, method, params) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(String(id));
        reject(new Error(`Timeout waiting for MCP response to ${method} (id=${id})`));
      }, 10000);
      pending.set(String(id), (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      sendRaw(JSON.stringify({ jsonrpc: '2.0', id, method, ...(params !== undefined ? { params } : {}) }));
    });
  }

  async function close() {
    if (child.exitCode === null && !child.killed) {
      child.stdin.end();
      const exited = await Promise.race([
        new Promise((resolve) => child.once('close', () => resolve(true))),
        new Promise((resolve) => setTimeout(() => resolve(false), 2000)),
      ]);
      if (!exited) {
        child.kill('SIGKILL');
        await new Promise((resolve) => child.once('close', resolve));
      }
    }
    return {
      exitCode: child.exitCode,
      strayLines,
      stderr: stderrBuf,
      leftoverStdout: stdoutBuf.trim(),
    };
  }

  return { request, notify, close };
}

test('cold tarball pack, isolated install, dual bin shims, stdio MCP, and export resolution', async () => {
  // 1. Shebang & LF line ending check on bin/mason.mjs
  const binBytes = fs.readFileSync(path.join(root, 'bin', 'mason.mjs'));
  assert.equal(binBytes.includes(0x0d), false, 'bin/mason.mjs must not contain CR (CRLF) bytes');
  assert.ok(
    binBytes.toString('utf8').startsWith('#!/usr/bin/env node\n'),
    'bin/mason.mjs must start with LF shebang #!/usr/bin/env node\\n',
  );

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-tarball-'));
  const packDir = path.join(tmpRoot, 'pack');
  const consumerDir = path.join(tmpRoot, 'consumer');
  const appDir = path.join(tmpRoot, 'app');

  try {
    fs.mkdirSync(packDir, { recursive: true });
    fs.mkdirSync(consumerDir, { recursive: true });
    fs.mkdirSync(appDir, { recursive: true });

    // 1b. Pack tarball into isolated temp dir & assert tarball hygiene
    const packRes = runCmd('npm', ['pack', '--pack-destination', packDir, '--json'], root);
    assert.equal(packRes.status, 0, `npm pack failed: ${packRes.stderr}\n${packRes.stdout}`);

    const packInfo = JSON.parse(packRes.stdout);
    assert.ok(Array.isArray(packInfo) && packInfo.length === 1);
    const tgzName = packInfo[0].filename;
    assert.equal(tgzName, `mason-design-system-${pkg.version}.tgz`);
    const tgzPath = path.join(packDir, tgzName);
    assert.ok(fs.existsSync(tgzPath), `Expected packed tarball at ${tgzPath}`);

    const packedPaths = packInfo[0].files.map((f) => f.path);
    assert.equal(
      packedPaths.some((p) => p.endsWith('.map')),
      false,
      'Tarball must not contain .map source map files',
    );
    const forbiddenPrefixes = [
      'site/',
      'examples/',
      'tests/',
      'references/',
      'storybook-static/',
      '.commandcode/',
    ];
    for (const prefix of forbiddenPrefixes) {
      assert.equal(
        packedPaths.some((p) => p.startsWith(prefix)),
        false,
        `Tarball must not contain ${prefix} files`,
      );
    }

    const requiredEntries = [
      'bin/mason.mjs',
      'cli/mcp/server.mjs',
      'skills/mason-migrate/SKILL.md',
      'skills/mason-build/SKILL.md',
      'skills/mason-mobile/SKILL.md',
      'skills/mason-weaver/SKILL.md',
      'dist/custom-elements.json',
      'dist/tokens.json',
      'dist/migration-map.json',
      'dist/llms.txt',
      'dist/tokens.css',
      'dist/icon-manifest.json',
    ];
    for (const req of requiredEntries) {
      assert.ok(packedPaths.includes(req), `Tarball missing required entry: ${req}`);
    }

    // 2. Cold tarball install in isolated consumer project
    fs.writeFileSync(
      path.join(consumerDir, 'package.json'),
      JSON.stringify({ name: 'cold-consumer', type: 'module', private: true }, null, 2),
      'utf8',
    );

    const installRes = runCmd(
      'npm',
      ['install', '--legacy-peer-deps', '--no-audit', '--no-fund', '--ignore-scripts', tgzPath],
      consumerDir,
    );
    assert.equal(installRes.status, 0, `Cold npm install failed: ${installRes.stderr}\n${installRes.stdout}`);

    const binDir = path.join(consumerDir, 'node_modules', '.bin');
    const masonBin = path.join(binDir, isWin ? 'mason.cmd' : 'mason');
    const mdsBin = path.join(binDir, isWin ? 'mason-design-system.cmd' : 'mason-design-system');
    assert.ok(fs.existsSync(masonBin), `Missing installed binary shim: ${masonBin}`);
    assert.ok(fs.existsSync(mdsBin), `Missing installed binary shim: ${mdsBin}`);

    // Test dual bin aliases
    const infoRes = runCmd(mdsBin, ['info', 'fx-app-shell', '--json'], consumerDir);
    assert.equal(infoRes.status, 0, `mason-design-system info failed: ${infoRes.stderr}`);
    const infoJson = JSON.parse(infoRes.stdout);
    assert.equal(infoJson.element.tagName, 'fx-app-shell');
    assert.equal(infoJson.element.recommendedSubpath, 'mason-design-system/mobile');

    const mapRes = runCmd(masonBin, ['map', 'AlertDialog', '--from', 'shadcn', '--json'], consumerDir);
    assert.equal(mapRes.status, 0, `mason map failed: ${mapRes.stderr}`);
    const mapJson = JSON.parse(mapRes.stdout);
    assert.ok(mapJson.matches.length >= 1);
    assert.ok(mapJson.matches[0].targets.includes('fx-confirm-dialog'));
    assert.equal(mapJson.matches[0].helper, 'confirmDialog()');

    // mason-design-system init --dir <appDir> --yes --json
    const initRes = runCmd(mdsBin, ['init', '--dir', appDir, '--yes', '--json'], consumerDir);
    assert.equal(initRes.status, 0, `mason-design-system init failed: ${initRes.stderr}`);
    assert.ok(fs.existsSync(path.join(appDir, 'mason.setup.css')));
    assert.ok(fs.existsSync(path.join(appDir, '.mcp.json')));
    for (const skill of ['mason-migrate', 'mason-build', 'mason-mobile', 'mason-weaver']) {
      assert.ok(fs.existsSync(path.join(appDir, '.agents', 'skills', skill, 'SKILL.md')));
    }

    // Valid fixture -> audit exits 0
    fs.writeFileSync(
      path.join(appDir, 'app.js'),
      "import 'mason-design-system/tokens.css';\nimport 'mason-design-system/atoms';\nexport const html = '<fx-button>Save</fx-button>';\n",
      'utf8',
    );
    const cleanAudit = runCmd(mdsBin, ['audit', appDir, '--json'], consumerDir);
    assert.equal(cleanAudit.status, 0, `Expected clean audit exit 0, got ${cleanAudit.status}: ${cleanAudit.stdout}`);

    // Broken fixture -> audit exits 1
    fs.writeFileSync(path.join(appDir, 'broken.html'), '<fx-hero title="Bad"></fx-hero>\n', 'utf8');
    const badAudit = runCmd(mdsBin, ['audit', appDir, '--json'], consumerDir);
    assert.equal(badAudit.status, 1, `Expected broken audit exit 1, got ${badAudit.status}`);

    // 3. Cold stdio MCP handshake via installed package
    const installedBinMjs = path.join(consumerDir, 'node_modules', 'mason-design-system', 'bin', 'mason.mjs');
    const mcp = createStdioMcpClient(installedBinMjs, consumerDir);
    let closed;
    try {
      const initMcp = await mcp.request(1, 'initialize', {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'cold-tarball-test', version: '1.0.0' },
      });
      assert.equal(initMcp.result.serverInfo.version, pkg.version);
      mcp.notify('notifications/initialized');

      const tplRes = await mcp.request(2, 'tools/call', {
        name: 'get_template',
        arguments: { slug: 'mobile-pwa' },
      });
      assert.equal(tplRes.result.isError, undefined);
      const tplJson = JSON.parse(tplRes.result.content[0].text);
      assert.equal(tplJson.slug, 'mobile-pwa');
      assert.ok(typeof tplJson.htmlSnippet === 'string' && tplJson.htmlSnippet.length > 0);
      assert.ok(typeof tplJson.esmSnippet === 'string' && tplJson.esmSnippet.length > 0);
      assert.ok(Array.isArray(tplJson.subpaths) && tplJson.subpaths.length > 0);

      const mcpAuditRes = await mcp.request(3, 'tools/call', {
        name: 'audit_workspace',
        arguments: { dir: appDir },
      });
      const mcpAuditJson = JSON.parse(mcpAuditRes.result.content[0].text);
      assert.equal(mcpAuditJson.passed, false);
      assert.ok(mcpAuditJson.errors.some((e) => e.rule === 'house-rule-5-title-shadow'));
    } finally {
      closed = await mcp.close();
    }
    assert.equal(closed.exitCode, 0, `MCP exited with ${closed.exitCode}; stderr=${closed.stderr}`);
    assert.deepEqual(closed.strayLines, [], `Unexpected stray stdout from MCP: ${closed.strayLines.join('; ')}`);
    assert.equal(closed.leftoverStdout, '', `Unexpected leftover stdout from MCP: ${closed.leftoverStdout}`);

    // 4. Cold installed export resolution
    const resolveScript = `import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const specs = [
  'mason-design-system/tokens.css',
  'mason-design-system/custom-elements.json',
  'mason-design-system/llms.txt',
  'mason-design-system/react',
];
const out = specs.map((s) => {
  const p = fileURLToPath(import.meta.resolve(s));
  return { spec: s, path: p, exists: fs.existsSync(p) };
});
console.log(JSON.stringify(out));
`;
    const resolveFile = path.join(consumerDir, 'resolve-check.mjs');
    fs.writeFileSync(resolveFile, resolveScript, 'utf8');
    const resolveStdout = execFileSync(process.execPath, [resolveFile], {
      cwd: consumerDir,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    const resolved = JSON.parse(resolveStdout);
    const expectedPrefix = path.join(consumerDir, 'node_modules', 'mason-design-system', 'dist') + path.sep;
    for (const item of resolved) {
      assert.ok(item.exists, `Resolved export does not exist: ${item.spec} -> ${item.path}`);
      assert.ok(
        item.path.startsWith(expectedPrefix),
        `Expected ${item.spec} to resolve inside ${expectedPrefix}, got ${item.path}`,
      );
    }
  } finally {
    await fs.promises.rm(tmpRoot, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
  }
});
