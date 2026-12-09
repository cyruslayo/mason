import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function srgbToLin(c) {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function luminance([r, g, b]) {
  return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
}

function contrastRatio(c1, c2) {
  const l1 = luminance(c1);
  const l2 = luminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function extractCssVar(block, name) {
  const re = new RegExp(`${name}\\s*:\\s*([^;]+);`);
  const match = block.match(re);
  return match ? match[1].trim() : null;
}

function specificity(sel) {
  let s = sel.trim();
  let a = 0;
  let b = 0;
  let c = 0;
  a += (s.match(/#[\w-]+/g) || []).length;
  s = s.replace(/#[\w-]+/g, '');
  const hostFn = [...s.matchAll(/:host\(([^)]+)\)/g)];
  for (const m of hostFn) {
    b += 1;
    const inner = specificity(m[1]);
    a += inner[0];
    b += inner[1];
    c += inner[2];
  }
  s = s.replace(/:host\([^)]+\)/g, '');
  const notFn = [...s.matchAll(/:not\(([^)]+)\)/g)];
  for (const m of notFn) {
    const inner = specificity(m[1]);
    a += inner[0];
    b += inner[1];
    c += inner[2];
  }
  s = s.replace(/:not\([^)]+\)/g, '');
  c += (s.match(/::[\w-]+/g) || []).length;
  s = s.replace(/::[\w-]+/g, '');
  b += (s.match(/\[[^\]]+\]/g) || []).length;
  s = s.replace(/\[[^\]]+\]/g, '');
  b += (s.match(/\.[\w-]+/g) || []).length;
  s = s.replace(/\.[\w-]+/g, '');
  b += (s.match(/:[\w-]+/g) || []).length;
  s = s.replace(/:[\w-]+/g, '');
  c += (s.match(/\b[a-zA-Z][\w-]*\b/g) || []).length;
  return [a, b, c];
}

function cmpSpec(x, y) {
  if (x[0] !== y[0]) return x[0] - y[0];
  if (x[1] !== y[1]) return x[1] - y[1];
  return x[2] - y[2];
}

function targetClass(sel) {
  const parts = sel.trim().split(/[\s>+~]+/);
  const last = parts[parts.length - 1] || '';
  return last
    .replace(/:not\([^)]*\)/g, '')
    .replace(/:[\w-]+(\([^)]*\))?/g, '')
    .replace(/\[[^\]]+\]/g, '');
}

test('tokens.css defines --fx-ring in Light and Dark themes with >= 3:1 WCAG 1.4.11 contrast', () => {
  const tokensCss = fs.readFileSync(path.join(root, 'src/tokens/tokens.css'), 'utf8');
  const lightBlock = tokensCss.split('[data-theme="dark"] {')[0];
  const darkBlock = tokensCss.split('[data-theme="dark"] {')[1].split('@supports')[0];

  const lightRing = extractCssVar(lightBlock, '--fx-ring');
  const darkRing = extractCssVar(darkBlock, '--fx-ring');

  assert.ok(lightRing && lightRing.includes('var(--fx-accent)'), 'Light --fx-ring must use var(--fx-accent)');
  assert.ok(darkRing && darkRing.includes('var(--fx-accent-text)'), 'Dark --fx-ring must use var(--fx-accent-text)');

  const lightSurface = hexToRgb(extractCssVar(lightBlock, '--fx-surface'));
  const lightElev = hexToRgb(extractCssVar(lightBlock, '--fx-surface-elevated'));
  const lightAccent = hexToRgb(extractCssVar(lightBlock, '--fx-accent'));

  const darkSurface = hexToRgb(extractCssVar(darkBlock, '--fx-surface'));
  const darkElev = hexToRgb(extractCssVar(darkBlock, '--fx-surface-elevated'));
  const darkAccentText = hexToRgb(extractCssVar(darkBlock, '--fx-accent-text'));

  assert.ok(contrastRatio(lightAccent, lightSurface) >= 3, 'Light ring contrast vs --fx-surface must be >= 3:1');
  assert.ok(contrastRatio(lightAccent, lightElev) >= 3, 'Light ring contrast vs --fx-surface-elevated must be >= 3:1');
  assert.ok(contrastRatio(darkAccentText, darkSurface) >= 3, 'Dark ring contrast vs --fx-surface must be >= 3:1');
  assert.ok(contrastRatio(darkAccentText, darkElev) >= 3, 'Dark ring contrast vs --fx-surface-elevated must be >= 3:1');

  const lightDanger = hexToRgb(extractCssVar(lightBlock, '--fx-danger'));
  const lightOnDanger = hexToRgb(extractCssVar(lightBlock, '--fx-on-danger'));
  const darkDanger = hexToRgb(extractCssVar(darkBlock, '--fx-danger'));
  const darkOnDanger = hexToRgb(extractCssVar(darkBlock, '--fx-on-danger'));

  assert.ok(
    contrastRatio(lightOnDanger, lightDanger) >= 4.5,
    `Light --fx-on-danger vs --fx-danger must be >= 4.5:1 (got ${contrastRatio(lightOnDanger, lightDanger).toFixed(2)}:1)`,
  );
  assert.ok(
    contrastRatio(darkOnDanger, darkDanger) >= 4.5,
    `Dark --fx-on-danger vs --fx-danger must be >= 4.5:1 (got ${contrastRatio(darkOnDanger, darkDanger).toFixed(2)}:1)`,
  );
});

