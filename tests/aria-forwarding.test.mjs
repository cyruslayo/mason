import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const nmDir = path.join(root, 'node_modules');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const FORWARDED = [
  'aria-required',
  'aria-invalid',
  'aria-describedby',
  'aria-description',
];

function findBrowserExecutable() {
  const candidates = [
    chromium.executablePath(),
    process.env.CHROME_PATH,
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);

  return candidates.find((candidate) => fs.existsSync(candidate));
}

function startDistServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url ?? '/').split('?')[0];
      if (reqPath === '/test.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!doctype html>
<html data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="icon" href="data:," />
  <link rel="stylesheet" href="/dist/tokens.css" />
  <script type="importmap">
    {
      "imports": {
        "gsap": "/node_modules/gsap/index.js",
        "gsap/": "/node_modules/gsap/"
      }
    }
  </script>
</head>
<body>
  <div id="lab"></div>
  <script type="module">
    import * as mason from '/dist/index.js';
    window.__mason = mason;
    window.__masonReady = true;
  </script>
</body>
</html>`);
        return;
      }

      if (reqPath.startsWith('/dist/') || reqPath.startsWith('/node_modules/')) {
        const baseDir = reqPath.startsWith('/dist/') ? distDir : nmDir;
        const prefix = reqPath.startsWith('/dist/') ? '/dist/' : '/node_modules/';
        const rel = reqPath.slice(prefix.length);
        const filePath = path.resolve(baseDir, rel);
        if (!filePath.startsWith(baseDir) || !fs.existsSync(filePath)) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(filePath);
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
        return;
      }

      res.writeHead(404);
      res.end('Not found');
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function axProperty(node, name) {
  return node?.properties?.find((entry) => entry.name === name)?.value?.value;
}

function findAxNode(nodes, role, accessibleName) {
  return nodes.find(
    (node) => node.role?.value === role && node.name?.value === accessibleName,
  );
}

test('v1.4.9 source parity: shared ARIA forwarding + every form control wired', () => {
  const utils = fs.readFileSync(path.join(root, 'src/atoms/form-utils.ts'), 'utf8');
  assert.match(utils, /export class AriaForwarding/);
  assert.match(utils, /new MutationObserver\(/);
  assert.match(utils, /characterData: true/);
  assert.match(utils, /childList: true/);
  assert.match(utils, /subtree: true/);
  assert.match(utils, /this\.mirror\.textContent = texts\.join\(' '\)/);
  assert.match(utils, /id = nextUid\('fx-ext-desc'\)/);
  assert.match(utils, /this\.observer\?\.disconnect\(\)/);
  assert.doesNotMatch(utils, /\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML/);
  for (const attr of FORWARDED) {
    assert.ok(utils.includes(attr), `form-utils must handle ${attr}`);
  }

  const files = [
    'src/atoms/fx-input.ts',
    'src/atoms/fx-textarea.ts',
    'src/molecules/fx-select.ts',
    'src/molecules/fx-combobox.ts',
    'src/molecules/fx-search-input.ts',
  ];

  for (const file of files) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    for (const attr of FORWARDED) {
      assert.ok(
        source.includes(`'${attr}'`),
        `${file} must observe/forward ${attr}`,
      );
    }
    assert.match(source, /new AriaForwarding\(this,/, `${file} must construct the helper`);
    assert.match(source, /this\.aria\.sync\(\)/, `${file} must sync the helper`);
    assert.match(source, /this\.aria\?\.disconnect\(\)/, `${file} must disconnect the helper`);
  }

  const input = fs.readFileSync(path.join(root, 'src/atoms/fx-input.ts'), 'utf8');
  assert.match(input, /var\(--fx-ring\)/);
  assert.match(input, /public setSelectionRange/);
  assert.match(input, /public select\(\)/);

  const textarea = fs.readFileSync(path.join(root, 'src/atoms/fx-textarea.ts'), 'utf8');
  assert.match(textarea, /helperEl\.id = `\$\{this\.inputId\}-helper`/);

  const select = fs.readFileSync(path.join(root, 'src/molecules/fx-select.ts'), 'utf8');
  assert.match(select, /hasPickedValue/);
  assert.match(select, /option\.value === this\.value/);
  assert.match(select, /\.trigger:focus-visible\s*\{[^}]*var\(--fx-ring\)/);
  assert.match(select, /\.trigger\[aria-invalid="true"\]/);
});

test('v1.4.9 ARIA forwarding + shadow describedby bridge in real Chromium (390x844, 1440x900, Light & Dark)', async () => {
  const executablePath = findBrowserExecutable();
  assert.ok(executablePath, 'Expected a Chromium/Chrome executable for Playwright tests');

  const { server, port } = await startDistServer();
  const browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage();
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(`${msg.text()} @ ${msg.location().url || 'unknown'}`);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('response', (response) => {
    if (response.status() >= 400) consoleErrors.push(`HTTP ${response.status()} ${response.url()}`);
  });

  try {
    await page.goto(`http://127.0.0.1:${port}/test.html`);
    await page.waitForFunction(() => window.__masonReady === true, null, { timeout: 10000 });

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Accessibility.enable');

    const viewports = [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ];
    const themes = ['light', 'dark'];

    for (const theme of themes) {
      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        await page.evaluate((nextTheme) => {
          document.documentElement.dataset.theme = nextTheme;
          document.getElementById('lab').replaceChildren();
        }, theme);
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())));

        const where = `${theme}/${viewport.width}`;

        await page.evaluate(() => {
          const lab = document.getElementById('lab');

          const before = document.createElement('button');
          before.id = 'before';
          before.textContent = 'Before';
          lab.append(before);

          const makeCaption = (id) => {
            const p = document.createElement('p');
            p.id = id;
            lab.append(p);
            return p;
          };

          // Backend-rendered captions already exist in the light DOM before the
          // custom element upgrades, exactly like server-rendered forms.
          const hint1 = makeCaption('hint-1');
          hint1.textContent = 'Select a concise title';
          makeCaption('err-1');

          const input = document.createElement('fx-input');
          input.id = 'title-field';
          input.setAttribute('label', 'Title');
          input.setAttribute('helper', 'Internal title hint');
          input.setAttribute('required', '');
          input.setAttribute('aria-required', 'true');
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-description', 'Extra title description');
          input.setAttribute('aria-describedby', 'hint-1 err-1');
          lab.append(input);

          const hint2 = makeCaption('hint-2');
          hint2.textContent = 'Add supporting notes';
          makeCaption('err-2');

          const textarea = document.createElement('fx-textarea');
          textarea.id = 'notes-field';
          textarea.setAttribute('label', 'Notes');
          textarea.setAttribute('helper', 'Internal notes hint');
          textarea.setAttribute('required', '');
          textarea.setAttribute('aria-required', 'true');
          textarea.setAttribute('aria-invalid', 'true');
          textarea.setAttribute('aria-description', 'Extra notes description');
          textarea.setAttribute('aria-describedby', 'hint-2 err-2');
          lab.append(textarea);

          const hint3 = makeCaption('hint-3');
          hint3.textContent = 'Choose a category';
          makeCaption('err-3');

          const select = document.createElement('fx-select');
          select.id = 'category-field';
          select.setAttribute('label', 'Category');
          select.setAttribute('required', '');
          select.setAttribute('aria-required', 'true');
          select.setAttribute('aria-invalid', 'true');
          select.setAttribute('aria-description', 'Extra category description');
          select.setAttribute('aria-describedby', 'hint-3 err-3');
          lab.append(select);
          select.options = [
            { value: '', label: 'All categories' },
            { value: 'news', label: 'News' },
          ];

          const hint4 = makeCaption('hint-4');
          hint4.textContent = 'Pick an assignee';
          makeCaption('err-4');

          const combobox = document.createElement('fx-combobox');
          combobox.id = 'assignee-field';
          combobox.setAttribute('label', 'Assignee');
          combobox.setAttribute('aria-required', 'true');
          combobox.setAttribute('aria-invalid', 'true');
          combobox.setAttribute('aria-describedby', 'hint-4 err-4');
          lab.append(combobox);
          combobox.options = [{ value: 'sam', label: 'Sam' }];

          const hint5 = makeCaption('hint-5');
          hint5.textContent = 'Search records by name';
          makeCaption('err-5');

          const search = document.createElement('fx-search-input');
          search.id = 'search-field';
          search.setAttribute('placeholder', 'Search records');
          search.setAttribute('aria-required', 'true');
          search.setAttribute('aria-invalid', 'true');
          search.setAttribute('aria-describedby', 'hint-5 err-5');
          lab.append(search);
        });

        const readState = () =>
          page.evaluate(() => {
            const host = (id) => document.getElementById(id);
            const innerOf = (id, selector) => host(id).shadowRoot.querySelector(selector);
            const describe = (hostId, selector) => {
              const root = host(hostId).shadowRoot;
              const inner = root.querySelector(selector);
              const attr = inner.getAttribute('aria-describedby');
              const ids = attr ? attr.split(/\s+/).filter(Boolean) : [];
              const texts = ids.map((id) => root.getElementById(id)?.textContent ?? '');
              const mirror = root.querySelector('.sr-only');
              return {
                attr,
                ids,
                text: texts.join(' ').replace(/\s+/g, ' ').trim(),
                mirrorId: mirror?.id ?? null,
                mirrorText: mirror?.textContent ?? null,
                mirrorClass: mirror?.className ?? null,
              };
            };

            const inputInner = innerOf('title-field', 'input');
            const textareaInner = innerOf('notes-field', 'textarea');
            const selectInner = innerOf('category-field', 'button');
            const comboboxInner = innerOf('assignee-field', 'input');
            const searchInner = innerOf('search-field', 'input');

            return {
              input: {
                required: inputInner.getAttribute('aria-required'),
                invalid: inputInner.getAttribute('aria-invalid'),
                description: inputInner.getAttribute('aria-description'),
                described: describe('title-field', 'input'),
              },
              textarea: {
                required: textareaInner.getAttribute('aria-required'),
                invalid: textareaInner.getAttribute('aria-invalid'),
                description: textareaInner.getAttribute('aria-description'),
                described: describe('notes-field', 'textarea'),
              },
              select: {
                required: selectInner.getAttribute('aria-required'),
                invalid: selectInner.getAttribute('aria-invalid'),
                description: selectInner.getAttribute('aria-description'),
                described: describe('category-field', 'button'),
              },
              combobox: {
                required: comboboxInner.getAttribute('aria-required'),
                invalid: comboboxInner.getAttribute('aria-invalid'),
                described: describe('assignee-field', 'input'),
              },
              search: {
                required: searchInner.getAttribute('aria-required'),
                invalid: searchInner.getAttribute('aria-invalid'),
                described: describe('search-field', 'input'),
              },
            };
          });

        const initial = await readState();
        for (const name of ['input', 'textarea', 'select', 'combobox', 'search']) {
          assert.equal(initial[name].required, 'true', `${where}: ${name} aria-required`);
          assert.equal(initial[name].invalid, 'true', `${where}: ${name} aria-invalid`);
          assert.ok(initial[name].described.ids.length > 0, `${where}: ${name} describedby present`);
          assert.ok(
            initial[name].described.mirrorId?.startsWith('fx-ext-desc-'),
            `${where}: ${name} mirror id`,
          );
          assert.equal(initial[name].described.mirrorClass, 'sr-only');
          assert.ok(
            initial[name].described.text.includes('Select a concise title') ||
              initial[name].described.text.includes('Add supporting notes') ||
              initial[name].described.text.includes('Choose a category') ||
              initial[name].described.text.includes('Pick an assignee') ||
              initial[name].described.text.includes('Search records by name'),
            `${where}: ${name} shadow mirror text (${initial[name].described.text})`,
          );
        }

        // Internal hint IDs stay alongside the bridged mirror.
        assert.ok(
          initial.input.described.ids.some((id) => id.endsWith('-helper')),
          `${where}: input keeps its internal helper id (${initial.input.described.attr})`,
        );
        assert.ok(
          initial.textarea.described.ids.some((id) => id.includes('-helper')),
          `${where}: textarea keeps its internal helper id (${initial.textarea.described.attr})`,
        );
        assert.equal(initial.input.description, 'Extra title description');
        assert.equal(initial.textarea.description, 'Extra notes description');
        assert.equal(initial.select.description, 'Extra category description');

        // Live mutation: an empty backend caption fills in and clears without
        // any host attribute change.
        await page.evaluate(async () => {
          document.getElementById('err-1').textContent = 'Please enter a valid title';
          document.getElementById('err-2').textContent = 'Notes are required';
          document.getElementById('err-3').textContent = 'Category is required';
          document.getElementById('err-4').textContent = 'Assignee is required';
          document.getElementById('err-5').textContent = 'Query is required';
          await new Promise((resolve) => setTimeout(resolve, 30));
        });

        const filled = await readState();
        assert.ok(
          filled.input.described.text.includes('Please enter a valid title'),
          `${where}: input mirror picks up live caption (${filled.input.described.text})`,
        );
        assert.ok(filled.textarea.described.text.includes('Notes are required'));
        assert.ok(filled.select.described.text.includes('Category is required'));
        assert.ok(filled.combobox.described.text.includes('Assignee is required'));
        assert.ok(filled.search.described.text.includes('Query is required'));

        // CDP accessibility tree exposes the bridged description and states.
        await cdp.send('Accessibility.enable');
        const { nodes } = await cdp.send('Accessibility.getFullAXTree');
        // Chromium does not surface a `required` AX property for role=searchbox,
        // so that control is checked through aria-required + describedby/invalid.
        const expectations = [
          ['textbox', 'Title', 'Please enter a valid title', true],
          ['textbox', 'Notes', 'Notes are required', true],
          ['combobox', 'Category', 'Category is required', true],
          ['combobox', 'Assignee', 'Assignee is required', true],
          ['searchbox', 'Search records', 'Query is required', false],
        ];
        for (const [role, name, caption, expectRequired] of expectations) {
          const node = findAxNode(nodes, role, name);
          assert.ok(node, `${where}: AX node ${role} "${name}" present`);
          if (expectRequired) {
            assert.equal(String(axProperty(node, 'required')), 'true', `${where}: AX required ${name}`);
          }
          assert.equal(String(axProperty(node, 'invalid')), 'true', `${where}: AX invalid ${name}`);
          assert.ok(
            String(axProperty(node, 'describedby') ?? '').includes('fx-ext-desc-'),
            `${where}: AX describedby ${name}`,
          );
          assert.ok(
            (node.description?.value ?? '').includes(caption),
            `${where}: AX description ${name} (${node.description?.value ?? 'none'})`,
          );
        }

        await page.evaluate(async () => {
          for (const id of ['err-1', 'err-2', 'err-3', 'err-4', 'err-5']) {
            document.getElementById(id).textContent = '';
          }
          await new Promise((resolve) => setTimeout(resolve, 30));
        });
        const cleared = await readState();
        assert.ok(
          !cleared.input.described.text.includes('Please enter a valid title'),
          `${where}: input mirror clears stale caption (${cleared.input.described.text})`,
        );
        assert.ok(!cleared.textarea.described.text.includes('Notes are required'));

        // aria-required / aria-invalid composition with required / invalid.
        const composed = await page.evaluate(() => {
          const result = {};
          const cases = [
            ['title-field', 'input'],
            ['notes-field', 'textarea'],
            ['category-field', 'button'],
          ];
          for (const [hostId, selector] of cases) {
            const host = document.getElementById(hostId);
            const inner = host.shadowRoot.querySelector(selector);
            host.setAttribute('aria-required', 'false');
            const requiredFalse = inner.getAttribute('aria-required');
            host.removeAttribute('aria-required');
            const requiredFromHost = inner.getAttribute('aria-required');
            host.removeAttribute('required');
            const requiredRemoved = inner.getAttribute('aria-required');

            host.setAttribute('invalid', '');
            host.removeAttribute('aria-invalid');
            const invalidFromHost = inner.getAttribute('aria-invalid');
            host.setAttribute('aria-invalid', 'false');
            const invalidFalse = inner.getAttribute('aria-invalid');
            host.setAttribute('aria-invalid', 'spelling');
            const invalidSpelling = inner.getAttribute('aria-invalid');
            host.removeAttribute('aria-invalid');
            const invalidStill = inner.getAttribute('aria-invalid');
            host.removeAttribute('invalid');
            const invalidRemoved = inner.getAttribute('aria-invalid');
            result[hostId] = {
              requiredFalse,
              requiredFromHost,
              requiredRemoved,
              invalidFromHost,
              invalidFalse,
              invalidSpelling,
              invalidStill,
              invalidRemoved,
            };
          }
          return result;
        });

        for (const [hostId, state] of Object.entries(composed)) {
          assert.equal(state.requiredFalse, 'false', `${where}: ${hostId} explicit aria-required false`);
          assert.equal(state.requiredFromHost, 'true', `${where}: ${hostId} required -> true`);
          assert.equal(state.requiredRemoved, null, `${where}: ${hostId} aria-required removed`);
          assert.equal(state.invalidFromHost, 'true', `${where}: ${hostId} invalid -> aria-invalid true`);
          assert.equal(state.invalidFalse, 'false', `${where}: ${hostId} explicit aria-invalid false`);
          assert.equal(state.invalidSpelling, 'spelling', `${where}: ${hostId} grammar/spelling value`);
          assert.equal(state.invalidStill, 'true', `${where}: ${hostId} invalid still wins after removal`);
          assert.equal(state.invalidRemoved, null, `${where}: ${hostId} aria-invalid removed`);
        }

        // Keyboard Tab keeps var(--fx-ring) on all three controls.
        await page.evaluate(() => document.getElementById('before').focus());
        const focusStates = [];
        for (let i = 0; i < 3; i += 1) {
          await page.keyboard.press('Tab');
          // Wait for the 160ms ring transition to settle instead of racing it
          // under a loaded parallel test run.
          await page.waitForFunction(
            () => {
              const order = [
                ['title-field', 'input', '.control'],
                ['notes-field', 'textarea', '.control'],
                ['category-field', 'button', '.trigger'],
              ];
              for (const [hostId, innerSelector, chromeSelector] of order) {
                const host = document.getElementById(hostId);
                const inner = host?.shadowRoot?.querySelector(innerSelector);
                if (inner && host.shadowRoot.activeElement === inner) {
                  const chrome = host.shadowRoot.querySelector(chromeSelector);
                  return getComputedStyle(chrome).boxShadow.includes('0px 0px 0px 4px');
                }
              }
              return false;
            },
            null,
            { timeout: 5000 },
          );
          focusStates.push(
            await page.evaluate(() => {
              const order = [
                ['title-field', 'input', '.control'],
                ['notes-field', 'textarea', '.control'],
                ['category-field', 'button', '.trigger'],
              ];
              const entries = order.map(([hostId, innerSelector, chromeSelector]) => {
                const host = document.getElementById(hostId);
                const inner = host.shadowRoot.querySelector(innerSelector);
                const chrome = host.shadowRoot.querySelector(chromeSelector);
                return {
                  hostId,
                  shadowActive: host.shadowRoot.activeElement === inner,
                  focusVisible: inner.matches(':focus-visible'),
                  ring: getComputedStyle(chrome).boxShadow,
                };
              });
              return entries.find((entry) => entry.shadowActive) ?? null;
            }),
          );
        }

        const expectedOrder = ['title-field', 'notes-field', 'category-field'];
        focusStates.forEach((state, index) => {
          assert.ok(state, `${where}: Tab stop ${index + 1} must focus a form control`);
          assert.equal(state.hostId, expectedOrder[index], `${where}: Tab order`);
          assert.equal(state.focusVisible, true, `${where}: ${state.hostId} :focus-visible`);
          assert.ok(
            state.ring.includes('0px 0px 0px 4px'),
            `${where}: ${state.hostId} var(--fx-ring) (${state.ring})`,
          );
        });

        // A caption that does not exist at connect time is re-resolved on focus.
        const late = await page.evaluate(async () => {
          const lab = document.getElementById('lab');
          const host = document.createElement('fx-input');
          host.id = 'late-field';
          host.setAttribute('label', 'Late field');
          host.setAttribute('aria-describedby', 'late-caption');
          lab.append(host);
          await new Promise((resolve) => setTimeout(resolve, 20));
          const before = host.shadowRoot.querySelector('.sr-only').textContent;

          const caption = document.createElement('p');
          caption.id = 'late-caption';
          caption.textContent = 'Late rendered caption';
          lab.append(caption);

          host.shadowRoot.querySelector('input').focus();
          await new Promise((resolve) => setTimeout(resolve, 20));
          return {
            before,
            after: host.shadowRoot.querySelector('.sr-only').textContent,
            described: host.shadowRoot.querySelector('input').getAttribute('aria-describedby'),
          };
        });
        assert.equal(late.before, '', `${where}: missing caption starts empty`);
        assert.equal(late.after, 'Late rendered caption', `${where}: focus re-resolves late caption`);
        assert.ok(late.described?.startsWith('fx-ext-desc-'), `${where}: late caption uses mirror id`);

        // Removing the hosts disconnects observers without throwing, even when
        // the referenced light-DOM captions keep mutating.
        await page.evaluate(() => {
          for (const id of [
            'title-field',
            'notes-field',
            'category-field',
            'assignee-field',
            'search-field',
            'late-field',
          ]) {
            document.getElementById(id)?.remove();
          }
          document.getElementById('err-1').textContent = 'late mutation after disconnect';
        });
        await page.waitForTimeout(30);
      }
    }

    assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join('\n')}`);
    assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join('\n')}`);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
