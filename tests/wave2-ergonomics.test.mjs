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

  return candidates.find((p) => fs.existsSync(p));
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

test('v1.4.7 source and manifest parity for swipe-row, search-input, action-sheet, and danger button', () => {
  const swipe = fs.readFileSync(path.join(root, 'src/molecules/fx-swipe-row.ts'), 'utf8');
  assert.doesNotMatch(swipe, /class="row"[^>]*tabindex="0"/, 'outer row must not add a tab stop');
  assert.match(swipe, /class="row"[^>]*tabindex="-1"/, 'outer row should use a programmatic -1 tabindex');
  assert.match(swipe, /tray\.inert\s*=\s*!open/, 'trays must toggle the inert property');
  assert.match(swipe, /setAttribute\('aria-hidden',\s*'true'\)/, 'closed trays must be aria-hidden');
  assert.match(swipe, /var\(--fx-danger\)/, 'danger tray must use the semantic danger token');
  assert.doesNotMatch(swipe, /#ef4444|#e5484d|#b91c1c/i, 'danger tray must not hardcode a color');

  const search = fs.readFileSync(path.join(root, 'src/molecules/fx-search-input.ts'), 'utf8');
  assert.match(search, /public focus\(options\?: FocusOptions\)/);
  assert.match(search, /public blur\(\)/);
  assert.match(search, /public select\(\)/);
  assert.match(search, /public setSelectionRange\(/);

  const sheet = fs.readFileSync(path.join(root, 'src/molecules/fx-action-sheet.ts'), 'utf8');
  assert.match(sheet, /ariaLabel\?: string/);
  assert.match(sheet, /cancelable: true/);
  assert.match(sheet, /'fx-request-close'/);
  assert.match(sheet, /focusMovedAway/);

  const cem = JSON.parse(fs.readFileSync(path.join(distDir, 'custom-elements.json'), 'utf8'));
  const decls = cem.modules.flatMap((m) => m.declarations ?? []);
  const byTag = new Map(decls.map((d) => [d.tagName, d]));

  assert.ok(
    byTag.get('fx-swipe-row').attributes.some((a) => a.name === 'label'),
    'custom-elements.json must expose fx-swipe-row label',
  );

  const searchMembers = byTag.get('fx-search-input').members.map((m) => m.name);
  for (const member of [
    'focus',
    'blur',
    'select',
    'setSelectionRange',
    'selectionStart',
    'selectionEnd',
    'selectionDirection',
  ]) {
    assert.ok(searchMembers.includes(member), `custom-elements.json missing fx-search-input ${member}`);
  }

  assert.ok(
    byTag.get('fx-action-sheet').events.some((e) => e.name === 'fx-request-close'),
    'custom-elements.json must expose fx-action-sheet fx-request-close',
  );

  const buttonVariant = byTag.get('fx-button').attributes.find((a) => a.name === 'variant');
  assert.match(buttonVariant?.description ?? '', /danger/, 'custom-elements.json must document the danger variant');

  const llms = fs.readFileSync(path.join(distDir, 'llms.txt'), 'utf8');
  for (const needle of [
    '<fx-swipe-row label="...">',
    'selectionStart',
    'ariaLabel',
    'variant="danger"',
    '--fx-on-danger',
  ]) {
    assert.ok(llms.includes(needle), `llms.txt must document ${needle}`);
  }

  const sheetDts = fs.readFileSync(path.join(distDir, 'molecules/fx-action-sheet.d.ts'), 'utf8');
  assert.match(sheetDts, /ariaLabel\?: string/);

  const searchDts = fs.readFileSync(path.join(distDir, 'molecules/fx-search-input.d.ts'), 'utf8');
  for (const signature of ['focus(options?: FocusOptions)', 'select(): void', 'setSelectionRange(', 'selectionStart', 'selectionEnd', 'selectionDirection']) {
    assert.ok(searchDts.includes(signature), `fx-search-input.d.ts missing ${signature}`);
  }

  const inputDts = fs.readFileSync(path.join(distDir, 'atoms/fx-input.d.ts'), 'utf8');
  assert.ok(inputDts.includes('setSelectionRange('), 'fx-input.d.ts must forward setSelectionRange');
  assert.ok(inputDts.includes('selectionStart'), 'fx-input.d.ts must forward selectionStart');

  const tokens = JSON.parse(fs.readFileSync(path.join(distDir, 'tokens.json'), 'utf8'));
  assert.ok(tokens.groups.semantic['--fx-on-danger'], 'tokens.json must expose --fx-on-danger');
  assert.equal(tokens.groups.semantic['--fx-on-danger'].light, '#111214');
  assert.equal(tokens.groups.semantic['--fx-on-danger'].dark, '#111214');
});

test('v1.4.7 Wave 2 ergonomics in real Chromium at 390x844 and 1440x900 (Light & Dark)', async () => {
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

        // ---------------------------------------------------------------
        // 1. fx-swipe-row: tab order, inert trays, label, semantic danger
        // ---------------------------------------------------------------
        const swipeSetup = await page.evaluate(() => {
          const lab = document.getElementById('lab');
          const before = document.createElement('button');
          before.id = 'before';
          before.textContent = 'Before';
          lab.append(before);

          const rows = [];
          for (let i = 0; i < 20; i += 1) {
            const row = document.createElement('fx-swipe-row');
            row.setAttribute('label', `Annual Gala row ${i}`);
            row.trailingActions = [{ id: 'delete', label: 'Delete', variant: 'danger' }];
            const slotted = document.createElement('button');
            slotted.textContent = `Row ${i}`;
            slotted.dataset.row = String(i);
            row.append(slotted);
            lab.append(row);
            rows.push(row);
          }
          rows[0].style.setProperty('--fx-danger', '#ef4444');
          window.__swipeRows = rows;

          const rowEl = rows[0].shadowRoot.querySelector('.row');
          const tray = rows[0].shadowRoot.querySelector('.tray.trailing');
          return {
            tabindex: rowEl.getAttribute('tabindex'),
            role: rowEl.getAttribute('role'),
            ariaLabel: rowEl.getAttribute('aria-label'),
            hostTitle: rows[0].getAttribute('title'),
            trayInert: tray.inert,
            trayHasInert: tray.hasAttribute('inert'),
            trayAriaHidden: tray.getAttribute('aria-hidden'),
          };
        });

        assert.notEqual(swipeSetup.tabindex, '0', `${theme}/${viewport.width}: row wrapper must not be a tab stop`);
        assert.equal(swipeSetup.role, 'group');
        assert.equal(swipeSetup.ariaLabel, 'Annual Gala row 0');
        assert.equal(swipeSetup.hostTitle, null, 'fx-swipe-row must not set title= on the host');
        assert.equal(swipeSetup.trayInert, true);
        assert.equal(swipeSetup.trayHasInert, true);
        assert.equal(swipeSetup.trayAriaHidden, 'true');

        await page.evaluate(() => document.getElementById('before').focus());
        const tabSequence = [];
        for (let i = 0; i < 3; i += 1) {
          await page.keyboard.press('Tab');
          tabSequence.push(
            await page.evaluate(() => {
              const el = document.activeElement;
              return {
                tag: el?.tagName ?? '',
                text: el?.textContent?.trim() ?? '',
                row: el?.dataset?.row ?? null,
              };
            }),
          );
        }
        assert.deepEqual(
          tabSequence.map((s) => s.text),
          ['Row 0', 'Row 1', 'Row 2'],
          `${theme}/${viewport.width}: Tab must go straight through slotted row buttons with no wrapper/tray stops`,
        );

        await page.evaluate(async () => {
          window.__swipeRows[0].openTrailing();
          await new Promise((resolve) => setTimeout(resolve, 260));
          window.__swipeRows[0].querySelector('button').focus();
        });
        await page.keyboard.press('Shift+Tab');

        const openState = await page.evaluate(() => {
          const row = window.__swipeRows[0];
          const tray = row.shadowRoot.querySelector('.tray.trailing');
          const btn = tray.querySelector('.action-btn');
          const style = getComputedStyle(btn);
          return {
            inert: tray.inert,
            hasInert: tray.hasAttribute('inert'),
            ariaHidden: tray.getAttribute('aria-hidden'),
            focused: row.shadowRoot.activeElement === btn,
            focusVisible: btn.matches(':focus-visible'),
            background: style.backgroundColor,
            boxShadow: style.boxShadow,
          };
        });

        assert.equal(openState.inert, false, `${theme}/${viewport.width}: open tray must not be inert`);
        assert.equal(openState.hasInert, false);
        assert.equal(openState.ariaHidden, null);
        assert.equal(openState.focused, true, `${theme}/${viewport.width}: open tray Delete must be focusable`);
        assert.equal(openState.focusVisible, true, `${theme}/${viewport.width}: Delete must receive keyboard focus-visible`);
        assert.equal(openState.background, 'rgb(239, 68, 68)', `${theme}/${viewport.width}: danger background must resolve --fx-danger override`);
        assert.ok(
          openState.boxShadow !== 'none' && openState.boxShadow.includes('0px 0px 0px 4px'),
          `${theme}/${viewport.width}: Delete focus ring must use var(--fx-ring) (${openState.boxShadow})`,
        );

        const closedState = await page.evaluate(() => {
          const row = window.__swipeRows[0];
          row.close();
          const tray = row.shadowRoot.querySelector('.tray.trailing');
          return {
            inert: tray.inert,
            hasInert: tray.hasAttribute('inert'),
            ariaHidden: tray.getAttribute('aria-hidden'),
          };
        });
        assert.equal(closedState.inert, true);
        assert.equal(closedState.hasInert, true);
        assert.equal(closedState.ariaHidden, 'true');

        // ---------------------------------------------------------------
        // 2. fx-search-input: focus + selection forwarding
        // ---------------------------------------------------------------
        const searchResult = await page.evaluate(async () => {
          const inputHost = document.createElement('fx-search-input');
          inputHost.setAttribute('value', 'hello world');
          document.getElementById('lab').append(inputHost);

          inputHost.focus();
          inputHost.select();
          const selected = {
            active: inputHost.shadowRoot.activeElement === inputHost.shadowRoot.querySelector('.input'),
            start: inputHost.selectionStart,
            end: inputHost.selectionEnd,
          };

          inputHost.setSelectionRange(2, 5);
          const innerInput = inputHost.shadowRoot.querySelector('.input');
          const ranged = {
            start: inputHost.selectionStart,
            end: inputHost.selectionEnd,
            innerStart: innerInput.selectionStart,
            innerEnd: innerInput.selectionEnd,
            direction: inputHost.selectionDirection,
            innerDirection: innerInput.selectionDirection,
          };

          inputHost.selectionStart = 1;
          inputHost.selectionEnd = 3;
          const assigned = { start: inputHost.selectionStart, end: inputHost.selectionEnd };

          inputHost.blur();
          const blurred = inputHost.shadowRoot.activeElement === null;

          // Focus queued before connection must flush after render.
          const pendingHost = document.createElement('fx-search-input');
          pendingHost.focus();
          document.getElementById('lab').append(pendingHost);
          await new Promise((resolve) => requestAnimationFrame(() => resolve()));
          const pendingFocused = pendingHost.shadowRoot.activeElement === pendingHost.shadowRoot.querySelector('.input');

          return { selected, ranged, assigned, blurred, pendingFocused };
        });

        assert.equal(searchResult.selected.active, true, `${theme}/${viewport.width}: el.focus() must reach the inner input`);
        assert.equal(searchResult.selected.start, 0);
        assert.equal(searchResult.selected.end, 11);
        assert.equal(searchResult.ranged.start, 2);
        assert.equal(searchResult.ranged.end, 5);
        assert.equal(searchResult.ranged.innerStart, 2);
        assert.equal(searchResult.ranged.innerEnd, 5);
        assert.equal(searchResult.ranged.direction, searchResult.ranged.innerDirection);
        assert.deepEqual(searchResult.assigned, { start: 1, end: 3 });
        assert.equal(searchResult.blurred, true);
        assert.equal(searchResult.pendingFocused, true, `${theme}/${viewport.width}: early focus() must flush on connection`);

        // ---------------------------------------------------------------
        // 3. fx-action-sheet: ariaLabel, cancelable close, focus return
        // ---------------------------------------------------------------
        const sheetSetup = await page.evaluate(() => {
          const lab = document.getElementById('lab');
          const host = document.createElement('div');
          host.id = 'sheet-trigger-host';
          const shadow = host.attachShadow({ mode: 'open' });
          const trigger = document.createElement('button');
          trigger.id = 'sheet-trigger';
          trigger.textContent = 'Open actions';
          shadow.append(trigger);
          lab.append(host);
          trigger.focus();

          const sheet = document.createElement('fx-action-sheet');
          sheet.setAttribute('heading', 'Annual Gala');
          sheet.actions = [
            { id: 'edit', label: 'Edit', ariaLabel: 'Edit Annual Gala', icon: 'pencil' },
            { id: 'delete', label: 'Delete', destructive: true },
          ];
          lab.append(sheet);
          sheet.show();
          window.__sheet = sheet;
          window.__sheetHost = host;
          window.__sheetTrigger = trigger;
          window.__closeReasons = [];
          sheet.addEventListener('fx-close', (event) => window.__closeReasons.push(event.detail?.reason));

          const editBtn = sheet.shadowRoot.querySelector('[data-action-id="edit"]');
          return {
            ariaLabel: editBtn?.getAttribute('aria-label'),
            visibleLabel: editBtn?.textContent?.trim(),
            cancelMinHeight: sheet.shadowRoot.querySelector('.cancel-btn').getBoundingClientRect().height,
            actionMinHeight: editBtn.getBoundingClientRect().height,
          };
        });

        assert.equal(sheetSetup.ariaLabel, 'Edit Annual Gala');
        assert.equal(sheetSetup.visibleLabel, 'Edit');
        assert.ok(sheetSetup.cancelMinHeight >= 44);
        assert.ok(sheetSetup.actionMinHeight >= 44);

        await page.evaluate(() => {
          window.__requestReasons = [];
          window.__blocker = (event) => {
            window.__requestReasons.push(event.detail?.reason);
            event.preventDefault();
          };
          window.__sheet.addEventListener('fx-request-close', window.__blocker);
        });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(60);
        const prevented = await page.evaluate(() => ({
          open: window.__sheet.open,
          reason: window.__requestReasons[0] ?? null,
        }));
        assert.equal(prevented.open, true, `${theme}/${viewport.width}: prevented fx-request-close must keep the sheet open`);
        assert.equal(prevented.reason, 'escape');

        await page.evaluate(() => {
          window.__sheet.removeEventListener('fx-request-close', window.__blocker);
        });
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => window.__sheet.open === false, null, { timeout: 2500 });
        await page.waitForTimeout(80);

        const restored = await page.evaluate(() => {
          let active = document.activeElement;
          while (active && active.shadowRoot && active.shadowRoot.activeElement) {
            active = active.shadowRoot.activeElement;
          }
          return {
            activeId: active?.id ?? null,
            insideTriggerHost: window.__sheetHost.shadowRoot.activeElement === window.__sheetTrigger,
            reason: window.__closeReasons[window.__closeReasons.length - 1] ?? null,
          };
        });
        assert.equal(restored.insideTriggerHost, true, `${theme}/${viewport.width}: focus must return to the trigger inside a shadow root`);
        assert.equal(restored.activeId, 'sheet-trigger');
        assert.equal(restored.reason, 'escape');

        // Action handler opens confirmDialog(); the sheet must not steal focus back.
        await page.evaluate(() => {
          window.__confirmPromise = null;
          window.__sheet.addEventListener('fx-select', () => {
            window.__confirmPromise = window.__mason.confirmDialog({
              heading: 'Delete Annual Gala?',
              variant: 'danger',
              confirmLabel: 'Delete',
            });
          });
          window.__sheetTrigger.focus();
          window.__sheet.show();
        });
        await page.waitForTimeout(60);
        await page.evaluate(() => {
          window.__sheet.shadowRoot.querySelector('[data-action-id="edit"]').click();
        });
        await page.waitForFunction(() => document.querySelector('fx-confirm-dialog') !== null, null, { timeout: 2000 });
        await page.waitForTimeout(700);

        const confirmFocus = await page.evaluate(() => {
          const confirm = document.querySelector('fx-confirm-dialog');
          let active = document.activeElement;
          while (active && active.shadowRoot && active.shadowRoot.activeElement) {
            active = active.shadowRoot.activeElement;
          }
          return {
            confirmOpen: confirm.open,
            focusInsideConfirm:
              confirm.contains(active) || (confirm.shadowRoot?.contains(active) ?? false),
            sheetOpen: window.__sheet.open,
            activeId: active?.id ?? null,
          };
        });
        assert.equal(confirmFocus.confirmOpen, true);
        assert.equal(confirmFocus.focusInsideConfirm, true, `${theme}/${viewport.width}: opening confirmDialog() must keep focus in the confirm dialog`);
        assert.equal(confirmFocus.sheetOpen, false, `${theme}/${viewport.width}: selecting an action must close the sheet`);

        await page.evaluate(() => {
          document.querySelector('fx-confirm-dialog')?.close(false);
        });
        await page.waitForFunction(() => document.querySelector('fx-confirm-dialog') === null, null, {
          timeout: 3000,
        });
        await page.evaluate(() => {
          window.__sheet.remove();
          document.getElementById('sheet-trigger-host')?.remove();
        });

        // ---------------------------------------------------------------
        // 4. fx-button variant="danger": tokens + focus ring + contrast
        // ---------------------------------------------------------------
        const buttonResult = await page.evaluate(() => {
          const lab = document.getElementById('lab');
          const before = document.createElement('button');
          before.id = 'btn-before';
          before.textContent = 'Before';
          const danger = document.createElement('fx-button');
          danger.setAttribute('variant', 'danger');
          danger.textContent = 'Delete';
          lab.append(before, danger);

          const inner = danger.shadowRoot.querySelector('.button');
          danger.focus();

          const parseRgb = (value) => (value.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
          const srgbToLin = (c) => {
            const v = c / 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
          };
          const luminance = ([r, g, b]) =>
            0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
          const ratio = (a, b) => {
            const l1 = luminance(a);
            const l2 = luminance(b);
            return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          };

          const style = getComputedStyle(inner);
          return {
            background: style.backgroundColor,
            color: style.color,
            contrast: ratio(parseRgb(style.color), parseRgb(style.backgroundColor)),
            boxShadow: style.boxShadow,
          };
        });

        assert.equal(buttonResult.background, 'rgb(229, 72, 77)', `${theme}/${viewport.width}: danger fill must be var(--fx-danger)`);
        assert.ok(buttonResult.contrast >= 4.5, `${theme}/${viewport.width}: danger contrast ${buttonResult.contrast.toFixed(2)} must be >= 4.5:1`);
        await page.evaluate(() => document.getElementById('btn-before').focus());
        await page.keyboard.press('Tab');
        const dangerFocus = await page.evaluate(() => {
          const inner = document.querySelector('fx-button[variant="danger"]').shadowRoot.querySelector('.button');
          return {
            focused: document.activeElement?.shadowRoot?.activeElement === inner,
            documentActive: `${document.activeElement?.tagName}#${document.activeElement?.id ?? ''}`,
            shadowActive: document.activeElement?.shadowRoot?.activeElement?.className ?? null,
            focusVisible: inner.matches(':focus-visible'),
            boxShadow: getComputedStyle(inner).boxShadow,
          };
        });
        assert.equal(dangerFocus.focused, true, `focus state: ${JSON.stringify(dangerFocus)}`);
        assert.equal(dangerFocus.focusVisible, true, `${theme}/${viewport.width}: danger button must show :focus-visible`);
        assert.ok(
          dangerFocus.boxShadow !== 'none' && dangerFocus.boxShadow.includes('0px 0px 0px 4px'),
          `${theme}/${viewport.width}: danger button focus ring must compose var(--fx-ring) (${dangerFocus.boxShadow})`,
        );

        await page.evaluate(() => document.getElementById('lab').replaceChildren());
      }
    }

    assert.deepEqual(consoleErrors, [], 'Expected zero console errors');
    assert.deepEqual(pageErrors, [], 'Expected zero page errors');
  } finally {
    await browser.close();
    server.close();
  }
});