test('fx-button danger variant ships semantic tokens and keeps var(--fx-ring) on :focus-visible', () => {
  const src = fs.readFileSync(path.join(root, 'src/atoms/fx-button.ts'), 'utf8');

  assert.match(src, /type\s+ButtonVariant\s*=\s*'primary'\s*\|\s*'secondary'\s*\|\s*'ghost'\s*\|\s*'danger'/);
  assert.match(src, /const\s+VARIANTS[^=]*=\s*\[[^\]]*'danger'/);
  assert.match(src, /:host\(\[variant="danger"\]\)\s*\.button\s*\{[^}]*background:\s*var\(--fx-danger\)/);
  assert.match(src, /:host\(\[variant="danger"\]\)\s*\.button\s*\{[^}]*color:\s*var\(--fx-on-danger/);
  assert.match(
    src,
    /:host\(\[variant="danger"\]\)\s*\.button:focus-visible\s*\{[^}]*var\(--fx-ring\)/,
  );
});

test('all audited interactive components reference var(--fx-ring) or compose ring-enabled atoms', () => {
  const directRingComponents = [
    'src/atoms/fx-button.ts',
    'src/atoms/fx-icon-button.ts',
    'src/atoms/fx-copy-button.ts',
    'src/atoms/fx-close-button.ts',
    'src/atoms/fx-fab.ts',
    'src/atoms/fx-link.ts',
    'src/atoms/fx-chip.ts',
    'src/atoms/fx-input.ts',
    'src/atoms/fx-password-input.ts',
    'src/atoms/fx-number-input.ts',
    'src/atoms/fx-otp-input.ts',
    'src/atoms/fx-file-input.ts',
    'src/atoms/fx-checkbox.ts',
    'src/atoms/fx-toggle.ts',
    'src/atoms/fx-radio.ts',
    'src/atoms/fx-slider.ts',
    'src/atoms/fx-color-swatch.ts',
    'src/molecules/fx-social-button.ts',
    'src/molecules/fx-search-input.ts',
    'src/molecules/fx-radio-card.ts',
    'src/molecules/fx-select.ts',
    'src/molecules/fx-combobox.ts',
    'src/molecules/fx-multi-select.ts',
    'src/molecules/fx-tag-input.ts',
    'src/molecules/fx-date-picker.ts',
    'src/molecules/fx-color-picker.ts',
    'src/molecules/fx-rating.ts',
    'src/molecules/fx-tabs.ts',
    'src/molecules/fx-pagination.ts',
    'src/molecules/fx-breadcrumb.ts',
    'src/molecules/fx-accordion-item.ts',
    'src/molecules/fx-menu.ts',
    'src/molecules/fx-dropdown.ts',
    'src/molecules/fx-confirm-dialog.ts',
    'src/molecules/fx-toast-stack.ts',
    'src/molecules/fx-action-sheet.ts',
    'src/molecules/fx-calendar.ts',
    'src/molecules/fx-list-item.ts',
    'src/molecules/fx-video-player.ts',
    'src/organisms/fx-sidebar.ts',
    'src/organisms/fx-bottom-nav.ts',
    'src/organisms/fx-navbar.ts',
    'src/organisms/fx-command-palette.ts',
    'src/organisms/fx-stepper.ts',
    'src/organisms/fx-split-pane.ts',
    'src/sections/fx-feature-grid.ts',
  ];

  for (const rel of directRingComponents) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.ok(src.includes('var(--fx-ring)'), `${rel} must reference var(--fx-ring)`);
  }

  const composedRingComponents = [
    { file: 'src/atoms/fx-textarea.ts', dep: 'fieldStyles' },
    { file: 'src/molecules/fx-dialog.ts', dep: 'fx-close-button' },
    { file: 'src/molecules/fx-drawer.ts', dep: 'fx-close-button' },
    { file: 'src/molecules/fx-alert.ts', dep: 'fx-close-button' },
  ];

  for (const { file, dep } of composedRingComponents) {
    const src = fs.readFileSync(path.join(root, file), 'utf8');
    assert.ok(src.includes(dep), `${file} must compose ${dep}`);
  }
});

