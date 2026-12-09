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
      if (reqPath === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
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

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('v1.4.6 public source/manifest surface: nav actions, body slot, top-center toasts, close size, detents', () => {
  const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

  const nav = read('src/organisms/fx-bottom-nav.ts');
  assert.ok(nav.includes('kind?: BottomNavItemKind'));
  assert.ok(nav.includes('href?: string'));
  assert.ok(nav.includes('ariaLabel?: string'));
  assert.ok(nav.includes("new CustomEvent('fx-action'"));
  assert.ok(nav.includes('cancelable: true'));
  assert.ok(nav.includes('--fx-bottom-nav-label-size'));
  assert.ok(nav.includes('--fx-bottom-nav-label-weight'));
  assert.ok(nav.includes('--fx-bottom-nav-active-label-size'));
  assert.ok(nav.includes('--fx-bottom-nav-active-label-weight'));
  assert.ok(nav.includes("setAttribute('part', 'label')"));
  assert.ok(nav.includes(':focus-visible'));
  assert.ok(nav.includes('var(--fx-ring)'));
  assert.ok(nav.includes("window.getComputedStyle(this).direction === 'rtl'"));

  const sidebar = read('src/organisms/fx-sidebar.ts');
  assert.ok(sidebar.includes('<slot></slot>'));
  assert.ok(sidebar.includes('<slot name="header"></slot>'));
  assert.ok(sidebar.includes('<slot name="footer"></slot>'));
  assert.ok(sidebar.includes('data-empty'));

  const toast = read('src/molecules/fx-toast-stack.ts');
  assert.ok(toast.includes("'top-center'"));
  assert.ok(toast.includes("'bottom-center'"));
  assert.ok(toast.includes('--fx-toast-offset-top'));
  assert.ok(toast.includes('--fx-toast-offset-bottom'));
  assert.ok(toast.includes('--fx-toast-offset-inline'));
  assert.ok(toast.includes('safe-area-inset-top'));

  const close = read('src/atoms/fx-close-button.ts');
  assert.ok(close.includes('--fx-close-size'));
  assert.ok(close.includes('@media (pointer: coarse)'));
  assert.ok(close.includes('var(--fx-ring)'));
  assert.ok(close.includes('box-shadow: var(--fx-ring)'));

  const dialog = read('src/molecules/fx-dialog.ts');
  const drawer = read('src/molecules/fx-drawer.ts');
  for (const [name, src] of [['fx-dialog', dialog], ['fx-drawer', drawer]]) {
    assert.ok(src.includes('max-width: 480px'), `${name} needs a narrow-viewport 44px close target`);
    assert.ok(src.includes('--_size: 44px'), `${name} needs a 44px close fallback`);
  }

  assert.ok(drawer.includes('DETENT_KEYWORDS'));
  assert.ok(drawer.includes('half: 0.5'));
  assert.ok(drawer.includes('full: 0.92'));
  assert.ok(drawer.includes("new CustomEvent('fx-detent-change'"));
  assert.ok(drawer.includes("new CustomEvent('fx-request-close'"));
  assert.ok(drawer.includes('aria-label'));
  assert.ok(drawer.includes(':focus-visible'));
  assert.ok(drawer.includes('var(--fx-ring)'));

  const mobileDts = read('dist/entries/mobile.d.ts');
  assert.ok(mobileDts.includes('BottomNavItemKind'));
  assert.ok(mobileDts.includes('ToastPosition'));

  const cem = JSON.parse(read('dist/custom-elements.json'));
  const byTag = new Map(cem.modules.flatMap((m) => m.declarations ?? []).map((d) => [d.tagName, d]));

  const navDecl = byTag.get('fx-bottom-nav');
  assert.ok(navDecl.events.some((e) => e.name === 'fx-action'), 'manifest must include fx-action');
  assert.ok(navDecl.events.some((e) => e.name === 'fx-change'));
  const navItems = navDecl.attributes.find((a) => a.name === 'items');
  assert.ok(navItems?.description?.includes('kind'), 'items attribute must document kind');
  assert.ok(navDecl.cssProperties.some((p) => p.name === '--fx-bottom-nav-label-size'));

  const sidebarDecl = byTag.get('fx-sidebar');
  assert.ok(sidebarDecl.slots.some((s) => s.name === ''), 'manifest must document the default slot');
  assert.ok(sidebarDecl.slots.some((s) => s.name === 'header'));
  assert.ok(sidebarDecl.slots.some((s) => s.name === 'footer'));

  const toastDecl = byTag.get('fx-toast-stack');
  assert.ok(toastDecl.attributes.find((a) => a.name === 'position')?.description?.includes('top-center'));
  assert.ok(toastDecl.cssProperties.some((p) => p.name === '--fx-toast-offset-top'));

  const drawerDecl = byTag.get('fx-drawer');
  assert.ok(drawerDecl.attributes.find((a) => a.name === 'detents')?.description?.includes('half'));
  assert.ok(drawerDecl.attributes.find((a) => a.name === 'active-detent'));
  assert.ok(drawerDecl.events.some((e) => e.name === 'fx-detent-change'));
  assert.ok(drawerDecl.cssProperties.some((p) => p.name === '--fx-close-size'));

  const tokens = JSON.parse(read('dist/tokens.json'));
  assert.ok(tokens.componentTokens['--fx-close-size']);
  assert.ok(tokens.componentTokens['--fx-toast-offset-top']);
  assert.ok(tokens.componentTokens['--fx-bottom-nav-label-weight']);

  const llms = read('dist/llms.txt');
  assert.ok(llms.includes('fx-action'));
  assert.ok(llms.includes('top-center'));
  assert.ok(llms.includes('--fx-close-size'));
  assert.ok(llms.includes('detents="half,full"'));
  assert.ok(llms.includes('--fx-toast-offset-top'));
});

test('v1.4.6 mobile shell ergonomics in real Chromium (390x844)', async () => {
  const executablePath = findBrowserExecutable();
  assert.ok(executablePath, 'Expected a Chromium/Chrome executable for Playwright tests');

  const { server, port } = await startDistServer();
  const browser = await chromium.launch({ executablePath, headless: true });

  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    await page.goto(`http://127.0.0.1:${port}/test.html`);
    await page.waitForFunction(() => window.__masonReady === true, null, { timeout: 10000 });

    // ---------------------------------------------------------------- bottom nav
    await page.evaluate(() => {
      const nav = document.createElement('fx-bottom-nav');
      nav.setAttribute('value', 'home');
      nav.style.setProperty('--fx-bottom-nav-label-weight', '400');
      nav.style.setProperty('--fx-bottom-nav-active-label-weight', '700');
      nav.items = [
        { id: 'home', label: 'Home', icon: 'house', href: '#home' },
        { id: 'search', label: 'Search', icon: 'search', href: '#search' },
        { id: 'alerts', label: 'Alerts', icon: 'bell', href: '#alerts', badge: 3 },
        { id: 'profile', label: 'Profile', icon: 'user', href: '#profile' },
        {
          id: 'zoe',
          label: 'Zoe',
          icon: 'sparkles',
          kind: 'action',
          dot: true,
          ariaLabel: 'Zoe, ready to review',
        },
      ];
      window.__nav = nav;
      window.__navEvents = { action: [], change: [] };
      nav.addEventListener('fx-action', (e) => window.__navEvents.action.push(e.detail));
      nav.addEventListener('fx-change', (e) =>
        window.__navEvents.change.push({ detail: e.detail, cancelable: e.cancelable }),
      );
      document.body.append(nav);
    });

    const navShape = await page.evaluate(() => {
      const controls = [...window.__nav.shadowRoot.querySelectorAll('.item')];
      return {
        tags: controls.map((c) => c.tagName),
        hrefs: controls.map((c) => c.getAttribute('href')),
        ariaLabel: controls[4].getAttribute('aria-label'),
        dotVisible: !controls[4].querySelector('.dot').hidden,
        badgeVisible: !controls[2].querySelector('.badge').hidden,
        activeIndex: controls.findIndex((c) => c.getAttribute('aria-current') === 'page'),
      };
    });
    assert.deepEqual(navShape.tags, ['A', 'A', 'A', 'A', 'BUTTON']);
    assert.ok(navShape.hrefs.slice(0, 4).every((h) => typeof h === 'string' && h.length > 0));
    assert.equal(navShape.ariaLabel, 'Zoe, ready to review');
    assert.equal(navShape.dotVisible, true);
    assert.equal(navShape.badgeVisible, true);
    assert.equal(navShape.activeIndex, 0);

    // Roving focus: ArrowRight across all five items must not select or fire.
    await page.evaluate(() => {
      window.__nav.shadowRoot.querySelectorAll('.item')[0].focus();
    });
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight']) {
      await page.keyboard.press(key);
    }
    let roving = await page.evaluate(() => {
      const nav = window.__nav;
      const controls = [...nav.shadowRoot.querySelectorAll('.item')];
      return {
        activeElementIndex: controls.indexOf(nav.shadowRoot.activeElement),
        value: nav.value,
        tabbable: controls.map((c) => c.tabIndex),
        actions: window.__navEvents.action.length,
        changes: window.__navEvents.change.length,
      };
    });
    assert.equal(roving.activeElementIndex, 4);
    assert.equal(roving.value, 'home', 'ArrowRight must not change value');
    assert.equal(roving.actions, 0, 'ArrowRight must not fire fx-action');
    assert.equal(roving.changes, 0, 'ArrowRight must not fire fx-change');
    assert.deepEqual(roving.tabbable, [-1, -1, -1, -1, 0]);

    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowLeft');
    roving = await page.evaluate(() => {
      const nav = window.__nav;
      const controls = [...nav.shadowRoot.querySelectorAll('.item')];
      return { index: controls.indexOf(nav.shadowRoot.activeElement), value: nav.value };
    });
    assert.equal(roving.index, 4, 'ArrowLeft wraps to the last item');
    assert.equal(roving.value, 'home');
    await page.keyboard.press('End');
    const endIndex = await page.evaluate(() => {
      const nav = window.__nav;
      return [...nav.shadowRoot.querySelectorAll('.item')].indexOf(nav.shadowRoot.activeElement);
    });
    assert.equal(endIndex, 4);

    // Enter on the focused action item fires fx-action, keeps value + active route.
    await page.keyboard.press('Enter');
    await wait(60);
    const afterEnter = await page.evaluate(() => {
      const nav = window.__nav;
      const controls = [...nav.shadowRoot.querySelectorAll('.item')];
      return {
        value: nav.value,
        actions: window.__navEvents.action.length,
        actionDetail: window.__navEvents.action[0],
        changes: window.__navEvents.change.length,
        activeIndex: controls.findIndex((c) => c.getAttribute('aria-current') === 'page'),
      };
    });
    assert.equal(afterEnter.value, 'home');
    assert.equal(afterEnter.actions, 1);
    assert.equal(afterEnter.actionDetail.id, 'zoe');
    assert.equal(afterEnter.actionDetail.value, 'zoe');
    assert.equal(afterEnter.changes, 0);
    assert.equal(afterEnter.activeIndex, 0);

    // Enter on a nav button activates it.
    await page.evaluate(() => window.__nav.shadowRoot.querySelectorAll('.item')[1].focus());
    await page.keyboard.press('Enter');
    await wait(60);
    const afterNavEnter = await page.evaluate(() => ({
      value: window.__nav.value,
      change: window.__navEvents.change.at(-1)?.detail?.value,
      activeIndex: [...window.__nav.shadowRoot.querySelectorAll('.item')].findIndex(
        (c) => c.getAttribute('aria-current') === 'page',
      ),
    }));
    assert.equal(afterNavEnter.value, 'search');
    assert.equal(afterNavEnter.change, 'search');
    assert.equal(afterNavEnter.activeIndex, 1);

    // Space on an anchor activates it (routing through the click handler).
    await page.evaluate(() => window.__nav.shadowRoot.querySelectorAll('.item')[2].focus());
    const spaceResult = await page.evaluate(() => {
      const nav = window.__nav;
      const link = nav.shadowRoot.querySelectorAll('.item')[2];
      let detail = null;
      let cancelable = null;
      let defaultPrevented = null;
      const stop = (e) => {
        detail = e.detail;
        cancelable = e.cancelable;
        e.preventDefault();
      };
      nav.addEventListener('fx-change', stop, { once: true });
      const ev = new KeyboardEvent('keydown', {
        key: ' ',
        bubbles: true,
        composed: true,
        cancelable: true,
      });
      link.dispatchEvent(ev);
      defaultPrevented = ev.defaultPrevented;
      return { detail, cancelable, defaultPrevented, tag: link.tagName };
    });
    assert.equal(spaceResult.tag, 'A');
    assert.equal(spaceResult.detail.value, 'alerts');
    assert.equal(spaceResult.cancelable, true);
    assert.equal(spaceResult.defaultPrevented, true, 'Space on an anchor must prevent scroll');

    // Plain primary click on a link dispatches a cancelable fx-change; a
    // preventDefault() keeps the browser from navigating.
    const linkClick = await page.evaluate(() => {
      const nav = window.__nav;
      const link = nav.shadowRoot.querySelectorAll('.item')[2];
      let cancelable = null;
      const stop = (e) => {
        cancelable = e.cancelable;
        e.preventDefault();
      };
      nav.addEventListener('fx-change', stop, { once: true });
      const ev = new MouseEvent('click', {
        bubbles: true,
        composed: true,
        cancelable: true,
        button: 0,
      });
      link.dispatchEvent(ev);
      return { cancelable, defaultPrevented: ev.defaultPrevented };
    });
    assert.equal(linkClick.cancelable, true);
    assert.equal(linkClick.defaultPrevented, true);

    // Independent label tokens compute distinctly on inactive vs. active.
    const labels = await page.evaluate(() => {
      const nav = window.__nav;
      const controls = [...nav.shadowRoot.querySelectorAll('.item')];
      const active = controls.find((c) => c.getAttribute('aria-current') === 'page');
      const inactive = controls.find((c) => !c.getAttribute('aria-current') && c.dataset.kind === 'nav');
      return {
        activeWeight: getComputedStyle(active.querySelector('.label')).fontWeight,
        inactiveWeight: getComputedStyle(inactive.querySelector('.label')).fontWeight,
        part: active.querySelector('.label').getAttribute('part'),
      };
    });
    assert.equal(labels.activeWeight, '700');
    assert.equal(labels.inactiveWeight, '400');
    assert.equal(labels.part, 'label');

    // Keyboard focus draws the --fx-ring.
    await page.evaluate(() => {
      const btn = document.createElement('button');
      btn.id = 'before-nav';
      btn.textContent = 'before';
      document.body.prepend(btn);
      btn.focus();
    });
    await page.keyboard.press('Tab');
    const ring = await page.evaluate(() => {
      const nav = window.__nav;
      const focused = nav.shadowRoot.activeElement;
      return {
        focused: focused?.classList.contains('item') ?? false,
        boxShadow: focused ? getComputedStyle(focused).boxShadow : '',
      };
    });
    assert.equal(ring.focused, true, 'Tab must enter the roving item');
    assert.notEqual(ring.boxShadow, 'none', 'focused item must draw var(--fx-ring)');

    // ---------------------------------------------------------------- sidebar
    const sidebarRes = await page.evaluate(() => {
      const sidebar = document.createElement('fx-sidebar');
      const header = document.createElement('div');
      header.setAttribute('slot', 'header');
      header.textContent = 'Workspace';
      const body = document.createElement('button');
      body.id = 'sidebar-body-btn';
      body.textContent = 'Slotted body';
      const footer = document.createElement('div');
      footer.setAttribute('slot', 'footer');
      footer.textContent = 'Account';
      sidebar.append(header, body, footer);
      document.body.append(sidebar);

      const sr = sidebar.shadowRoot;
      const defaultSlot = sr.querySelector('slot:not([name])');
      const bodyWrap = sr.querySelector('.body');
      const nav = sr.querySelector('.nav');
      const bodyRect = body.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      return {
        hasHeader: !!sr.querySelector('slot[name="header"]'),
        hasFooter: !!sr.querySelector('slot[name="footer"]'),
        defaultSlotInsideNav: !!defaultSlot && nav.contains(defaultSlot),
        assigned: defaultSlot?.assignedNodes().length ?? 0,
        bodyPadding: getComputedStyle(bodyWrap).paddingLeft,
        listEmpty: sr.querySelector('.list').hasAttribute('data-empty'),
        bodyInsideNav: bodyRect.top >= navRect.top - 1 && bodyRect.bottom <= navRect.bottom + 1,
      };
    });
    assert.equal(sidebarRes.hasHeader, true);
    assert.equal(sidebarRes.hasFooter, true);
    assert.equal(sidebarRes.defaultSlotInsideNav, true);
    assert.equal(sidebarRes.assigned, 1);
    assert.equal(sidebarRes.bodyPadding, '4px');
    assert.equal(sidebarRes.listEmpty, true);
    assert.equal(sidebarRes.bodyInsideNav, true);

    const sidebarBoth = await page.evaluate(() => {
      const sidebar = document.querySelector('fx-sidebar');
      sidebar.setAttribute(
        'items',
        JSON.stringify([{ id: 'inbox', label: 'Inbox', icon: 'inbox' }]),
      );
      const sr = sidebar.shadowRoot;
      const list = sr.querySelector('.list');
      const bodySlot = sr.querySelector('slot:not([name])');
      return {
        listEmpty: list.hasAttribute('data-empty'),
        listRows: list.querySelectorAll('li').length,
        slotted: bodySlot.assignedNodes().length,
        bodyAfterList:
          sr.querySelector('.body').getBoundingClientRect().top >=
          list.getBoundingClientRect().bottom - 1,
      };
    });
    assert.equal(sidebarBoth.listEmpty, false);
    assert.equal(sidebarBoth.listRows, 1);
    assert.equal(sidebarBoth.slotted, 1);
    assert.equal(sidebarBoth.bodyAfterList, true);

    // ---------------------------------------------------------------- toast
    const toastRes = await page.evaluate(async () => {
      const stack = document.createElement('fx-toast-stack');
      stack.setAttribute('position', 'top-center');
      stack.style.setProperty('--fx-toast-offset-top', '64px');
      document.body.append(stack);
      const handle = stack.show({ title: 'Saved', variant: 'warning' });
      await new Promise((r) => setTimeout(r, 900));
      const rect = handle.element.getBoundingClientRect();
      return {
        top: rect.top,
        center: rect.left + rect.width / 2,
        viewportCenter: window.innerWidth / 2,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        variant: handle.element.dataset.variant,
        position: stack.getAttribute('position'),
      };
    });
    assert.ok(toastRes.top >= 64, `top-center toast must honor --fx-toast-offset-top (got ${toastRes.top})`);
    assert.ok(Math.abs(toastRes.center - toastRes.viewportCenter) < 1.5, 'toast must center horizontally');
    assert.ok(toastRes.scrollWidth <= toastRes.innerWidth, 'top-center toast must not cause horizontal overflow');
    assert.equal(toastRes.variant, 'warning');
    assert.equal(toastRes.position, 'top-center');

    const toastDefault = await page.evaluate(() => {
      const stack = document.createElement('fx-toast-stack');
      document.body.append(stack);
      return stack.getAttribute('position');
    });
    assert.equal(toastDefault, 'bottom-right', 'unknown/omitted position keeps the legacy default');

    // ---------------------------------------------------------------- close size
    const closeRes = await page.evaluate(async () => {
      // offsetWidth/Height report the laid-out size, ignoring the dialog's
      // entrance scale transform.
      const plainBtn = document.createElement('fx-close-button');
      document.body.append(plainBtn);
      const plain = plainBtn.shadowRoot.querySelector('.button');

      const overrideBtn = document.createElement('fx-close-button');
      overrideBtn.style.setProperty('--fx-close-size', '40px');
      document.body.append(overrideBtn);
      const override = overrideBtn.shadowRoot.querySelector('.button');

      const dialog = document.createElement('fx-dialog');
      dialog.setAttribute('heading', 'Close size');
      dialog.style.setProperty('--fx-close-size', '44px');
      document.body.append(dialog);
      dialog.show();
      await new Promise((r) => setTimeout(r, 80));
      const closeEl = dialog.shadowRoot.querySelector('.close');
      const dialogBtn = closeEl.shadowRoot.querySelector('.button');
      const dialogSize = { w: dialogBtn.offsetWidth, h: dialogBtn.offsetHeight };
      dialog.open = false;
      await new Promise((r) => setTimeout(r, 300));

      return {
        plain: { w: plain.offsetWidth, h: plain.offsetHeight },
        override: { w: override.offsetWidth, h: override.offsetHeight },
        dialog: dialogSize,
      };
    });
    assert.ok(closeRes.plain.w >= 32 && closeRes.plain.h >= 32, 'default close target must be >= 32px');
    assert.equal(closeRes.override.w, 40);
    assert.equal(closeRes.override.h, 40);
    assert.equal(closeRes.dialog.w, 44);
    assert.equal(closeRes.dialog.h, 44);

    // ---------------------------------------------------------------- drawer detents
    const drawerInfo = await page.evaluate(async () => {
      const drawer = document.createElement('fx-drawer');
      drawer.setAttribute('side', 'bottom');
      drawer.setAttribute('detents', 'half,full');
      drawer.setAttribute('active-detent', '0');
      drawer.setAttribute('heading', 'Zoe');
      const scroller = document.createElement('div');
      for (let i = 0; i < 80; i += 1) {
        const p = document.createElement('p');
        p.textContent = `Message ${i} — a long assistant transcript line that wraps cleanly.`;
        scroller.append(p);
      }
      drawer.append(scroller);
      window.__drawer = drawer;
      window.__detents = [];
      drawer.addEventListener('fx-detent-change', (e) => window.__detents.push(e.detail));
      document.body.append(drawer);
      drawer.show();
      await new Promise((r) => setTimeout(r, 800));

      const sr = drawer.shadowRoot;
      const panel = sr.querySelector('.panel');
      const body = sr.querySelector('.body');
      const handle = sr.querySelector('.handle');
      body.scrollTop = 120;
      return {
        height: panel.getBoundingClientRect().height,
        bodyScrollHeight: body.scrollHeight,
        bodyClientHeight: body.clientHeight,
        bodyScrollTop: body.scrollTop,
        horizontalOverflow: document.documentElement.scrollWidth - window.innerWidth,
        handleRole: handle.getAttribute('role'),
        handleTabIndex: handle.tabIndex,
        handleLabel: handle.getAttribute('aria-label'),
        handleValueNow: handle.getAttribute('aria-valuenow'),
        handleBox: handle.getBoundingClientRect().toJSON(),
        activeDetent: drawer.getAttribute('active-detent'),
        viewportHeight: window.innerHeight,
      };
    });
    assert.ok(Math.abs(drawerInfo.height - 422) <= 3, `half detent should be ~422px (got ${drawerInfo.height})`);
    assert.ok(drawerInfo.bodyScrollHeight > drawerInfo.bodyClientHeight, 'body must scroll at half detent');
    assert.ok(drawerInfo.bodyScrollTop > 0, 'body scrollTop must move independently of drag');
    assert.ok(drawerInfo.horizontalOverflow <= 0, 'drawer must not overflow horizontally at 390px');
    assert.equal(drawerInfo.handleRole, 'slider');
    assert.equal(drawerInfo.handleTabIndex, 0);
    assert.equal(drawerInfo.handleLabel, 'Resize drawer');
    assert.equal(drawerInfo.handleValueNow, '0');

    // Programmatic `active-detent` attribute changes snap too.
    await page.evaluate(() => window.__drawer.setAttribute('active-detent', '1'));
    await page.waitForFunction(
      () => window.__drawer.shadowRoot.querySelector('.panel').getBoundingClientRect().height > 740,
      null,
      { timeout: 4000 },
    );
    await page.evaluate(() => window.__drawer.setAttribute('active-detent', '0'));
    await page.waitForFunction(
      () =>
        Math.abs(
          window.__drawer.shadowRoot.querySelector('.panel').getBoundingClientRect().height - 422,
        ) < 4,
      null,
      { timeout: 4000 },
    );

    await page.evaluate(() => window.__drawer.snapToDetent(1));
    await page.waitForFunction(
      () => {
        const d = window.__drawer;
        return d.shadowRoot.querySelector('.panel').getBoundingClientRect().height > 740;
      },
      null,
      { timeout: 4000 },
    );
    const afterFull = await page.evaluate(() => {
      const drawer = window.__drawer;
      const handle = drawer.shadowRoot.querySelector('.handle');
      return {
        height: drawer.shadowRoot.querySelector('.panel').getBoundingClientRect().height,
        activeDetent: drawer.getAttribute('active-detent'),
        event: window.__detents.at(-1),
        valueNow: handle.getAttribute('aria-valuenow'),
        valueText: handle.getAttribute('aria-valuetext'),
      };
    });
    assert.ok(afterFull.height > 740, `full detent should be ~776px (got ${afterFull.height})`);
    assert.equal(afterFull.activeDetent, '1');
    assert.equal(afterFull.event.index, 1);
    assert.equal(afterFull.event.detent, 0.92);
    assert.equal(afterFull.valueNow, '1');
    assert.match(afterFull.valueText, /Full/i);

    // Keyboard on the handle cycles detents and emits fx-detent-change.
    await page.evaluate(() => {
      window.__drawer.shadowRoot.querySelector('.handle').focus();
    });
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(
      () => {
        const d = window.__drawer;
        return Math.abs(d.shadowRoot.querySelector('.panel').getBoundingClientRect().height - 422) < 4;
      },
      null,
      { timeout: 4000 },
    );
    const afterKeyboard = await page.evaluate(() => ({
      activeDetent: window.__drawer.getAttribute('active-detent'),
      height: window.__drawer.shadowRoot.querySelector('.panel').getBoundingClientRect().height,
      events: window.__detents.length,
    }));
    assert.equal(afterKeyboard.activeDetent, '0');
    assert.ok(Math.abs(afterKeyboard.height - 422) < 4);
    assert.ok(afterKeyboard.events >= 2, 'keyboard detent change should emit fx-detent-change');

    // Dragging the handle up/down switches detents and emits fx-detent-change.
    const dragOnce = async (dy) => {
      const geo = await page.evaluate(() => {
        const handle = window.__drawer.shadowRoot.querySelector('.handle');
        const r = handle.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      await page.mouse.move(geo.x, geo.y);
      await page.mouse.down();
      await page.mouse.move(geo.x, geo.y + dy, { steps: 8 });
      await page.mouse.up();
      await wait(1100);
    };

    const beforeDragUp = await page.evaluate(() => window.__detents.length);
    await dragOnce(-260);
    const afterDragUp = await page.evaluate(() => {
      const drawer = window.__drawer;
      const body = drawer.shadowRoot.querySelector('.body');
      body.scrollTop = 180;
      return {
        height: drawer.shadowRoot.querySelector('.panel').getBoundingClientRect().height,
        activeDetent: drawer.getAttribute('active-detent'),
        events: window.__detents.length,
        last: window.__detents.at(-1),
        scrollTop: body.scrollTop,
        scrollHeight: body.scrollHeight,
        clientHeight: body.clientHeight,
        horizontalOverflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    assert.ok(afterDragUp.height > 700, 'drag-up must snap to the full detent');
    assert.equal(afterDragUp.activeDetent, '1');
    assert.ok(afterDragUp.events > beforeDragUp, 'drag-up must emit fx-detent-change');
    assert.equal(afterDragUp.last.index, 1);
    assert.ok(afterDragUp.scrollHeight > afterDragUp.clientHeight, 'body must scroll at the full detent');
    assert.ok(afterDragUp.scrollTop > 0);
    assert.ok(afterDragUp.horizontalOverflow <= 0);

    await dragOnce(240);
    const afterDragDown = await page.evaluate(() => ({
      height: window.__drawer.shadowRoot.querySelector('.panel').getBoundingClientRect().height,
      activeDetent: window.__drawer.getAttribute('active-detent'),
      last: window.__detents.at(-1),
    }));
    assert.equal(afterDragDown.activeDetent, '0', 'drag-down must snap back to the half detent');
    assert.ok(Math.abs(afterDragDown.height - 422) < 6);
    assert.equal(afterDragDown.last.index, 0);

    // Cancelable fx-request-close ({ reason: 'drag' }) aborts dismissal.
    await page.evaluate(() => {
      window.__dragRequests = 0;
      window.__dragHandler = (e) => {
        if (e.detail?.reason === 'drag') {
          window.__dragRequests += 1;
          e.preventDefault();
        }
      };
      window.__drawer.addEventListener('fx-request-close', window.__dragHandler);
    });

    const dragGeometry = await page.evaluate(() => {
      const handle = window.__drawer.shadowRoot.querySelector('.handle');
      const r = handle.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await page.mouse.move(dragGeometry.x, dragGeometry.y);
    await page.mouse.down();
    await page.mouse.move(dragGeometry.x, dragGeometry.y + 240, { steps: 8 });
    await page.mouse.up();
    await wait(900);

    const afterDrag = await page.evaluate(() => ({
      isOpen: window.__drawer.isOpen,
      requests: window.__dragRequests,
      height: window.__drawer.shadowRoot.querySelector('.panel').getBoundingClientRect().height,
      activeDetent: window.__drawer.getAttribute('active-detent'),
    }));
    assert.ok(afterDrag.requests >= 1, 'dragging below the lowest detent must emit fx-request-close(drag)');
    assert.equal(afterDrag.isOpen, true, 'preventDefault() must abort drag dismissal');
    assert.ok(Math.abs(afterDrag.height - 422) < 6, 'aborted dismissal must snap back to the half detent');
    assert.equal(afterDrag.activeDetent, '0');

    // Without preventDefault the same drag closes cleanly.
    await page.evaluate(() => {
      window.__drawer.removeEventListener('fx-request-close', window.__dragHandler);
    });
    await dragOnce(260);
    const afterAllowedDrag = await page.evaluate(() => ({
      isOpen: window.__drawer.isOpen,
      openAttribute: window.__drawer.hasAttribute('open'),
    }));
    assert.equal(afterAllowedDrag.isOpen, false, 'unprevented drag dismissal must close');
    assert.equal(afterAllowedDrag.openAttribute, false);

    // Detent syntax: keywords and explicit ratios resolve to the same heights.
    const syntax = await page.evaluate(() => {
      const make = (detents) => {
        const el = document.createElement('fx-drawer');
        el.setAttribute('side', 'bottom');
        el.setAttribute('detents', detents);
        el.setAttribute('active-detent', '0');
        el.setAttribute('heading', 'syntax');
        document.body.append(el);
        el.show();
        return el;
      };
      const keywordEl = make('half,full');
      const ratioEl = make('0.5,0.92');
      const keywordHeights = [0, 1].map((i) => {
        keywordEl.snapToDetent(i);
        return keywordEl.activeDetent;
      });
      const ratioHeights = [0, 1].map((i) => {
        ratioEl.snapToDetent(i);
        return ratioEl.activeDetent;
      });
      keywordEl.remove();
      ratioEl.remove();
      return { keywordHeights, ratioHeights };
    });
    assert.deepEqual(syntax.keywordHeights, [0, 1]);
    assert.deepEqual(syntax.ratioHeights, [0, 1]);

    assert.deepEqual(pageErrors, [], 'expected zero page errors');
    assert.deepEqual(consoleErrors, [], 'expected zero console errors');
  } finally {
    await browser.close();
    server.close();
  }
});
