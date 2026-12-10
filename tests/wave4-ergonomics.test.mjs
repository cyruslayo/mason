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

test('v1.4.8 source + manifest parity for the nine Waves 3/4 ergonomics fixes', () => {
  const button = fs.readFileSync(path.join(root, 'src/atoms/fx-button.ts'), 'utf8');
  assert.match(button, /this\.button\.disabled = disabled;/, 'loading must not use native disabled');
  assert.doesNotMatch(button, /this\.button\.disabled = inert;/, 'loading must keep native focusability');
  assert.match(button, /setAttribute\('aria-disabled', String\(inert\)\)/);
  assert.match(button, /setAttribute\('aria-busy', String\(loading\)\)/);
  assert.match(button, /public set loading\(next: boolean\)/);
  for (const variant of ['primary', 'secondary', 'danger']) {
    assert.match(
      button,
      new RegExp(
        `:host\\(\\[variant="${variant}"\\]\\)\\s*\\.button:focus-visible\\s*\\{[^}]*var\\(--fx-ring\\)`,
      ),
      `fx-button ${variant} must keep var(--fx-ring) on :focus-visible`,
    );
  }
  assert.match(button, /\.button:focus-visible\s*\{\s*box-shadow:\s*var\(--fx-ring\)/);

  const select = fs.readFileSync(path.join(root, 'src/molecules/fx-select.ts'), 'utf8');
  assert.match(select, /option\.value === this\.value/, 'select must compare values strictly ("" is real)');
  assert.match(select, /hasPickedValue/, 'select must distinguish first pick from placeholder');

  const tabs = fs.readFileSync(path.join(root, 'src/molecules/fx-tabs.ts'), 'utf8');
  assert.match(tabs, /type TabActivation = 'automatic' \| 'manual'/);
  assert.match(tabs, /private roveFocus\(/);
  assert.match(tabs, /setAttribute\('aria-label', label\)/);
  assert.doesNotMatch(tabs, /setAttribute\('title'/, 'fx-tabs must never set title=');

  const combobox = fs.readFileSync(path.join(root, 'src/molecules/fx-combobox.ts'), 'utf8');
  assert.match(combobox, /export interface ComboboxOption/);
  assert.match(combobox, /public get options\(\): ComboboxOption\[\]/);
  assert.match(combobox, /public set options\(next: ComboboxOption\[\]\)/);

  const listItem = fs.readFileSync(path.join(root, 'src/molecules/fx-list-item.ts'), 'utf8');
  assert.match(listItem, /<slot name="actions"><\/slot>/);
  assert.match(listItem, /data-split/);
  assert.match(listItem, /this\.itemEl\.append\(this\.trailingEl\)/);

  const checkbox = fs.readFileSync(path.join(root, 'src/atoms/fx-checkbox.ts'), 'utf8');
  assert.match(checkbox, /<slot name="description"><\/slot>/);
  assert.match(checkbox, /aria-describedby/);
  assert.match(checkbox, /descriptionId/);

  const empty = fs.readFileSync(path.join(root, 'src/molecules/fx-empty-state.ts'), 'utf8');
  assert.match(empty, /suppressIcon/);
  assert.match(empty, /icon-library/);
  assert.match(empty, /\.remove\(\)/, 'suppressed icon must leave the DOM');
  assert.doesNotMatch(empty, /name="sparkles"/, 'no forced sparkles default');

  const badge = fs.readFileSync(path.join(root, 'src/atoms/fx-badge.ts'), 'utf8');
  for (const tone of ['neutral', 'accent', 'success', 'warning', 'danger', 'info']) {
    assert.match(badge, new RegExp(`:host\\(\\[tone="${tone}"\\]\\)`), `missing tone ${tone}`);
  }

  const cem = JSON.parse(fs.readFileSync(path.join(distDir, 'custom-elements.json'), 'utf8'));
  const decls = cem.modules.flatMap((m) => m.declarations ?? []);
  const byTag = new Map(decls.map((d) => [d.tagName, d]));
  for (const tag of ['fx-stat-card', 'fx-card', 'fx-surface', 'fx-chart', 'fx-data-table']) {
    const attr = byTag.get(tag).attributes.find((a) => a.name === 'agent-state');
    assert.ok(attr, `${tag} must expose agent-state`);
    assert.notEqual(attr.type, 'boolean', `${tag} agent-state must never be boolean`);
    for (const state of ['idle', 'thinking', 'streaming', 'updated', 'needs-approval']) {
      assert.ok(attr.type.includes(`'${state}'`), `${tag} agent-state missing ${state}`);
    }
    assert.equal(attr.default, 'idle');
  }

  const tokens = JSON.parse(fs.readFileSync(path.join(distDir, 'tokens.json'), 'utf8'));
  assert.ok(tokens.groups.semantic['--fx-info'], 'tokens.json must expose --fx-info');
  assert.ok(tokens.groups.semantic['--fx-info-text'], 'tokens.json must expose --fx-info-text');

  const llms = fs.readFileSync(path.join(distDir, 'llms.txt'), 'utf8');
  for (const needle of [
    "'needs-approval'",
    'activation="manual"',
    'icon="none"',
    'tone="neutral|accent|success|warning|danger|info"',
    'slot="actions"',
  ]) {
    assert.ok(llms.includes(needle), `llms.txt must document ${needle}`);
  }

  const badgeDts = fs.readFileSync(path.join(distDir, 'atoms/fx-badge.d.ts'), 'utf8');
  assert.match(badgeDts, /BadgeTone/);

  const comboboxDts = fs.readFileSync(path.join(distDir, 'molecules/fx-combobox.d.ts'), 'utf8');
  assert.match(comboboxDts, /ComboboxOption/);
  assert.match(comboboxDts, /options/);

  const moleculesEntryDts = fs.readFileSync(path.join(distDir, 'entries/molecules.d.ts'), 'utf8');
  assert.match(moleculesEntryDts, /ComboboxOption/, 'entries/molecules.d.ts must export ComboboxOption');
});

test('v1.4.8 ergonomics in real Chromium at 390x844 and 1440x900 (Light & Dark)', async () => {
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

        const where = `${theme}/${viewport.width}`;

        // 1. fx-button: loading keeps focus, blocks clicks, visible ring.
        await page.evaluate(() => {
          const lab = document.getElementById('lab');
          const before = document.createElement('button');
          before.id = 'button-anchor';
          before.textContent = 'Before';
          lab.append(before);

          const btn = document.createElement('fx-button');
          btn.id = 'loading-button';
          btn.textContent = 'Save changes';
          lab.append(btn);
          window.__btnClicks = 0;
          btn.addEventListener('click', () => {
            window.__btnClicks += 1;
          });
          before.focus();
        });
        await page.keyboard.press('Tab');
        await page.waitForTimeout(250);

        const buttonState = await page.evaluate(() => {
          const btn = document.getElementById('loading-button');
          const inner = btn.shadowRoot.querySelector('button');
          const focusedBefore = {
            host: document.activeElement === btn,
            shadow: btn.shadowRoot.activeElement === inner,
            focusVisible: inner.matches(':focus-visible'),
            ring: getComputedStyle(inner).boxShadow,
          };

          btn.loading = true;
          const loading = {
            disabledAttr: inner.hasAttribute('disabled'),
            disabledProp: inner.disabled,
            ariaDisabled: inner.getAttribute('aria-disabled'),
            ariaBusy: inner.getAttribute('aria-busy'),
            hostActive: document.activeElement === btn,
            shadowActive: btn.shadowRoot.activeElement === inner,
            tabIndex: inner.tabIndex,
            focusVisible: inner.matches(':focus-visible'),
            ring: getComputedStyle(inner).boxShadow,
          };
          // Synthetic click: exercises the guard without changing focus modality.
          inner.dispatchEvent(
            new MouseEvent('click', { bubbles: true, composed: true, cancelable: true }),
          );
          const clicksWhileLoading = window.__btnClicks;

          btn.loading = false;
          const after = {
            ariaDisabled: inner.getAttribute('aria-disabled'),
            ariaBusy: inner.getAttribute('aria-busy'),
            hostActive: document.activeElement === btn,
            shadowActive: btn.shadowRoot.activeElement === inner,
            ring: getComputedStyle(inner).boxShadow,
          };
          inner.click();
          const clicksAfter = window.__btnClicks;

          return {
            focusedBefore,
            loading,
            after,
            clicksWhileLoading,
            clicksAfter,
            ring: after.ring,
          };
        });

        assert.equal(buttonState.focusedBefore.host, true, `${where}: Tab must focus the button host`);
        assert.equal(buttonState.focusedBefore.shadow, true);
        assert.ok(
          buttonState.focusedBefore.ring.includes('0px 0px 0px 4px'),
          `${where}: ring before loading (${buttonState.focusedBefore.ring})`,
        );
        assert.equal(
          buttonState.focusedBefore.focusVisible,
          true,
          `${where}: delegated keyboard focus must be :focus-visible`,
        );
        assert.equal(buttonState.loading.disabledAttr, false, `${where}: loading must not set native disabled`);
        assert.equal(buttonState.loading.disabledProp, false);
        assert.equal(buttonState.loading.ariaDisabled, 'true');
        assert.equal(buttonState.loading.ariaBusy, 'true');
        assert.equal(buttonState.loading.hostActive, true, `${where}: host must keep focus while loading`);
        assert.equal(buttonState.loading.shadowActive, true, `${where}: inner button must keep focus`);
        assert.ok(
          buttonState.loading.ring.includes('0px 0px 0px 4px'),
          `${where}: ring must stay while loading (${buttonState.loading.ring})`,
        );
        assert.equal(buttonState.clicksWhileLoading, 0, `${where}: loading must block clicks`);
        assert.equal(buttonState.after.ariaDisabled, 'false');
        assert.equal(buttonState.after.ariaBusy, 'false');
        assert.equal(buttonState.after.hostActive, true, `${where}: focus must survive loading flips`);
        assert.equal(buttonState.after.shadowActive, true);
        assert.equal(buttonState.clicksAfter, 1, `${where}: click works again after loading`);
        assert.ok(buttonState.ring.includes('0px 0px 0px 4px'), `${where}: ring must remain (${buttonState.ring})`);

        // 2. fx-select: empty-string option is a real option.
        const selectState = await page.evaluate(() => {
          const sel = document.createElement('fx-select');
          sel.setAttribute('label', 'Filter');
          sel.options = [
            { value: 'upcoming', label: 'Upcoming' },
            { value: '', label: 'No Item' },
          ];
          sel.value = 'upcoming';
          document.getElementById('lab').append(sel);

          window.__selectChanges = [];
          sel.addEventListener('fx-change', (event) => window.__selectChanges.push(event.detail));
          sel.show();

          const list = sel.shadowRoot.querySelector('.listbox');
          const emptyOption = [...list.querySelectorAll('.option')].find(
            (node) => node.dataset.value === '',
          );
          return {
            initial: sel.shadowRoot.querySelector('.readout').textContent,
            emptyLabel: emptyOption?.textContent ?? '',
            ariaSelectedBefore: emptyOption?.getAttribute('aria-selected') ?? null,
          };
        });
        assert.equal(selectState.initial, 'Upcoming', `${where}: initial readout`);
        assert.ok(selectState.emptyLabel.includes('No Item'));
        assert.equal(selectState.ariaSelectedBefore, 'false');

        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        const selectAfter = await page.evaluate(() => {
          const sel = document.querySelector('fx-select');
          const readout = sel.shadowRoot.querySelector('.readout');
          const list = sel.shadowRoot.querySelector('.listbox');
          const emptyOption = [...list.querySelectorAll('.option')].find(
            (node) => node.dataset.value === '',
          );
          return {
            value: sel.value,
            readout: readout.textContent,
            placeholder: readout.hasAttribute('data-placeholder'),
            ariaSelected: emptyOption?.getAttribute('aria-selected') ?? null,
            changes: window.__selectChanges,
          };
        });
        assert.equal(selectAfter.value, '', `${where}: empty option value must be ""`);
        assert.equal(selectAfter.readout, 'No Item', `${where}: empty option must render its label`);
        assert.equal(selectAfter.placeholder, false, `${where}: empty option is not a placeholder`);
        assert.equal(selectAfter.ariaSelected, 'true', `${where}: empty option must be aria-selected`);
        assert.equal(selectAfter.changes.length, 1, `${where}: empty option must emit fx-change`);
        assert.equal(selectAfter.changes[0].value, '', `${where}: fx-change detail value must be ""`);
        // Remove the select before the next section: its exit animation restores
        // focus to the trigger and must not race later focus assertions.
        await page.evaluate(() => document.querySelector('fx-select')?.remove());

        // 3. fx-tabs: manual activation + tablist label.
        const tabsState = await page.evaluate(() => {
          const tabs = document.createElement('fx-tabs');
          tabs.setAttribute('activation', 'manual');
          tabs.setAttribute('label', 'Report sections');
          tabs.setAttribute('items', JSON.stringify([
            { value: 'one', label: 'One' },
            { value: 'two', label: 'Two' },
            { value: 'three', label: 'Three' },
          ]));
          document.getElementById('lab').append(tabs);
          const changes = [];
          tabs.addEventListener('fx-change', (event) => changes.push(event.detail));
          window.__manualTabs = { tabs, changes };

          const list = tabs.shadowRoot.querySelector('[role="tablist"]');
          const buttons = [...tabs.shadowRoot.querySelectorAll('.tab')];
          buttons[0].focus();
          return {
            ariaLabel: list.getAttribute('aria-label'),
            hostTitle: tabs.getAttribute('title'),
            value: tabs.value,
            tabIndexes: buttons.map((b) => b.tabIndex),
          };
        });
        assert.equal(tabsState.ariaLabel, 'Report sections', `${where}: tablist aria-label`);
        assert.equal(tabsState.hostTitle, null, `${where}: fx-tabs must not set title=`);
        assert.equal(tabsState.value, 'one');

        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(250);
        const tabsFocused = await page.evaluate(() => {
          const { tabs } = window.__manualTabs;
          const buttons = [...tabs.shadowRoot.querySelectorAll('.tab')];
          const focused = tabs.shadowRoot.activeElement;
          return {
            value: tabs.value,
            changes: window.__manualTabs.changes.length,
            focusedIndex: buttons.findIndex((b) => b === focused),
            focusedClass: focused?.className ?? 'none',
            documentActive: document.activeElement?.tagName ?? 'none',
            tabIndexes: buttons.map((b) => b.tabIndex),
            focusVisible: focused?.matches(':focus-visible') ?? false,
            ring: focused ? getComputedStyle(focused).boxShadow : '',
          };
        });
        assert.equal(tabsFocused.value, 'one', `${where}: manual arrow must not change value`);
        assert.equal(tabsFocused.changes, 0, `${where}: manual arrow must not emit fx-change`);
        assert.equal(
          tabsFocused.focusedIndex,
          1,
          `${where}: focus must move to the next tab (shadow=${tabsFocused.focusedClass}, doc=${tabsFocused.documentActive})`,
        );
        assert.deepEqual(tabsFocused.tabIndexes, [-1, 0, -1], `${where}: roving tabindex follows focus`);
        assert.equal(tabsFocused.focusVisible, true);
        assert.ok(
          tabsFocused.ring.includes('0px 0px 0px 4px'),
          `${where}: manual focus must keep var(--fx-ring) (${tabsFocused.ring})`,
        );

        await page.keyboard.press('ArrowLeft');
        const tabsBack = await page.evaluate(() => {
          const { tabs } = window.__manualTabs;
          return {
            value: tabs.value,
            focusedIndex: [...tabs.shadowRoot.querySelectorAll('.tab')].findIndex(
              (b) => b === tabs.shadowRoot.activeElement,
            ),
          };
        });
        assert.equal(tabsBack.focusedIndex, 0, `${where}: ArrowLeft moves focus back`);
        assert.equal(tabsBack.value, 'one');

        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Enter');
        const tabsSelected = await page.evaluate(() => {
          const { tabs } = window.__manualTabs;
          return {
            value: tabs.value,
            changes: window.__manualTabs.changes,
            selected: [...tabs.shadowRoot.querySelectorAll('.tab')].map((b) =>
              b.getAttribute('aria-selected'),
            ),
          };
        });
        assert.equal(tabsSelected.value, 'two', `${where}: Enter commits manual selection`);
        assert.equal(tabsSelected.changes.length, 1, `${where}: Enter emits one fx-change`);
        assert.equal(tabsSelected.changes[0].value, 'two');
        assert.deepEqual(tabsSelected.selected, ['false', 'true', 'false']);

        await page.evaluate(() => window.__manualTabs.tabs.shadowRoot.querySelectorAll('.tab')[2].focus());
        await page.keyboard.press('Space');
        const tabsSpace = await page.evaluate(() => window.__manualTabs.tabs.value);
        assert.equal(tabsSpace, 'three', `${where}: Space commits manual selection`);

        // 4. fx-combobox: live options property (no attribute).
        const combo = await page.evaluate(() => {
          const box = document.createElement('fx-combobox');
          box.setAttribute('label', 'Assignee');
          const selected = [];
          box.addEventListener('fx-change', (event) => selected.push(event.detail));
          document.getElementById('lab').append(box);
          box.options = [
            { value: 'ada', label: 'Ada Lovelace' },
            { value: 'grace', label: 'Grace Hopper' },
            { value: 'linus', label: 'Linus Torvalds' },
          ];
          window.__combo = { box, selected };
          const input = box.shadowRoot.querySelector('.input');
          input.focus();
          return {
            attr: box.getAttribute('options'),
            getterLength: box.options.length,
            getterLabel: box.options[1].label,
            menuOptions: box.shadowRoot.querySelectorAll('.menu .option').length,
          };
        });
        assert.equal(combo.attr, null, `${where}: options property must not require the attribute`);
        assert.equal(combo.getterLength, 3);
        assert.equal(combo.getterLabel, 'Grace Hopper');
        assert.ok(combo.menuOptions >= 3, `${where}: property assignment must render options`);

        await page.keyboard.press('Enter');
        const comboAfter = await page.evaluate(() => {
          const { box, selected } = window.__combo;
          return {
            value: box.value,
            input: box.shadowRoot.querySelector('.input').value,
            events: selected.length,
            options: box.options.map((o) => o.value),
          };
        });
        assert.equal(comboAfter.value, 'ada', `${where}: keyboard selects first combobox option`);
        assert.equal(comboAfter.input, 'Ada Lovelace');
        assert.equal(comboAfter.events, 1);
        assert.deepEqual(comboAfter.options, ['ada', 'grace', 'linus']);

        // 5. fx-list-item: slotted actions never nest inside the interactive row.
        const list = await page.evaluate(() => {
          const lab = document.getElementById('lab');
          const before = document.createElement('button');
          before.id = 'list-anchor';
          before.textContent = 'Before row';
          lab.append(before);

          const row = document.createElement('fx-list-item');
          row.setAttribute('interactive', '');
          row.setAttribute('heading', 'Annual Gala');
          row.setAttribute('value', 'gala');
          let rowEvents = 0;
          let actionClicks = 0;
          row.addEventListener('fx-select', () => {
            rowEvents += 1;
          });

          const action = document.createElement('fx-icon-button');
          action.setAttribute('label', 'Share');
          action.setAttribute('size', 'lg');
          const actionIcon = document.createElement('fx-icon');
          actionIcon.setAttribute('name', 'share');
          action.append(actionIcon);
          action.slot = 'actions';
          action.addEventListener('click', () => {
            actionClicks += 1;
          });
          row.append(action);
          lab.append(row);
          window.__list = { row, action, getRowEvents: () => rowEvents, getActionClicks: () => actionClicks };

          const rowEl = row.shadowRoot.querySelector('.row');
          const trailing = row.shadowRoot.querySelector('.trailing');
          return {
            rowContainsAction: rowEl.contains(action),
            rowButtonCount: rowEl.querySelectorAll('button').length,
            rowFxIconButtons: rowEl.querySelectorAll('fx-icon-button').length,
            split: row.shadowRoot.querySelector('.item').hasAttribute('data-split'),
            trailingSibling: trailing.parentElement === row.shadowRoot.querySelector('.item'),
          };
        });
        assert.equal(list.rowContainsAction, false, `${where}: action must be outside the row region`);
        assert.equal(list.rowButtonCount, 0, `${where}: zero nested buttons`);
        assert.equal(list.rowFxIconButtons, 0, `${where}: zero nested interactive actions`);
        assert.equal(list.split, true);
        assert.equal(list.trailingSibling, true);

        await page.evaluate(() => {
          const { action } = window.__list;
          action.shadowRoot.querySelector('button').click();
        });
        const listClicks = await page.evaluate(() => ({
          row: window.__list.getRowEvents(),
          action: window.__list.getActionClicks(),
        }));
        assert.equal(listClicks.row, 0, `${where}: action click must not trigger the row`);
        assert.equal(listClicks.action, 1, `${where}: action click must reach the action`);

        await page.evaluate(() => document.getElementById('list-anchor').focus());
        await page.keyboard.press('Tab');
        const rowFocus = await page.evaluate(() => {
          const { row } = window.__list;
          const rowEl = row.shadowRoot.querySelector('.row');
          return {
            focused: row.shadowRoot.activeElement === rowEl,
            focusVisible: rowEl.matches(':focus-visible'),
            shadow: getComputedStyle(rowEl).boxShadow,
          };
        });
        assert.equal(rowFocus.focused, true, `${where}: Tab must focus the row`);
        assert.equal(rowFocus.focusVisible, true);
        assert.ok(rowFocus.shadow.includes('0px 0px 0px 4px'), `${where}: row ring (${rowFocus.shadow})`);

        await page.keyboard.press('Tab');
        await page.waitForTimeout(400);
        const actionFocus = await page.evaluate(() => {
          const { action } = window.__list;
          const inner = action.shadowRoot.querySelector('button');
          return {
            host: document.activeElement === action,
            activeTag: document.activeElement?.tagName ?? '',
            activeId: document.activeElement?.id ?? '',
            inner: action.shadowRoot.activeElement === inner,
            focusVisible: inner.matches(':focus-visible'),
            shadow: getComputedStyle(inner).boxShadow,
          };
        });
        assert.equal(
          actionFocus.host,
          true,
          `${where}: Tab must reach the action button (active=${actionFocus.activeTag}#${actionFocus.activeId})`,
        );
        assert.equal(actionFocus.inner, true);
        assert.equal(actionFocus.focusVisible, true);
        assert.ok(actionFocus.shadow.includes('0px 0px 0px 4px'), `${where}: action ring (${actionFocus.shadow})`);

        // 6. fx-checkbox: description prop + slot wiring to aria-describedby.
        const checkbox = await page.evaluate(() => {
          const lab = document.getElementById('lab');
          const box = document.createElement('fx-checkbox');
          box.setAttribute('label', 'Email digest');
          box.setAttribute('description', 'One summary each weekday morning.');
          lab.append(box);

          const control = box.shadowRoot.querySelector('.control');
          const describedBy = control.getAttribute('aria-describedby');
          const describedEl = describedBy ? box.shadowRoot.getElementById(describedBy) : null;
          const descriptionText = describedEl?.textContent?.trim() ?? '';
          const descriptionHidden = describedEl?.hidden ?? true;

          const slotted = document.createElement('fx-checkbox');
          slotted.setAttribute('label', 'Slotted');
          const extra = document.createElement('span');
          extra.slot = 'description';
          extra.textContent = 'Slotted helper text';
          slotted.append(extra);
          lab.append(slotted);
          const slotControl = slotted.shadowRoot.querySelector('.control');
          const slotDescribedBy = slotControl.getAttribute('aria-describedby');
          const slotEl = slotDescribedBy ? slotted.shadowRoot.getElementById(slotDescribedBy) : null;

          control.setAttribute('aria-describedby', 'existing-error-id');
          box.setAttribute('description', 'Updated summary text.');
          const mergedIds = (control.getAttribute('aria-describedby') ?? '').split(/\s+/);

          return {
            describedBy,
            text: descriptionText,
            hidden: descriptionHidden,
            slotDescribedBy,
            slotHidden: slotEl?.hidden ?? true,
            slotText: [...(slotEl?.querySelector('slot')?.assignedNodes({ flatten: true }) ?? [])]
              .map((n) => n.textContent ?? '')
              .join('')
              .trim(),
            mergedIds,
          };
        });
        assert.ok(checkbox.describedBy, `${where}: checkbox must set aria-describedby`);
        assert.ok(checkbox.text.includes('One summary each weekday morning.'), `${where}: description text`);
        assert.equal(checkbox.hidden, false);
        assert.ok(checkbox.slotDescribedBy, `${where}: slotted description must wire aria-describedby`);
        assert.equal(checkbox.slotHidden, false);
        assert.equal(checkbox.slotText, 'Slotted helper text');
        assert.ok(
          checkbox.mergedIds.includes('existing-error-id'),
          `${where}: existing aria-describedby IDs must be preserved`,
        );
        assert.ok(
          checkbox.mergedIds.length >= 2,
          `${where}: description ID must be combined with the error ID`,
        );

        // 7. fx-empty-state: icon suppression + icon-library forwarding.
        const empty = await page.evaluate(() => {
          const lab = document.getElementById('lab');
          const none = document.createElement('fx-empty-state');
          none.setAttribute('icon', 'none');
          none.setAttribute('heading', 'No projects');
          lab.append(none);

          const blank = document.createElement('fx-empty-state');
          blank.setAttribute('icon', '');
          blank.setAttribute('heading', 'No results');
          lab.append(blank);

          const omitted = document.createElement('fx-empty-state');
          omitted.setAttribute('heading', 'Nothing assigned');
          lab.append(omitted);

          const library = document.createElement('fx-empty-state');
          library.setAttribute('icon', 'bolt');
          library.setAttribute('icon-library', 'zynra');
          library.setAttribute('heading', 'Library icon');
          lab.append(library);

          const data = (host) => ({
            icons: host.shadowRoot.querySelectorAll('fx-icon').length,
            visualHidden: host.shadowRoot.querySelector('.visual').hidden,
            gap: getComputedStyle(host.shadowRoot.querySelector('.visual')).display,
          });
          const glyph = library.shadowRoot.querySelector('fx-icon');
          return {
            none: data(none),
            blank: data(blank),
            omitted: data(omitted),
            library: data(library),
            forwarded: glyph?.getAttribute('library') ?? null,
            iconName: glyph?.getAttribute('name') ?? null,
          };
        });
        assert.equal(empty.none.icons, 0, `${where}: icon="none" must render zero fx-icon`);
        assert.equal(empty.none.visualHidden, true);
        assert.equal(empty.none.gap, 'none', `${where}: suppressed icon must leave zero gap`);
        assert.equal(empty.blank.icons, 0, `${where}: icon="" must render zero fx-icon`);
        assert.equal(empty.blank.visualHidden, true);
        assert.equal(empty.omitted.icons, 0, `${where}: omitted icon must not force sparkles`);
        assert.equal(empty.omitted.visualHidden, true);
        assert.equal(empty.library.icons, 1);
        assert.equal(empty.forwarded, 'zynra', `${where}: icon-library must forward`);
        assert.equal(empty.iconName, 'bolt');

        // 8. fx-badge: all six tones meet >= 4.5:1 in Light and Dark.
        const badge = await page.evaluate(() => {
          const tones = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'];
          const lab = document.getElementById('lab');
          const canvas = document.createElement('canvas');
          canvas.width = 1;
          canvas.height = 1;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          const rgb = (value) => {
            ctx.clearRect(0, 0, 1, 1);
            ctx.fillStyle = value;
            ctx.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
            return [r, g, b, a / 255];
          };
          const over = (fg, bg) => [0, 1, 2].map((i) => Math.round(fg[i] * fg[3] + bg[i] * (1 - fg[3])));
          const lin = (c) => {
            const v = c / 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
          };
          const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
          const ratio = (fg, bg) => {
            const l1 = lum(fg);
            const l2 = lum(bg);
            return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          };

          const results = {};
          for (const tone of tones) {
            const badge = document.createElement('fx-badge');
            badge.setAttribute('tone', tone);
            badge.textContent = 'Label';
            lab.append(badge);
            const el = badge.shadowRoot.querySelector('.badge');
            const style = getComputedStyle(el);
            const fg = rgb(style.color);
            const bg = rgb(style.backgroundColor);
            const solidFg = fg[3] < 1 ? over(fg, bg) : fg;
            results[tone] = {
              color: style.color,
              background: style.backgroundColor,
              ratio: Number(ratio(solidFg, bg).toFixed(2)),
            };
          }
          return results;
        });
        for (const [tone, result] of Object.entries(badge)) {
          assert.ok(
            result.ratio >= 4.5,
            `${where}: fx-badge tone=${tone} contrast ${result.ratio}:1 must be >= 4.5:1`,
          );
        }

        assert.deepEqual(consoleErrors, [], `${where}: expected zero console errors`);
        assert.deepEqual(pageErrors, [], `${where}: expected zero page errors`);
      }
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
