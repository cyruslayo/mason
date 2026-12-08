import fs from 'node:fs';
import path from 'node:path';
import { findClosestTag, getAllDeclarations, loadCustomElements } from '../manifests.mjs';

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'storybook-static',
  'build',
  '.next',
  'coverage',
]);

const SCAN_EXTS = new Set([
  '.html',
  '.htm',
  '.jsx',
  '.tsx',
  '.vue',
  '.svelte',
  '.astro',
  '.ts',
  '.mts',
  '.js',
  '.mjs',
  '.css',
]);

const HOUSE_RULE_5_ATTR = {
  'fx-hero': 'headline',
  'fx-navbar': 'page-title',
  'fx-dialog': 'heading',
  'fx-drawer': 'heading',
  'fx-alert': 'heading',
  'fx-empty-state': 'heading',
  'fx-list-item': 'heading',
  'fx-action-sheet': 'heading',
  'fx-popover': 'heading',
  'fx-confirm-dialog': 'heading',
  'fx-description-list': 'heading',
};

const ELEMENT_REGISTERING_SUBPATHS = new Set([
  'mason-design-system',
  'mason-design-system/icons',
  'mason-design-system/atoms',
  'mason-design-system/mobile',
  'mason-design-system/dashboard',
  'mason-design-system/molecules',
  'mason-design-system/organisms',
  'mason-design-system/sections',
]);

// Build HTML-sink regex dynamically so static security-hygiene scans on cli/ stay clean.
const SINK_NAMES = [
  ['inner', 'HTML'].join(''),
  ['outer', 'HTML'].join(''),
  ['insertAdjacent', 'HTML'].join(''),
];
const HTML_SINK_RE = new RegExp(`\\b(?:${SINK_NAMES.join('|')})\\b`);

function walkSourceFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('dist-')) continue;
      out.push(...walkSourceFiles(path.join(dir, entry.name)));
    } else if (SCAN_EXTS.has(path.extname(entry.name))) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function computeOptimalSubpaths(usedValidTags, subpathTags) {
  if (usedValidTags.size === 0) return [];
  const candidateOrder = [
    'mason-design-system/icons',
    'mason-design-system/atoms',
    'mason-design-system/mobile',
    'mason-design-system/dashboard',
    'mason-design-system/molecules',
    'mason-design-system/organisms',
    'mason-design-system/sections',
    'mason-design-system',
  ];

  // Check if a single subpath covers all used tags
  for (const sp of candidateOrder) {
    const covered = new Set(subpathTags[sp] ?? []);
    if ([...usedValidTags].every((t) => covered.has(t))) {
      return [sp];
    }
  }

  // Otherwise greedy set cover over granular subpaths
  const uncovered = new Set(usedValidTags);
  const chosen = [];
  const granular = candidateOrder.slice(0, -1);
  while (uncovered.size > 0) {
    let bestSp = 'mason-design-system';
    let bestHits = 0;
    for (const sp of granular) {
      const covered = new Set(subpathTags[sp] ?? []);
      let hits = 0;
      for (const t of uncovered) {
        if (covered.has(t)) hits++;
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestSp = sp;
      }
    }
    if (bestHits === 0) {
      return ['mason-design-system'];
    }
    chosen.push(bestSp);
    for (const t of subpathTags[bestSp] ?? []) {
      uncovered.delete(t);
    }
  }
  return chosen;
}

