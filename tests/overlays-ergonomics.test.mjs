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
<html data-theme="dark">
<head>
  <meta charset="utf-8" />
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

test('v1.4.4 overlay ergonomics, warning toast, and stat-card value-prefix in real Chromium', async () => {
  const executablePath = findBrowserExecutable();
  assert.ok(executablePath, 'Expected a Chromium/Chrome executable for Playwright tests');

  const { server, port } = await startDistServer();
  const browser = await chromium.launch({ executablePath, headless: true });

  try {
    const page = await browser.newPage();
    page.on('pageerror', (err) => {
      console.error('[browser pageerror]', err);
    });
    await page.goto(`http://127.0.0.1:${port}/test.html`);
    await page.waitForFunction(() => window.__masonReady === true, null, { timeout: 10000 });

    // 1. heading= on fx-dialog, fx-drawer, fx-alert, fx-empty-state + title= fallback
    const headingRes = await page.evaluate(() => {
      const tags = ['fx-dialog', 'fx-drawer', 'fx-alert', 'fx-empty-state'];
      return tags.map((tag) => {
        const el = document.createElement(tag);
        el.setAttribute('heading', `Heading ${tag}`);
        document.body.append(el);
        const renderedHeading = el.shadowRoot?.querySelector('.title')?.textContent ?? '';
        const hostTitleAttr = el.getAttribute('title');
        const propHeading = el.heading;

        el.heading = `Prop ${tag}`;
        const propUpdated = el.shadowRoot?.querySelector('.title')?.textContent ?? '';

        const fallback = document.createElement(tag);
        fallback.setAttribute('title', `Fallback ${tag}`);
        document.body.append(fallback);
        const fallbackRendered = fallback.shadowRoot?.querySelector('.title')?.textContent ?? '';

        el.remove();
        fallback.remove();
        return { tag, renderedHeading, hostTitleAttr, propHeading, propUpdated, fallbackRendered };
      });
    });

    for (const item of headingRes) {
      assert.equal(item.renderedHeading, `Heading ${item.tag}`);
      assert.equal(item.hostTitleAttr, null, `${item.tag} must not set host title attribute`);
      assert.equal(item.propHeading, `Heading ${item.tag}`);
      assert.equal(item.propUpdated, `Prop ${item.tag}`);
      assert.equal(item.fallbackRendered, `Fallback ${item.tag}`);
    }

    // 2. Cancelable fx-request-close, nested defaultPrevented Escape, programmatic close, and shadow focus return on fx-dialog & fx-drawer
    const overlayRes = await page.evaluate(async () => {
      const results = {};

      for (const tag of ['fx-dialog', 'fx-drawer']) {
        const host = document.createElement('div');
        const shadow = host.attachShadow({ mode: 'open' });
        const trigger = document.createElement('button');
        trigger.textContent = 'Open';
        shadow.append(trigger);
        document.body.append(host);
        trigger.focus();

        const overlay = document.createElement(tag);
        overlay.setAttribute('heading', 'Dirty Form');
        const nestedInput = document.createElement('input');
        nestedInput.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') e.preventDefault();
        });
        overlay.append(nestedInput);
        document.body.append(overlay);

        overlay.show();
        await new Promise((r) => setTimeout(r, 30));

        // Nested defaultPrevented Escape must NOT dispatch fx-request-close or close the overlay
        let reqCount = 0;
        const blockHandler = (e) => {
          reqCount += 1;
          e.preventDefault();
        };
        overlay.addEventListener('fx-request-close', blockHandler);

        nestedInput.focus();
        nestedInput.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }),
        );
        const afterNestedEscapeOpen = overlay.isOpen;
        const reqCountAfterNested = reqCount;

        // Close button with prevented fx-request-close must abort close
        const closeBtn = overlay.shadowRoot.querySelector('.close');
        closeBtn.dispatchEvent(new CustomEvent('fx-close', { bubbles: true, composed: true }));
        await new Promise((r) => setTimeout(r, 30));
        const afterPreventedCloseBtnOpen = overlay.isOpen;

        // Backdrop click with prevented fx-request-close must abort close
        const nativeDialog = overlay.shadowRoot.querySelector('.dialog');
        nativeDialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await new Promise((r) => setTimeout(r, 30));
        const afterPreventedBackdropOpen = overlay.isOpen;

        // Escape on dialog with prevented fx-request-close must abort close
        nativeDialog.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }),
        );
        await new Promise((r) => setTimeout(r, 30));
        const afterPreventedEscapeOpen = overlay.isOpen;

        // Remove preventDefault -> user Escape closes and restores shadow focus
        overlay.removeEventListener('fx-request-close', blockHandler);
        let closeReason = null;
        overlay.addEventListener('fx-request-close', (e) => {
          closeReason = e.detail?.reason;
        });

        const waitForClosed = () =>
          new Promise((resolve) => {
            if (!overlay.isOpen) {
              resolve(undefined);
              return;
            }
            const onClose = () => {
              overlay.removeEventListener('fx-close', onClose);
              resolve(undefined);
            };
            overlay.addEventListener('fx-close', onClose);
            setTimeout(() => {
              overlay.removeEventListener('fx-close', onClose);
              resolve(undefined);
            }, 1500);
          });

        const closedAllowed = waitForClosed();
        nativeDialog.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true }),
        );
        await closedAllowed;
        const afterAllowedEscapeOpen = overlay.isOpen;
        const restoredToTrigger = shadow.activeElement === trigger;

        // Programmatic close (el.open = false) bypasses fx-request-close even if listener prevents
        trigger.focus();
        overlay.addEventListener('fx-request-close', blockHandler);
        overlay.show();
        await new Promise((r) => setTimeout(r, 30));
        const beforeProgCount = reqCount;
        const closedProg = waitForClosed();
        overlay.open = false;
        await closedProg;
        const afterProgOpen = overlay.isOpen;
        const reqCountAfterProg = reqCount - beforeProgCount;

        overlay.remove();
        host.remove();
        results[tag] = {
          afterNestedEscapeOpen,
          reqCountAfterNested,
          afterPreventedCloseBtnOpen,
          afterPreventedBackdropOpen,
          afterPreventedEscapeOpen,
          afterAllowedEscapeOpen,
          closeReason,
          restoredToTrigger,
          afterProgOpen,
          reqCountAfterProg,
        };
      }

      return results;
    });

    for (const tag of ['fx-dialog', 'fx-drawer']) {
      const r = overlayRes[tag];
      assert.equal(r.afterNestedEscapeOpen, true, `${tag}: nested defaultPrevented Escape should not close`);
      assert.equal(r.reqCountAfterNested, 0, `${tag}: nested defaultPrevented Escape should not emit fx-request-close`);
      assert.equal(r.afterPreventedCloseBtnOpen, true, `${tag}: prevented close-button should abort close`);
      assert.equal(r.afterPreventedBackdropOpen, true, `${tag}: prevented backdrop should abort close`);
      assert.equal(r.afterPreventedEscapeOpen, true, `${tag}: prevented escape should abort close`);
      assert.equal(r.afterAllowedEscapeOpen, false, `${tag}: allowed escape should close`);
      assert.equal(r.closeReason, 'escape', `${tag}: expected reason escape`);
      assert.equal(r.restoredToTrigger, true, `${tag}: focus should return to shadow root trigger`);
      assert.equal(r.afterProgOpen, false, `${tag}: programmatic open = false should close`);
      assert.equal(r.reqCountAfterProg, 0, `${tag}: programmatic close should not emit fx-request-close`);
    }

    // 3. toast.show({ title: '...', variant: 'warning' })
    const toastRes = await page.evaluate(() => {
      const handle = window.__mason.toast.show({
        title: 'Rate limit approaching',
        description: '90% of quota used',
        variant: 'warning',
      });
      const stack = document.querySelector('fx-toast-stack[data-implicit]');
      const liveRegion = stack?.shadowRoot?.querySelector('[role="status"]');
      const inPoliteRegion = liveRegion ? liveRegion.contains(handle.element) : false;
      const variant = handle.element.dataset.variant;
      handle.dismiss();
      return { variant, inPoliteRegion };
    });
    assert.equal(toastRes.variant, 'warning');
    assert.equal(toastRes.inPoliteRegion, true);

    // 4. fx-stat-card value-prefix + prefix fallback
    const statRes = await page.evaluate(() => {
      const card = document.createElement('fx-stat-card');
      card.setAttribute('label', 'MRR');
      card.setAttribute('value', '4200');
      card.setAttribute('value-prefix', '$');
      document.body.append(card);
      const flowPrefix = card.shadowRoot?.querySelector('fx-number-flow')?.getAttribute('prefix');
      const propValuePrefix = card.valuePrefix;
      const hostPrefix = card.getAttribute('prefix');

      const fallback = document.createElement('fx-stat-card');
      fallback.setAttribute('label', 'ARR');
      fallback.setAttribute('value', '50400');
      fallback.setAttribute('prefix', '€');
      document.body.append(fallback);
      const fallbackFlowPrefix = fallback.shadowRoot?.querySelector('fx-number-flow')?.getAttribute('prefix');

      card.remove();
      fallback.remove();
      return { flowPrefix, propValuePrefix, hostPrefix, fallbackFlowPrefix };
    });
    assert.equal(statRes.flowPrefix, '$');
    assert.equal(statRes.propValuePrefix, '$');
    assert.equal(statRes.hostPrefix, null);
    assert.equal(statRes.fallbackFlowPrefix, '€');
  } finally {
    await browser.close();
    server.close();
  }
});