test('no variant or hover box-shadow rule clobbers :focus-visible across all fx-* components', () => {
  const dirs = ['src/atoms', 'src/molecules', 'src/organisms', 'src/sections'];
  const files = [];
  for (const d of dirs) {
    for (const f of fs.readdirSync(path.join(root, d))) {
      if (f.endsWith('.ts') && !f.endsWith('.stories.ts') && f.startsWith('fx-')) {
        files.push(path.join(d, f));
      }
    }
  }

  const clobbers = [];
  for (const rel of files) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    const backticks = [...src.matchAll(/`([^`]+)`/g)]
      .map((m) => m[1])
      .filter((t) => /:host\b|box-shadow|:focus/.test(t));
    const css = backticks.join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
    const rules = [];
    const re = /([^{}@;]+)\{([^{}]+)\}/g;
    let m;
    while ((m = re.exec(css)) !== null) {
      const rawSel = m[1].trim().replace(/\s+/g, ' ');
      const body = m[2].trim();
      if (!rawSel || rawSel.startsWith('from') || rawSel.startsWith('to') || /^\d+%/.test(rawSel)) {
        continue;
      }
      for (const sel of rawSel.split(',').map((x) => x.trim()).filter(Boolean)) {
        rules.push({
          sel,
          body,
          index: m.index,
          spec: specificity(sel),
          target: targetClass(sel),
        });
      }
    }

    const fvShadowRules = rules.filter(
      (r) => /:focus-visible/.test(r.sel) && /box-shadow\s*:/.test(r.body) && !/::/.test(r.sel),
    );
    const nonFvShadowRules = rules.filter(
      (r) =>
        !/:focus-visible/.test(r.sel) &&
        /box-shadow\s*:/.test(r.body) &&
        !/::/.test(r.sel) &&
        !/disabled/.test(r.sel) &&
        !/\.grabbing/.test(r.sel) &&
        !/data-drop-/.test(r.sel),
    );

    for (const fv of fvShadowRules) {
      for (const nf of nonFvShadowRules) {
        if (fv.target && nf.target && fv.target === nf.target) {
          const cmp = cmpSpec(nf.spec, fv.spec);
          if (cmp > 0 || (cmp === 0 && nf.index > fv.index)) {
            const overriddenByHigherFv = fvShadowRules.some(
              (fv2) =>
                fv2.target === nf.target &&
                (cmpSpec(fv2.spec, nf.spec) > 0 ||
                  (cmpSpec(fv2.spec, nf.spec) === 0 && fv2.index > nf.index)),
            );
            if (!overriddenByHigherFv) {
              clobbers.push(`${rel}: "${nf.sel}" [${nf.spec}] beats "${fv.sel}" [${fv.spec}]`);
            }
          }
        }
      }
    }
  }

  assert.deepEqual(clobbers, []);
});