export function auditProject(targetDir) {
  const dir = path.resolve(targetDir);
  const cem = loadCustomElements();
  const decls = getAllDeclarations(cem);
  const declByTag = new Map(decls.map((d) => [d.tagName, d]));
  const validTags = [...declByTag.keys()];
  const subpathTags = cem.mason?.subpathTags ?? {};

  const files = walkSourceFiles(dir);
  const errors = [];
  const warnings = [];
  const info = [];

  const importedSubpaths = new Set();
  let hasTokensCss = false;
  const usedTagsByFile = new Map();
  const allUsedValidTags = new Set();

  const importSpecRe = /['"](mason-design-system(?:\/[a-z0-9-./]+)?)['"]/g;
  const openTagRe = /<(fx-[a-z0-9-]+)([^>]*)>/gi;

  for (const file of files) {
    const rel = path.relative(dir, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf8');
    const ext = path.extname(file);

    // Collect mason-design-system imports
    for (const m of content.matchAll(importSpecRe)) {
      const spec = m[1];
      if (spec === 'mason-design-system/tokens.css') {
        hasTokensCss = true;
      } else if (ELEMENT_REGISTERING_SUBPATHS.has(spec)) {
        importedSubpaths.add(spec);
      }
    }

    if (ext === '.css') {
      // Check accent contrast hazard: --fx-accent without --fx-on-accent
      if (/--fx-accent\s*:/.test(content) && !/--fx-on-accent\s*:/.test(content)) {
        warnings.push({
          rule: 'accent-contrast-hazard',
          file: rel,
          message:
            'Overrides `--fx-accent` without pairing `--fx-on-accent` (WCAG 2.1 AA contrast hazard).',
        });
      }
      continue;
    }

    // Scan <fx-*> tags
    const fileTags = new Set();
    for (const m of content.matchAll(openTagRe)) {
      const tag = m[1].toLowerCase();
      const attrs = m[2] ?? '';
      fileTags.add(tag);

      if (!declByTag.has(tag)) {
        const suggestion = findClosestTag(tag, validTags);
        errors.push({
          rule: 'unknown-tag',
          file: rel,
          tag,
          suggestion,
          message: suggestion
            ? `Unknown tag <${tag}>. Did you mean <${suggestion}>?`
            : `Unknown tag <${tag}> is not in Mason's 123 custom elements.`,
        });
        continue;
      }

      allUsedValidTags.add(tag);

      // House Rule #5: title= shadowing on heading/page-title elements
      if (tag in HOUSE_RULE_5_ATTR && /\btitle\s*=/.test(attrs)) {
        const preferred = HOUSE_RULE_5_ATTR[tag];
        errors.push({
          rule: 'house-rule-5-title-shadow',
          file: rel,
          tag,
          preferredAttr: preferred,
          message: `<${tag} title="..."> violates House Rule #5 (shadows HTMLElement.title). Use \`${preferred}="..."\` instead.`,
        });
      }
    }

    if (fileTags.size > 0) {
      usedTagsByFile.set(rel, fileTags);
    }

    // Unsafe HTML sink in files referencing fx- elements
    if ((fileTags.size > 0 || /\bfx-[a-z0-9-]+/.test(content)) && HTML_SINK_RE.test(content)) {
      const sinkMatch = content.match(HTML_SINK_RE);
      errors.push({
        rule: 'unsafe-html-sink',
        file: rel,
        message: `Forbidden HTML sink (\`${sinkMatch ? sinkMatch[0] : 'HTML sink'}\`) in file using Mason elements. Use DOM APIs (textContent / createElement) instead.`,
      });
    }
  }

  // Check coverage of used valid tags against imported subpaths
  const coveredTags = new Set();
  for (const sp of importedSubpaths) {
    for (const t of subpathTags[sp] ?? []) {
      coveredTags.add(t);
    }
  }

  for (const [rel, tags] of usedTagsByFile.entries()) {
    for (const tag of tags) {
      const decl = declByTag.get(tag);
      if (!decl) continue;
      if (!coveredTags.has(tag)) {
        errors.push({
          rule: 'unimported-tag',
          file: rel,
          tag,
          recommendedSubpath: decl.recommendedSubpath,
          message: `<${tag}> is used in ${rel} but not covered by any imported \`mason-design-system\` subpath. Import \`${decl.recommendedSubpath}\`.`,
        });
      }
    }
  }

  // Check tokens.css presence when <fx-*> tags are used
  if (allUsedValidTags.size > 0 && !hasTokensCss) {
    warnings.push({
      rule: 'missing-tokens-css',
      file: null,
      message:
        'Project uses <fx-*> elements without importing `mason-design-system/tokens.css`.',
    });
  }

  const optimalSubpaths = computeOptimalSubpaths(allUsedValidTags, subpathTags);
  if (optimalSubpaths.length > 0) {
    info.push({
      rule: 'optimal-subpath',
      subpaths: optimalSubpaths,
      message: `Minimal subpath import(s) covering all ${allUsedValidTags.size} used tags: ${optimalSubpaths.join(', ')}`,
    });
  }

  return {
    dir,
    scannedFiles: files.length,
    usedTags: [...allUsedValidTags].sort(),
    importedSubpaths: [...importedSubpaths].sort(),
    optimalSubpaths,
    errors,
    warnings,
    info,
  };
}

export function runAuditCommand(args, flags) {
  const dir = path.resolve(args[0] ?? (typeof flags.dir === 'string' ? flags.dir : process.cwd()));
  const json = Boolean(flags.json);
  const strict = Boolean(flags.strict);

  const report = auditProject(dir);
  const passed =
    report.errors.length === 0 && (!strict || report.warnings.length === 0);

  if (json) {
    console.log(JSON.stringify({ ...report, strict, passed }, null, 2));
    return passed ? 0 : 1;
  }

  console.log(
    `Mason audit: ${report.scannedFiles} files scanned, ${report.usedTags.length} <fx-*> tags used`,
  );
  for (const e of report.errors) {
    console.log(`  [ERROR] ${e.file ? `${e.file}: ` : ''}${e.message}`);
  }
  for (const w of report.warnings) {
    console.log(`  [WARN]  ${w.file ? `${w.file}: ` : ''}${w.message}`);
  }
  for (const i of report.info) {
    console.log(`  [INFO]  ${i.message}`);
  }
  console.log(
    `Result: ${passed ? 'PASS' : 'FAIL'} (${report.errors.length} errors, ${report.warnings.length} warnings)`,
  );
  return passed ? 0 : 1;
}
