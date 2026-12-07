import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const binPath = path.join(root, 'bin', 'mason.mjs');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

function createStdioClient() {
  const child = spawn(process.execPath, [binPath, 'mcp'], {
    cwd: root,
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
        reject(new Error(`Timeout waiting for response to ${method} (id=${id})`));
      }, 5000);
      pending.set(String(id), (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      sendRaw(JSON.stringify({ jsonrpc: '2.0', id, method, ...(params !== undefined ? { params } : {}) }));
    });
  }

  function expectParseError(badLine) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete('__null__');
        reject(new Error('Timeout waiting for parse error response'));
      }, 5000);
      pending.set('__null__', (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      sendRaw(badLine);
    });
  }

  async function close() {
    child.stdin.end();
    const exitCode = await new Promise((resolve) => {
      child.once('close', resolve);
    });
    return {
      exitCode,
      strayLines,
      stderr: stderrBuf,
      leftoverStdout: stdoutBuf.trim(),
    };
  }

  return { request, notify, expectParseError, close };
}

test('mason mcp stdio server handles handshake, all 6 tools, 4 resources, 4 prompts, and JSON-RPC errors cleanly', async () => {
  const client = createStdioClient();
  const badDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-mcp-bad-'));
  const cleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-mcp-clean-'));

  try {
    // 1. Initialize + notifications/initialized + ping
    const initRes = await client.request(1, 'initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'test-client', version: '1.0.0' },
    });
    assert.equal(initRes.result.protocolVersion, '2025-06-18');
    assert.equal(initRes.result.serverInfo.name, 'mason-design-system');
    assert.equal(initRes.result.serverInfo.version, pkg.version);
    assert.ok(initRes.result.capabilities.tools);
    assert.ok(initRes.result.capabilities.resources);
    assert.ok(initRes.result.capabilities.prompts);

    client.notify('notifications/initialized');

    const pingRes = await client.request(2, 'ping');
    assert.deepEqual(pingRes.result, {});

    // 2. tools/list
    const toolsList = await client.request(3, 'tools/list');
    const toolNames = toolsList.result.tools.map((t) => t.name);
    assert.deepEqual(toolNames, [
      'search_components',
      'get_component',
      'get_tokens',
      'get_template',
      'map_from_library',
      'audit_workspace',
    ]);
    for (const t of toolsList.result.tools) {
      assert.equal(t.inputSchema.type, 'object');
      assert.ok(t.description);
    }

    // 3a. search_components
    const searchRes = await client.request(4, 'tools/call', {
      name: 'search_components',
      arguments: { query: 'tree' },
    });
    const searchData = JSON.parse(searchRes.result.content[0].text);
    assert.ok(searchData.components.some((c) => c.tagName === 'fx-tree-view'));

    // 3b. get_component (valid + unknown with suggestion)
    const compRes = await client.request(5, 'tools/call', {
      name: 'get_component',
      arguments: { tag: 'fx-app-shell' },
    });
    const compData = JSON.parse(compRes.result.content[0].text);
    assert.equal(compData.tagName, 'fx-app-shell');
    assert.equal(compData.recommendedSubpath, 'mason-design-system/mobile');
    assert.ok(Array.isArray(compData.attributes));
    assert.ok(Array.isArray(compData.events));
    assert.ok(Array.isArray(compData.slots));
    assert.ok(compData.htmlSnippet.includes('<fx-app-shell'));
    assert.ok(compData.esmSnippet.includes('FxAppShell'));

    const unknownCompRes = await client.request(6, 'tools/call', {
      name: 'get_component',
      arguments: { tag: 'fx-btn' },
    });
    assert.equal(unknownCompRes.result.isError, true);
    const unknownData = JSON.parse(unknownCompRes.result.content[0].text);
    assert.ok(unknownData.suggestions.includes('fx-button'));

    // 3c. get_tokens
    const tokRes = await client.request(7, 'tools/call', {
      name: 'get_tokens',
      arguments: { accent: 'amber' },
    });
    const tokData = JSON.parse(tokRes.result.content[0].text);
    assert.equal(tokData.selectedAccent.accent, '#f59e0b');
    assert.equal(tokData.selectedAccent.onAccent, '#111214');

    // 3d. get_template
    const tplRes = await client.request(8, 'tools/call', {
      name: 'get_template',
      arguments: { slug: 'saas-app-shell' },
    });
    const tplData = JSON.parse(tplRes.result.content[0].text);
    assert.equal(tplData.slug, 'saas-app-shell');
    assert.ok(tplData.htmlSnippet.includes('<fx-app-shell'));
    assert.ok(tplData.esmSnippet.includes('confirmDialog'));
    assert.ok(tplData.subpaths.includes('mason-design-system/dashboard'));

    // 3e. map_from_library
    const mapRes = await client.request(9, 'tools/call', {
      name: 'map_from_library',
      arguments: { query: 'AlertDialog', from: 'shadcn' },
    });
    const mapData = JSON.parse(mapRes.result.content[0].text);
    assert.ok(mapData.matches.some((m) => m.targets.includes('fx-confirm-dialog')));
    assert.equal(mapData.matches[0].helper, 'confirmDialog()');

    // 3f. audit_workspace (bad & clean)
    fs.writeFileSync(
      path.join(badDir, 'bad.tsx'),
      `<fx-btn>Oops</fx-btn>\n<fx-hero title="Shadow"></fx-hero>\n`,
    );
    const badAuditRes = await client.request(10, 'tools/call', {
      name: 'audit_workspace',
      arguments: { dir: badDir },
    });
    const badAudit = JSON.parse(badAuditRes.result.content[0].text);
    assert.equal(badAudit.passed, false);
    assert.ok(badAudit.errors.some((e) => e.rule === 'unknown-tag'));
    assert.ok(badAudit.errors.some((e) => e.rule === 'house-rule-5-title-shadow'));

    fs.writeFileSync(
      path.join(cleanDir, 'clean.tsx'),
      `import 'mason-design-system/tokens.css';\nimport 'mason-design-system/atoms';\nexport const C = () => <fx-button>Go</fx-button>;\n`,
    );
    const cleanAuditRes = await client.request(11, 'tools/call', {
      name: 'audit_workspace',
      arguments: { dir: cleanDir, strict: true },
    });
    const cleanAudit = JSON.parse(cleanAuditRes.result.content[0].text);
    assert.equal(cleanAudit.passed, true);
    assert.equal(cleanAudit.errors.length, 0);

    // 4. resources/list & resources/read
    const resList = await client.request(12, 'resources/list');
    assert.equal(resList.result.resources.length, 4);

    const llmsRes = await client.request(13, 'resources/read', { uri: 'mason://llms.txt' });
    assert.equal(llmsRes.result.contents[0].mimeType, 'text/markdown');
    assert.ok(llmsRes.result.contents[0].text.includes('# Mason Design System'));

    const tokensRes = await client.request(14, 'resources/read', { uri: 'mason://tokens' });
    assert.equal(tokensRes.result.contents[0].mimeType, 'application/json');
    const parsedTokens = JSON.parse(tokensRes.result.contents[0].text);
    assert.ok(parsedTokens.accentPresets.indigo);

    // 5. prompts/list & prompts/get
    const promptsList = await client.request(15, 'prompts/list');
    assert.equal(promptsList.result.prompts.length, 4);

    const migratePrompt = await client.request(16, 'prompts/get', {
      name: 'mason-migrate',
      arguments: { sourceLibrary: 'shadcn' },
    });
    assert.ok(migratePrompt.result.messages[0].content.text.includes('Phase 1: Bootstrap & Inventory'));
    assert.ok(migratePrompt.result.messages[0].content.text.includes('sourceLibrary: shadcn'));

    // 6. Protocol error codes (-32601, -32602, -32700)
    const unknownMethod = await client.request(17, 'nonexistent/method');
    assert.equal(unknownMethod.error.code, -32601);

    const missingParam = await client.request(18, 'tools/call', {
      name: 'get_component',
      arguments: {},
    });
    assert.equal(missingParam.error.code, -32602);

    const parseErr = await client.expectParseError('{not valid json');
    assert.equal(parseErr.error.code, -32700);

    const shutdown = await client.close();
    assert.equal(shutdown.exitCode, 0);
    assert.deepEqual(shutdown.strayLines, []);
    assert.equal(shutdown.leftoverStdout, '');
    assert.equal(shutdown.stderr, '');
  } finally {
    fs.rmSync(badDir, { recursive: true, force: true });
    fs.rmSync(cleanDir, { recursive: true, force: true });
  }
});

test('mason mcp --print-config outputs valid .mcp.json snippet', () => {
  const out = execFileSync(process.execPath, [binPath, 'mcp', '--print-config'], {
    cwd: root,
    encoding: 'utf8',
  });
  const parsed = JSON.parse(out);
  assert.deepEqual(parsed, {
    mcpServers: {
      mason: {
        command: 'npx',
        args: ['-y', 'mason-design-system', 'mcp'],
      },
    },
  });
});
