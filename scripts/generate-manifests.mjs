/**
 * Build-time ground-truth manifest generator for `mason-design-system`.
 *
 * Parses `src/`, `site/src/`, `src/tokens/tokens.css`, `package.json`, and
 * `scripts/migration-map-data.mjs` using Node built-ins only (zero external deps)
 * and emits:
 *   1. `dist/custom-elements.json` (Custom Elements Manifest schemaVersion 1.0.0)
 *   2. `dist/tokens.json`
 *   3. `dist/migration-map.json` (source-validated against custom-elements.json & package.json)
 *   4. `dist/llms.txt`
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ECOSYSTEMS, MIGRATION_PATTERNS, TOKEN_CROSSWALK } from './migration-map-data.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const distDir = path.join(root, 'dist');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

function readText(relPath) {
  return fs.readFileSync(path.join(root, relPath), 'utf8');
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, (m) => ' '.repeat(m.length));
}

/**
 * Parse an entry file (`src/entries/*.ts`) for:
 * - imported `Fx*` classes and their relative source path
 * - `*_ELEMENTS` / `*_TRANSITIVE_DEPS` tuples `['fx-...', FxClass]`
 */
function parseEntryFile(entryRel) {
  const raw = readText(entryRel);
  const entryDir = path.dirname(entryRel);
  const importMap = new Map();

  const importRe = /import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g;
  for (const match of raw.matchAll(importRe)) {
    const names = match[1]
      .split(',')
      .map((s) => s.trim().replace(/\s+as\s+\w+$/, '').trim())
      .filter(Boolean);
    const spec = match[2];
    if (!spec.startsWith('.')) continue;
    const resolved = path.posix.normalize(path.posix.join(entryDir.replace(/\\/g, '/'), `${spec}.ts`));
    for (const name of names) {
      if (name.startsWith('Fx')) {
        importMap.set(name, resolved);
      }
    }
  }

  const arrays = new Map();
  const arrayRe = /(?:export\s+)?const\s+([A-Z0-9_]+)\s*:[^=]+=\s*\[([\s\S]*?)\];/g;
  for (const match of raw.matchAll(arrayRe)) {
    const arrName = match[1];
    const body = match[2];
    const items = [];
    const tupleRe = /\[\s*['"](fx-[a-z0-9-]+)['"]\s*,\s*([A-Za-z0-9_]+)\s*\]/g;
    for (const t of body.matchAll(tupleRe)) {
      items.push({
        tagName: t[1],
        className: t[2],
        sourcePath: importMap.get(t[2]) ?? null,
      });
    }
    arrays.set(arrName, items);
  }

  return { importMap, arrays };
}

/**
 * Extract `summary` and `storybookId` per tag from `site/src/previews-*.ts`.
 */
function parseSiteCatalog() {
  const byTag = new Map();
  const files = [
    'site/src/previews-atoms.ts',
    'site/src/previews-molecules.ts',
    'site/src/previews-organisms.ts',
    'site/src/previews-sections.ts',
  ];

  for (const file of files) {
    const raw = readText(file);
    const blockRe = /\{\s*tag:\s*['"](fx-[a-z0-9-]+)['"]([\s\S]*?)\n\s*(?:mount\(|htmlSnippet:)/g;
    for (const m of raw.matchAll(blockRe)) {
      const tag = m[1];
      const block = m[2];
      const summaryMatch = block.match(/summary:\s*\n?\s*(['"`])([\s\S]*?)\1\s*,/);
      const storyMatch = block.match(/storybookId:\s*['"]([^'"]+)['"]/);
      const summary = summaryMatch
        ? summaryMatch[2].replace(/\s+/g, ' ').trim()
        : '';
      const storybookId = storyMatch ? storyMatch[1] : '';
      byTag.set(tag, { summary, storybookId });
    }
  }
  return byTag;
}

/**
 * Extract the 5 page templates from `site/src/templates.ts`, including
 * `htmlSnippet`, `esmSnippet`, and minimal recommended `subpaths`.
 */
function parseSiteTemplates() {
  const raw = readText('site/src/templates.ts');
  const templates = [];
  const tplRe =
    /\{\s*slug:\s*['"]([^'"]+)['"],\s*title:\s*['"]([^'"]+)['"],\s*category:\s*['"]([^'"]+)['"],\s*summary:\s*\n?\s*['"]([^'"]+)['"],\s*tags:\s*\[([\s\S]*?)\],\s*subpath:\s*['"]([^'"]+)['"],\s*storybookId:\s*['"]([^'"]+)['"]([\s\S]*?)\n\s*mount\(/g;
  for (const m of raw.matchAll(tplRe)) {
    const tags = [...m[5].matchAll(/['"](fx-[a-z0-9-]+)['"]/g)].map((t) => t[1]);
    const subpath = m[6];
    const rest = m[8];
    const htmlMatch = rest.match(/htmlSnippet:\s*`([\s\S]*?)`/);
    const esmMatch = rest.match(/esmSnippet:\s*`([\s\S]*?)`/);
    const htmlSnippet = htmlMatch ? htmlMatch[1].trim() : '';
    const esmSnippet = esmMatch ? esmMatch[1].trim() : '';

    const subpathsSet = new Set([subpath]);
    for (const imp of esmSnippet.matchAll(/['"](mason-design-system(?:\/[a-z0-9-]+)?)['"]/g)) {
      if (imp[1] !== 'mason-design-system/tokens.css') {
        subpathsSet.add(imp[1]);
      }
    }

    templates.push({
      slug: m[1],
      title: m[2],
      category: m[3],
      summary: m[4].replace(/\s+/g, ' ').trim(),
      tags,
      subpath,
      subpaths: [...subpathsSet],
      storybookId: m[7],
      htmlSnippet,
      esmSnippet,
    });
  }
  return templates;
}

const HOUSE_RULE_5_TAGS = new Set([
  'fx-hero',
  'fx-navbar',
  'fx-dialog',
  'fx-drawer',
  'fx-alert',
  'fx-empty-state',
  'fx-list-item',
  'fx-action-sheet',
  'fx-popover',
  'fx-confirm-dialog',
  'fx-description-list',
]);

const LIFECYCLE_AND_INTERNAL = new Set([
  'constructor',
  'connectedCallback',
  'disconnectedCallback',
  'attributeChangedCallback',
  'adoptedCallback',
  'observedAttributes',
  'delegatesFocus',
  'styles',
  'content',
  'init',
  'sync',
  'render',
]);

function extractBalancedBlock(source, openBraceIndex) {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escaped = false;

  for (let i = openBraceIndex; i < source.length; i++) {
    const ch = source[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (inSingle) {
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (ch === '`') inTemplate = false;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '`') {
      inTemplate = true;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return source.slice(openBraceIndex + 1, i);
    }
  }
  return source.slice(openBraceIndex + 1);
}

const AGENT_STATE_ENUM =
  "'idle' | 'thinking' | 'streaming' | 'updated' | 'needs-approval'";

function inferAttributeMeta(attrName, rawSource) {
  // `agent-state` is a semantic string enum. The `hasAttribute('agent-state')`
  // guard inside syncAgentState() controls the default, not the value type, so
  // the generic boolean inference below must never see it.
  if (attrName === 'agent-state') {
    return { name: attrName, type: AGENT_STATE_ENUM, default: 'idle' };
  }

  const meta = { name: attrName, type: 'string' };

  const boolHasAttr = new RegExp(`hasAttribute\\(\\s*['"]${attrName}['"]\\s*\\)`);
  const numParse = new RegExp(
    `(?:Number|parseFloat|parseInt)\\([^\\n]*getAttribute\\(\\s*['"]${attrName}['"]\\s*\\)`,
  );
  if (boolHasAttr.test(rawSource)) {
    meta.type = 'boolean';
  } else if (numParse.test(rawSource)) {
    meta.type = 'number';
  }

  const defaultMatch = rawSource.match(
    new RegExp(
      `getAttribute\\(\\s*['"]${attrName}['"]\\s*\\)\\s*(?:\\?\\?|\\|\\|)\\s*(['"])([^'"]+)\\1`,
    ),
  );
  if (defaultMatch) {
    meta.default = defaultMatch[2];
  } else if (meta.type === 'boolean') {
    meta.default = 'false';
  }

  return meta;
}

function extractComponentMetadata(sourcePath, className, tagName) {
  const raw = readText(sourcePath);
  const code = stripComments(raw);

  // Also inspect base class file if it extends a local class other than FxElement/HTMLElement
  let combinedForAttrs = code;
  const extendsMatch = code.match(new RegExp(`class\\s+${className}\\s+extends\\s+([A-Za-z0-9_]+)`));
  if (extendsMatch) {
    const baseName = extendsMatch[1];
    if (baseName !== 'FxElement' && baseName !== 'HTMLElement') {
      const baseImport = code.match(
        new RegExp(`import\\s*\\{[^}]*\\b${baseName}\\b[^}]*\\}\\s*from\\s*['"]([^'"]+)['"]`),
      );
      if (baseImport && baseImport[1].startsWith('.')) {
        const baseRel = path.posix.normalize(
          path.posix.join(path.dirname(sourcePath).replace(/\\/g, '/'), `${baseImport[1]}.ts`),
        );
        if (fs.existsSync(path.join(root, baseRel))) {
          combinedForAttrs += '\n' + stripComments(readText(baseRel));
        }
      }
    }
  }

  // 1. observedAttributes
  const attrSet = new Set();
  const obsGetterRe = /static\s+(?:override\s+)?get\s+observedAttributes\s*\(\s*\)[^{]*\{([\s\S]*?)\}/g;
  for (const m of combinedForAttrs.matchAll(obsGetterRe)) {
    const body = m[1];
    for (const s of body.matchAll(/['"]([a-z0-9-]+)['"]/g)) {
      attrSet.add(s[1]);
    }
    if (/\bAGENT_STATE_ATTR\b/.test(body)) {
      attrSet.add('agent-state');
    }
  }

  const obsFieldRe = /static\s+(?:override\s+)?(?:readonly\s+)?observedAttributes\s*(?::[^=]+)?=\s*\[([\s\S]*?)\]/g;
  for (const m of combinedForAttrs.matchAll(obsFieldRe)) {
    const body = m[1];
    for (const s of body.matchAll(/['"]([a-z0-9-]+)['"]/g)) {
      attrSet.add(s[1]);
    }
    if (/\bAGENT_STATE_ATTR\b/.test(body)) {
      attrSet.add('agent-state');
    }
  }

  const attributes = [...attrSet].map((name) => inferAttributeMeta(name, raw));

  // 2. Public members (getters/setters/methods)
  const members = [];
  const seenMembers = new Set();
  const classMatch = code.match(new RegExp(`export\\s+class\\s+${className}[^{]*\\{`));
  if (classMatch && classMatch.index !== undefined) {
    const braceIdx = code.indexOf('{', classMatch.index);
    const classBody = extractBalancedBlock(code, braceIdx);

    // Track brace depth inside classBody so we only inspect top-level class members
    let depth = 0;
    const lines = classBody.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (depth === 0 && trimmed.length > 0) {
        if (!/^(?:private|protected|static|#)/.test(trimmed)) {
          const getSet = trimmed.match(/^(?:public\s+)?(get|set)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/);
          if (getSet) {
            const kind = getSet[1] === 'get' ? 'getter' : 'setter';
            const name = getSet[2];
            if (!LIFECYCLE_AND_INTERNAL.has(name) && !seenMembers.has(`${kind}:${name}`)) {
              seenMembers.add(`${kind}:${name}`);
              members.push({ kind: 'field', name });
            }
          } else {
            const method = trimmed.match(
              /^(?:public\s+)?(?:async\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*\([^)]*\)\s*(?::\s*([^\{]+))?\s*\{/,
            );
            if (method) {
              const name = method[1];
              if (
                !LIFECYCLE_AND_INTERNAL.has(name) &&
                !['if', 'for', 'while', 'switch', 'catch'].includes(name) &&
                !seenMembers.has(`method:${name}`)
              ) {
                seenMembers.add(`method:${name}`);
                members.push({
                  kind: 'method',
                  name,
                  returnType: method[2] ? method[2].trim() : undefined,
                });
              }
            }
          }
        }
      }
      for (const ch of line) {
        if (ch === '{') depth++;
        else if (ch === '}') depth = Math.max(0, depth - 1);
      }
    }
  }

  // Deduplicate field members (getter + setter pair -> single field)
  const dedupedMembers = [];
  const memberKeys = new Set();
  for (const m of members) {
    const key = `${m.kind}:${m.name}`;
    if (!memberKeys.has(key)) {
      memberKeys.add(key);
      dedupedMembers.push(m);
    }
  }

  // 3. Events dispatched via new CustomEvent('fx-...') or emit('fx-...')
  const eventSet = new Set();
  for (const m of raw.matchAll(/new\s+CustomEvent(?:<[^>]+>)?\(\s*([^,\n]+)/g)) {
    for (const nameMatch of m[1].matchAll(/['"](fx-[a-z0-9-]+)['"]/g)) {
      eventSet.add(nameMatch[1]);
    }
  }
  for (const m of raw.matchAll(/\bemit\(\s*(?:this\s*,\s*)?['"](fx-[a-z0-9-]+)['"]/g)) {
    eventSet.add(m[1]);
  }
  const events = [...eventSet].map((name) => ({ name, type: { text: 'CustomEvent' } }));

  // 4. Slots
  const slotSet = new Set();
  if (/<slot(?:\s[^>]*)?>/.test(raw)) {
    for (const m of raw.matchAll(/<slot([^>]*)>/g)) {
      const attrs = m[1];
      const nameMatch = attrs.match(/\bname\s*=\s*['"]([^'"]+)['"]/);
      if (nameMatch) {
        slotSet.add(nameMatch[1]);
      } else {
        slotSet.add('');
      }
    }
  }
  const slots = [...slotSet].map((name) => ({ name }));

  // 5. CSS parts
  const partSet = new Set();
  for (const m of raw.matchAll(/\bpart\s*=\s*['"]([^'"]+)['"]/g)) {
    for (const p of m[1].split(/\s+/)) {
      if (p) partSet.add(p);
    }
  }
  const cssParts = [...partSet].map((name) => ({ name }));

  // 6. Agent state & House rules
  const hasAgentState = attrSet.has('agent-state');
  const usesHeading = attrSet.has('heading');
  const usesPageTitle = attrSet.has('page-title');
  const houseRules = [];
  if (HOUSE_RULE_5_TAGS.has(tagName) || usesHeading || usesPageTitle) {
    const prop = usesPageTitle
      ? 'page-title'
      : attrSet.has('headline') && !usesHeading
        ? 'headline'
        : 'heading';
    houseRules.push({
      rule: 'noNativeTitleShadow',
      note: `Use \`${prop}="..."\` instead of \`title="..."\` (House Rule #5: never shadow native HTMLElement.title).`,
    });
  }

  // 7. Leading JSDoc summary fallback
  let jsdocSummary = '';
  const jsdocMatch = raw.match(/\/\*\*([\s\S]*?)\*\/\s*(?:export\s+class|@)/);
  if (jsdocMatch) {
    jsdocSummary = jsdocMatch[1]
      .split('\n')
      .map((l) => l.replace(/^\s*\*\s?/, '').trim())
      .filter((l) => l && !l.startsWith('@'))
      .join(' ')
      .trim();
  }

  return {
    attributes,
    members: dedupedMembers,
    events,
    slots,
    cssParts,
    hasAgentState,
    houseRules,
    jsdocSummary,
  };
}

/**
 * Curated documentation for public API surface that can't be inferred from
 * TypeScript alone (JSON attribute shapes, CSS custom properties, slot intent).
 */
const COMPONENT_DOCS = {
  'fx-swipe-row': {
    attributes: {
      label: 'Accessible name applied as `role="group"` + `aria-label` on the internal row.',
      'leading-actions': 'JSON array of `{ id, label, icon?, variant?: "accent" | "danger" | "neutral" }`.',
      'trailing-actions': 'JSON array of `{ id, label, icon?, variant?: "accent" | "danger" | "neutral" }`.',
    },
  },
  'fx-action-sheet': {
    attributes: {
      actions:
        'JSON array of `{ id, label, ariaLabel?, icon?, destructive?, disabled? }`. `ariaLabel` overrides the concise visible label for screen readers.',
    },
    events: {
      'fx-request-close':
        'Cancelable. Detail: `{ reason }` (`escape`, `backdrop`, or `cancel`). Preventing it aborts the close.',
    },
  },
  'fx-button': {
    attributes: {
      variant: '`primary` (default) | `secondary` | `ghost` | `danger`.',
      loading:
        'Keeps focus on the button while busy: uses `aria-disabled` + `aria-busy` (never native `disabled`) and blocks click/Enter/Space/submit.',
    },
  },
  'fx-badge': {
    attributes: {
      tone:
        'Semantic color: `neutral` (default) | `accent` | `success` | `warning` | `danger` | `info`. Composes with `variant`; an explicit `tone` wins.',
    },
  },
  'fx-checkbox': {
    attributes: {
      description:
        'Secondary helper text rendered under the label and wired to the internal checkbox via `aria-describedby`.',
    },
    slots: {
      description:
        'Rich description content rendered under the label (combined with `description` in `aria-describedby`).',
    },
  },
  'fx-empty-state': {
    attributes: {
      icon:
        'Icon name for the built-in visual. Omit or set `icon="none"` / `icon=""` to render no icon (and no empty gap).',
      'icon-library':
        'Optional icon library forwarded to the internal `<fx-icon library="...">` (for example `zynra`).',
    },
  },
  'fx-list-item': {
    slots: {
      actions:
        'Trailing action controls. On interactive rows these render outside the primary interactive region, so action clicks never trigger the row.',
    },
  },
  'fx-select': {
    attributes: {
      options:
        'JSON array of `{ value, label, description?, icon?, disabled?, group? }`. `value: ""` is a real option and renders its label instead of the placeholder.',
    },
  },
  'fx-tabs': {
    attributes: {
      activation:
        '`automatic` (default) selects on arrow keys. `manual` moves roving focus only; Enter/Space selects and emits `fx-change`.',
      label: 'Accessible name applied to the internal `role="tablist"` (never `title=`).',
    },
  },
  'fx-card': {
    attributes: {
      'agent-state': `Agent lifecycle: ${AGENT_STATE_ENUM}.`,
    },
  },
  'fx-surface': {
    attributes: {
      'agent-state': `Agent lifecycle: ${AGENT_STATE_ENUM}.`,
    },
  },
  'fx-stat-card': {
    attributes: {
      'agent-state': `Agent lifecycle: ${AGENT_STATE_ENUM}.`,
    },
  },
  'fx-chart': {
    attributes: {
      'agent-state': `Agent lifecycle: ${AGENT_STATE_ENUM}.`,
    },
  },
  'fx-data-table': {
    attributes: {
      'agent-state': `Agent lifecycle: ${AGENT_STATE_ENUM}.`,
    },
  },
  'fx-bottom-nav': {
    attributes: {
      items:
        'JSON array of `{ id, label, icon, kind?: "nav" | "action", href?, ariaLabel?, badge?, dot?, disabled? }`. `kind: "action"` fires `fx-action` without changing `value` or the active indicator; `href` on a `nav` item renders `<a href>` with `aria-current="page"` and a cancelable `fx-change`.',
      value: 'Active `nav` item id. Action items never change this value.',
    },
    events: {
      'fx-action': 'Dispatched by `kind: "action"` items. Detail: `{ id, value, item }`.',
      'fx-change':
        'Dispatched by `nav` items after activation. Detail: `{ value, item }`. Cancelable for `href` items so SPA routers can call `preventDefault()`.',
    },
    cssProperties: [
      { name: '--fx-bottom-nav-label-size', default: '11px', description: 'Inactive label font size.' },
      { name: '--fx-bottom-nav-label-weight', default: '500', description: 'Inactive label font weight.' },
      {
        name: '--fx-bottom-nav-active-label-size',
        default: 'var(--fx-bottom-nav-label-size)',
        description: 'Active (aria-current) label font size.',
      },
      {
        name: '--fx-bottom-nav-active-label-weight',
        default: '600',
        description: 'Active (aria-current) label font weight.',
      },
    ],
  },
  'fx-sidebar': {
    attributes: {
      items: 'JSON array of navigation items. Can be combined with the default slot.',
    },
    slots: {
      '': 'Free-form body content rendered inside the scrollable nav region, between the `header` and `footer` slots.',
      header: 'Brand/switcher area at the top of the rail.',
      footer: 'Account or secondary controls pinned to the bottom of the rail.',
    },
  },
  'fx-toast-stack': {
    attributes: {
      position:
        'Anchor: `bottom-right` (default), `top-right`, `bottom-center`, or `top-center`. Unknown values fall back to `bottom-right`.',
    },
    cssProperties: [
      {
        name: '--fx-toast-offset-top',
        default: 'calc(16px + env(safe-area-inset-top, 0px))',
        description: 'Top inset for `top-*` positions.',
      },
      {
        name: '--fx-toast-offset-bottom',
        default: 'calc(16px + env(safe-area-inset-bottom, 0px))',
        description: 'Bottom inset for `bottom-*` positions.',
      },
      {
        name: '--fx-toast-offset-inline',
        default: '16px',
        description: 'Inline inset on every position; also constrains stack width.',
      },
    ],
  },
  'fx-close-button': {
    cssProperties: [
      {
        name: '--fx-close-size',
        default: '34px (44px on coarse pointers)',
        description:
          'Square hit-target size. Overrides `size` variants; the `×` glyph stays centered.',
      },
    ],
  },
  'fx-dialog': {
    cssProperties: [
      {
        name: '--fx-close-size',
        default: '34px (44px on coarse pointers / ≤480px viewports)',
        description: 'Inherited by the internal close button.',
      },
    ],
  },
  'fx-drawer': {
    attributes: {
      detents:
        'Comma-separated bottom-drawer heights as viewport ratios in `(0.15, 0.98]`, or the keywords `half` (0.5) and `full` (0.92). Example: `detents="half,full"` or `detents="0.4,0.75,0.92"`. Sorted ascending.',
      'active-detent':
        'Zero-based index into the parsed `detents` array (default `0`). Changing it snaps the panel and is reflected as `aria-valuenow` on the drag handle.',
    },
    events: {
      'fx-detent-change':
        'Fired after a drag or `snapToDetent()` settles on a new detent. Detail: `{ index, detent }` where `detent` is the ratio.',
      'fx-request-close':
        'Cancelable. Detail: `{ reason }` (`escape`, `backdrop`, `close-button`, or `drag`). Preventing a `drag` request snaps back to the previous detent.',
    },
    cssProperties: [
      {
        name: '--fx-close-size',
        default: '34px (44px on coarse pointers / ≤480px viewports)',
        description: 'Inherited by the internal close button.',
      },
    ],
  },
};

function docsFor(tagName) {
  return COMPONENT_DOCS[tagName] ?? {};
}

function withDescriptions(entries, docs = {}) {
  return entries.map((entry) => {
    const description = docs[entry.name];
    return description ? { ...entry, description } : entry;
  });
}

function buildCustomElementsManifest() {
  const iconsEntry = parseEntryFile('src/entries/icons.ts');
  const atomsEntry = parseEntryFile('src/entries/atoms.ts');
  const moleculesEntry = parseEntryFile('src/entries/molecules.ts');
  const organismsEntry = parseEntryFile('src/entries/organisms.ts');
  const sectionsEntry = parseEntryFile('src/entries/sections.ts');
  const mobileEntry = parseEntryFile('src/entries/mobile.ts');
  const dashboardEntry = parseEntryFile('src/entries/dashboard.ts');

  const tierLists = [
    { tier: 'atoms', subpath: 'mason-design-system/atoms', items: atomsEntry.arrays.get('ATOM_ELEMENTS') ?? [] },
    {
      tier: 'molecules',
      subpath: 'mason-design-system/molecules',
      items: moleculesEntry.arrays.get('MOLECULE_ELEMENTS') ?? [],
    },
    {
      tier: 'organisms',
      subpath: 'mason-design-system/organisms',
      items: organismsEntry.arrays.get('ORGANISM_ELEMENTS') ?? [],
    },
    {
      tier: 'sections',
      subpath: 'mason-design-system/sections',
      items: sectionsEntry.arrays.get('SECTION_ELEMENTS') ?? [],
    },
  ];

  // Collect subpath -> Set<tagName> (including transitive deps)
  const subpathSets = {
    'mason-design-system/icons': new Set(
      (iconsEntry.arrays.get('ICON_ELEMENTS') ?? []).map((x) => x.tagName),
    ),
    'mason-design-system/atoms': new Set(
      [
        ...(iconsEntry.arrays.get('ICON_ELEMENTS') ?? []),
        ...(atomsEntry.arrays.get('ATOM_ELEMENTS') ?? []),
      ].map((x) => x.tagName),
    ),
    'mason-design-system/mobile': new Set(
      [
        ...(mobileEntry.arrays.get('MOBILE_TRANSITIVE_DEPS') ?? []),
        ...(mobileEntry.arrays.get('MOBILE_ELEMENTS') ?? []),
      ].map((x) => x.tagName),
    ),
    'mason-design-system/dashboard': new Set(
      [
        ...(dashboardEntry.arrays.get('DASHBOARD_TRANSITIVE_DEPS') ?? []),
        ...(dashboardEntry.arrays.get('DASHBOARD_ELEMENTS') ?? []),
      ].map((x) => x.tagName),
    ),
    'mason-design-system/molecules': new Set(
      [
        ...(moleculesEntry.arrays.get('MOLECULE_TRANSITIVE_DEPS') ?? []),
        ...(moleculesEntry.arrays.get('MOLECULE_ELEMENTS') ?? []),
      ].map((x) => x.tagName),
    ),
    'mason-design-system/organisms': new Set(
      [
        ...(organismsEntry.arrays.get('ORGANISM_TRANSITIVE_DEPS') ?? []),
        ...(organismsEntry.arrays.get('ORGANISM_ELEMENTS') ?? []),
      ].map((x) => x.tagName),
    ),
    'mason-design-system/sections': new Set(
      [
        ...(sectionsEntry.arrays.get('SECTION_TRANSITIVE_DEPS') ?? []),
        ...(sectionsEntry.arrays.get('SECTION_ELEMENTS') ?? []),
      ].map((x) => x.tagName),
    ),
    'mason-design-system': new Set(),
  };

  const priorityOrder = [
    'mason-design-system/icons',
    'mason-design-system/atoms',
    'mason-design-system/mobile',
    'mason-design-system/dashboard',
    'mason-design-system/molecules',
    'mason-design-system/organisms',
    'mason-design-system/sections',
    'mason-design-system',
  ];

  const siteCatalog = parseSiteCatalog();
  const templates = parseSiteTemplates();

  const modules = [];
  const tagMap = new Map();

  for (const { tier, items } of tierLists) {
    for (const item of items) {
      if (tagMap.has(item.tagName)) continue;
      subpathSets['mason-design-system'].add(item.tagName);

      if (!item.sourcePath) {
        throw new Error(`Could not resolve sourcePath for ${item.tagName} (${item.className})`);
      }

      const meta = extractComponentMetadata(item.sourcePath, item.className, item.tagName);
      const siteInfo = siteCatalog.get(item.tagName);
      const subpaths = priorityOrder.filter((sp) => subpathSets[sp].has(item.tagName));
      const recommendedSubpath = subpaths[0] ?? 'mason-design-system';
      const docs = docsFor(item.tagName);

      const declaration = {
        kind: 'class',
        name: item.className,
        tagName: item.tagName,
        customElement: true,
        tier,
        path: item.sourcePath,
        summary: siteInfo?.summary || meta.jsdocSummary || `${item.className} custom element.`,
        storybookId: siteInfo?.storybookId || '',
        subpaths,
        recommendedSubpath,
        attributes: withDescriptions(meta.attributes, docs.attributes),
        members: meta.members,
        events: withDescriptions(meta.events, docs.events),
        slots: withDescriptions(meta.slots, docs.slots),
        cssParts: meta.cssParts,
        cssProperties: docs.cssProperties ?? [],
        hasAgentState: meta.hasAgentState,
        houseRules: meta.houseRules,
      };

      tagMap.set(item.tagName, declaration);
      modules.push({
        kind: 'javascript-module',
        path: item.sourcePath,
        declarations: [declaration],
        exports: [
          {
            kind: 'js',
            name: item.className,
            declaration: { name: item.className, module: item.sourcePath },
          },
          {
            kind: 'custom-element-definition',
            name: item.tagName,
            declaration: { name: item.className, module: item.sourcePath },
          },
        ],
      });
    }
  }

  if (tagMap.size !== 123) {
    throw new Error(`Expected 123 custom elements, found ${tagMap.size}`);
  }

  if (templates.length !== 5) {
    throw new Error(`Expected 5 page templates, found ${templates.length}`);
  }
  for (const tpl of templates) {
    if (!tpl.htmlSnippet || !tpl.esmSnippet || !tpl.subpaths?.length) {
      throw new Error(`Incomplete template metadata for "${tpl.slug}"`);
    }
    for (const tag of tpl.tags) {
      if (!tagMap.has(tag)) {
        throw new Error(`Unknown template tag "${tag}" in "${tpl.slug}"`);
      }
    }
  }

  const subpathTags = {};
  for (const [sp, set] of Object.entries(subpathSets)) {
    subpathTags[sp] = [...set].sort();
  }

  const manifest = {
    schemaVersion: '1.0.0',
    readme: 'README.md',
    mason: {
      name: pkg.name,
      version: pkg.version,
      tagCount: tagMap.size,
      subpaths: Object.keys(pkg.exports).map((k) =>
        k === '.' ? 'mason-design-system' : `mason-design-system/${k.slice(2)}`,
      ),
      subpathTags,
      imperativeHelpers: ['toast.show', 'confirmDialog', 'fxTransition', 'createSpring', 'registerAll'],
      templates,
    },
    modules,
  };

  return { manifest, tagMap, templates };
}

function classifyTokenGroup(name) {
  if (name.startsWith('--fx-surface') || name === '--fx-highlight') return 'surface';
  if (name.startsWith('--fx-ink')) return 'ink';
  if (name.startsWith('--fx-border')) return 'border';
  if (name.startsWith('--fx-accent') || name === '--fx-on-accent' || name === '--fx-ring') return 'accent';
  if (
    name === '--fx-on-danger' ||
    name.startsWith('--fx-danger') ||
    name.startsWith('--fx-success') ||
    name.startsWith('--fx-warning') ||
    name.startsWith('--fx-info')
  ) {
    return 'semantic';
  }
  if (name.startsWith('--fx-radius')) return 'radius';
  if (name.startsWith('--fx-shadow') || name.startsWith('--fx-sheen') || name.startsWith('--fx-press')) {
    return 'elevation';
  }
  if (
    name.startsWith('--fx-font') ||
    name.startsWith('--fx-text') ||
    name.startsWith('--fx-leading') ||
    name.startsWith('--fx-tracking') ||
    name.startsWith('--fx-weight') ||
    name === '--fx-numeric'
  ) {
    return 'typography';
  }
  if (name.startsWith('--fx-agent')) return 'agentState';
  return 'motion';
}

function extractCssVars(blockText) {
  const vars = {};
  const cleaned = blockText.replace(/\/\*[\s\S]*?\*\//g, '');
  const propRe = /(--fx-[a-z0-9-]+)\s*:\s*([^;]+);/g;
  for (const m of cleaned.matchAll(propRe)) {
    vars[m[1]] = m[2].replace(/\s+/g, ' ').trim();
  }
  return vars;
}

function buildTokensManifest() {
  const css = readText('src/tokens/tokens.css');
  const supportsIdx = css.indexOf('@supports');
  const baseCss = supportsIdx >= 0 ? css.slice(0, supportsIdx) : css;
  const oklchCss = supportsIdx >= 0 ? css.slice(supportsIdx) : '';

  const lightMatch = baseCss.match(/:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\}/);
  const darkMatch = baseCss.match(/\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/);

  const oklchLightMatch = oklchCss.match(/:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\s*\}/);
  const oklchDarkMatch = oklchCss.match(/\[data-theme="dark"\]\s*\{([\s\S]*?)\n\s*\}/);

  const lightVars = extractCssVars(lightMatch ? lightMatch[1] : '');
  const darkVars = extractCssVars(darkMatch ? darkMatch[1] : '');
  const oklchLightVars = extractCssVars(oklchLightMatch ? oklchLightMatch[1] : '');
  const oklchDarkVars = extractCssVars(oklchDarkMatch ? oklchDarkMatch[1] : '');

  const groups = {
    surface: {},
    ink: {},
    border: {},
    accent: {},
    semantic: {},
    radius: {},
    elevation: {},
    typography: {},
    motion: {},
    agentState: {},
  };

  const allKeys = new Set([...Object.keys(lightVars), ...Object.keys(darkVars)]);
  for (const key of allKeys) {
    const group = classifyTokenGroup(key);
    groups[group][key] = {
      light: lightVars[key] ?? null,
      dark: darkVars[key] ?? lightVars[key] ?? null,
      ...(oklchLightVars[key] || oklchDarkVars[key]
        ? {
            oklch: {
              light: oklchLightVars[key] ?? null,
              dark: oklchDarkVars[key] ?? null,
            },
          }
        : {}),
    };
  }

  return {
    version: pkg.version,
    source: 'src/tokens/tokens.css',
    themes: ['dark', 'light'],
    groups,
    accentPresets: {
      indigo: { label: 'Indigo', accent: '#4f46e5', onAccent: '#ffffff' },
      emerald: { label: 'Emerald', accent: '#047857', onAccent: '#ffffff' },
      vermilion: { label: 'Vermilion', accent: '#dc2626', onAccent: '#ffffff' },
      amber: { label: 'Amber', accent: '#f59e0b', onAccent: '#111214' },
      cyan: { label: 'Cyan', accent: '#0e7490', onAccent: '#ffffff' },
    },
    /** Component-scoped tokens (not theme colors, so they live outside groups). */
    componentTokens: {
      '--fx-close-size': {
        default: '34px',
        coarsePointer: '44px',
        components: ['fx-close-button', 'fx-dialog', 'fx-drawer'],
        description: 'Square close-button hit target; overrides `size` variants.',
      },
      '--fx-toast-offset-top': {
        default: 'calc(16px + env(safe-area-inset-top, 0px))',
        components: ['fx-toast-stack'],
        description: 'Top inset for `top-right` / `top-center` toast stacks.',
      },
      '--fx-toast-offset-bottom': {
        default: 'calc(16px + env(safe-area-inset-bottom, 0px))',
        components: ['fx-toast-stack'],
        description: 'Bottom inset for `bottom-right` / `bottom-center` toast stacks.',
      },
      '--fx-toast-offset-inline': {
        default: '16px',
        components: ['fx-toast-stack'],
        description: 'Inline inset on every toast position; constrains stack width.',
      },
      '--fx-bottom-nav-label-size': {
        default: '11px',
        components: ['fx-bottom-nav'],
        description: 'Inactive label font size.',
      },
      '--fx-bottom-nav-label-weight': {
        default: '500',
        components: ['fx-bottom-nav'],
        description: 'Inactive label font weight.',
      },
      '--fx-bottom-nav-active-label-size': {
        default: 'var(--fx-bottom-nav-label-size)',
        components: ['fx-bottom-nav'],
        description: 'Active label font size.',
      },
      '--fx-bottom-nav-active-label-weight': {
        default: '600',
        components: ['fx-bottom-nav'],
        description: 'Active label font weight.',
      },
    },
  };
}

function buildMigrationManifest(tagMap) {
  const validSubpaths = new Set(
    Object.keys(pkg.exports).map((k) =>
      k === '.' ? 'mason-design-system' : `mason-design-system/${k.slice(2)}`,
    ),
  );

  for (const pattern of MIGRATION_PATTERNS) {
    if (!validSubpaths.has(pattern.subpath)) {
      throw new Error(
        `Invalid subpath "${pattern.subpath}" in migration-map-data.mjs for pattern "${pattern.id}"`,
      );
    }
    for (const target of pattern.targets) {
      if (!tagMap.has(target)) {
        throw new Error(
          `Unknown target tag "${target}" in migration-map-data.mjs for pattern "${pattern.id}"`,
        );
      }
    }
  }

  return {
    version: pkg.version,
    ecosystems: ECOSYSTEMS,
    patternCount: MIGRATION_PATTERNS.length,
    patterns: MIGRATION_PATTERNS,
    tokens: TOKEN_CROSSWALK,
  };
}

function buildLlmsTxt(manifest, tagMap, templates) {
  const lines = [];
  lines.push(`# Mason Design System (v${pkg.version})`);
  lines.push('');
  lines.push(
    'Framework-agnostic Web Components (`<fx-*>`) with Shadow DOM, OKLCH materiality, interruptible GSAP spring physics, and A2UI v0.9.1 support.',
  );
  lines.push('');
  lines.push('## Install & Theme Setup');
  lines.push('```bash');
  lines.push('npm install mason-design-system');
  lines.push('```');
  lines.push('1. Import `mason-design-system/tokens.css` once at your app root.');
  lines.push('2. Set `data-theme="dark"` or `data-theme="light"` on `<html>`.');
  lines.push(
    '3. When overriding `--fx-accent`, always pair `--fx-on-accent` (`#ffffff` for indigo `#4f46e5`, emerald `#047857`, vermilion `#dc2626`, cyan `#0e7490`; `#111214` for amber `#f59e0b`).',
  );
  lines.push('');
  lines.push('## Subpath Exports');
  lines.push('- `mason-design-system` — full barrel (all 123 tags + helpers)');
  lines.push('- `mason-design-system/atoms` — 38 atomic primitives');
  lines.push('- `mason-design-system/molecules` — 47 composed controls');
  lines.push('- `mason-design-system/organisms` — 21 workspace organisms');
  lines.push('- `mason-design-system/sections` — 17 page sections');
  lines.push('- `mason-design-system/dashboard` — 28 curated SaaS/ops components (+21 transitive deps)');
  lines.push('- `mason-design-system/mobile` — 20 curated mobile/PWA components (+5 transitive deps)');
  lines.push('- `mason-design-system/icons` — `<fx-icon>`, 2,590 icons, `registerLucideLibrary()`');
  lines.push('- `mason-design-system/kinetic` — pure spring physics & `fxTransition`');
  lines.push('- `mason-design-system/weaver` — browser A2UI v0.9.1 runtime (`createMasonWebRuntime`)');
  lines.push('- `mason-design-system/weaver/catalogs` — pure-Node/Edge A2UI catalogs & `getMasonPrompt()`');
  lines.push('- `mason-design-system/react` — zero-runtime React 17/18/19 JSX `IntrinsicElements` types');
  lines.push('');
  lines.push('## 5 Engineering House Rules & Imperative Helpers');
  lines.push('1. Scope `[popover]` display rules to `:popover-open`.');
  lines.push('2. Include `[hidden] { display: none !important; }` when mixing `display` with `hidden`.');
  lines.push('3. Repaint interactive grids/calendars/tables in place (preserve focus).');
  lines.push('4. Filter `composedPath()` with `n instanceof Node` before `contains()`.');
  lines.push(
    '5. Never shadow native `HTMLElement` properties (`title`, `hidden`, `remove`, `slot`, `prefix`): use `headline="..."` on `<fx-hero>`, `heading="..."` on `<fx-dialog>`, `<fx-drawer>`, `<fx-alert>`, `<fx-empty-state>`, `<fx-list-item>`, `<fx-action-sheet>`, `<fx-popover>`, `<fx-confirm-dialog>`, `<fx-description-list>`, `page-title="..."` on `<fx-navbar>`, and `value-prefix="..."` on `<fx-stat-card>`.',
  );
  lines.push(
    '- Imperative helpers: `await confirmDialog({ heading, variant: "danger", confirmLabel: "Delete" })` (add `confirmText` only for opt-in type-to-confirm irreversible actions) and `toast.show({ title, variant })`.',
  );
  lines.push('');
  lines.push('## Mobile Shell Ergonomics');
  lines.push(
    '- `<fx-bottom-nav>` items accept `kind: "nav" | "action"`, `href`, and `ariaLabel` in addition to `id`, `label`, `icon`, `badge`, `dot`, and `disabled`. Action items fire `fx-action` (`detail: { id, value, item }`) and never change `value`. `href` nav items render `<a href>` with `aria-current="page"` and a cancelable `fx-change` for SPA routers. Arrow keys / Home / End move roving focus only; Enter or Space activates. Style labels with `--fx-bottom-nav-label-size|weight` and `--fx-bottom-nav-active-label-size|weight` (plus `part="label"`).',
  );
  lines.push(
    '- `<fx-sidebar>` exposes `header`, `footer`, and an unnamed default `<slot>` inside its scrollable body. The default slot can replace or sit alongside `items`.',
  );
  lines.push(
    '- `<fx-toast-stack>` positions: `bottom-right` (default), `top-right`, `bottom-center`, and `top-center`. Offsets: `--fx-toast-offset-top`, `--fx-toast-offset-bottom`, `--fx-toast-offset-inline` (top offsets include `env(safe-area-inset-top)`).',
  );
  lines.push(
    '- `--fx-close-size` sets the close-button hit target on `<fx-close-button>`, `<fx-dialog>`, and `<fx-drawer>` (default `34px`; `44px` on coarse pointers and narrow dialog/drawer viewports).',
  );
  lines.push(
    '- `<fx-drawer side="bottom">` detents: `detents="half,full"` (= `0.5,0.92`) or explicit ratios such as `detents="0.4,0.75,0.92"`. `active-detent` is the zero-based index and mirrors to the handle’s `aria-valuenow`; drag/keyboard changes emit `fx-detent-change` (`detail: { index, detent }`). Dragging below the lowest detent emits cancelable `fx-request-close` (`detail: { reason: "drag" }`).',
  );
  lines.push('');
  lines.push('## Touch & Input Ergonomics');
  lines.push(
    '- `<fx-swipe-row label="...">` sets `role="group"` + `aria-label` on the row (never `title=`). Closed action trays are `inert` + `aria-hidden="true"` and leave the tab order; opening removes both, closing restores them. Danger actions use `var(--fx-danger)` with `var(--fx-on-danger)` (4.79:1) and open-tray buttons keep `var(--fx-ring)` on `:focus-visible`.',
  );
  lines.push(
    '- `<fx-search-input>` and `<fx-input>` forward `focus()`, `blur()`, `select()`, `setSelectionRange(start, end, direction)`, `selectionStart`, `selectionEnd`, and `selectionDirection` to the internal `<input>` (getters return `null` before render; early `focus()` queues until connection).',
  );
  lines.push(
    '- `<fx-action-sheet>` items accept `ariaLabel` for fuller screen-reader context (`{ id, label: "Edit", ariaLabel: "Edit Annual Gala" }`). `escape`, `backdrop`, and `cancel` emit cancelable `fx-request-close` (`detail: { reason }`); closing restores focus across shadow roots unless an action handler moved focus (for example into `confirmDialog()`).',
  );
  lines.push(
    '- `<fx-button variant="danger">` uses `var(--fx-danger)` with `var(--fx-on-danger)` (4.79:1 Light and Dark) and composes `var(--fx-ring)` on `:focus-visible`.',
  );
  lines.push('');
  lines.push('## Forms, Tabs & List Actions');
  lines.push(
    '- `<fx-button loading>` keeps keyboard focus: it sets `aria-disabled="true"` + `aria-busy="true"` instead of native `disabled`, and blocks click/Enter/Space/submit until loading ends.',
  );
  lines.push(
    '- `<fx-select>` accepts `{ value: "", label: "All" }` as a real option; selecting it renders its label (not the placeholder) and emits `fx-change` with `{ value: "" }`.',
  );
  lines.push(
    '- `<fx-tabs activation="manual" label="Report sections">` moves roving focus with Arrow/Home/End without changing `value`; Enter/Space selects. `label` sets `aria-label` on `role="tablist"`.',
  );
  lines.push(
    '- `<fx-combobox>` exposes a live `options` property (`el.options = [{ value, label }]`) in addition to the JSON `options` attribute; both read back through the same getter.',
  );
  lines.push(
    '- `<fx-list-item interactive>` renders `slot="actions"` outside its primary interactive region: zero nested buttons, action clicks never trigger the row, and both targets keep `var(--fx-ring)`.',
  );
  lines.push(
    '- `<fx-checkbox description="...">` (or `<span slot="description">`) renders muted helper text and wires it through `aria-describedby` on the internal checkbox.',
  );
  lines.push(
    '- `<fx-empty-state icon="none">` / `icon=""` renders no icon and no gap; omit `icon` for the same clean layout. `icon-library="zynra"` forwards to the internal `<fx-icon>`.',
  );
  lines.push(
    '- `<fx-badge tone="neutral|accent|success|warning|danger|info">` is independent from `variant` and meets >= 4.5:1 text contrast in Light and Dark.',
  );
  lines.push(
    '- `agent-state` is the string enum `\'idle\' | \'thinking\' | \'streaming\' | \'updated\' | \'needs-approval\'` (never boolean) on `<fx-card>`, `<fx-surface>`, `<fx-stat-card>`, `<fx-chart>`, and `<fx-data-table>`.',
  );
  lines.push('');
  lines.push('## CLI & MCP Commands');
  lines.push('- `npx mason-design-system init` — detect framework/UI library, create `mason.setup.css`, `mason-jsx.d.ts`, `.mcp.json`, install skills');
  lines.push('- `npx mason-design-system info <tag-or-query>` — inspect attributes, events, slots, parts, and snippets');
  lines.push('- `npx mason-design-system map <query> --from <shadcn|mui|chakra|bootstrap|ionic|html>` — component & `--tokens` crosswalk');
  lines.push('- `npx mason-design-system audit [--strict]` — static check for unknown tags, missing imports, House Rule #5, and HTML sinks');
  lines.push('- `npx mason-design-system skills install` — install `mason-migrate`, `mason-build`, `mason-mobile`, `mason-weaver`');
  lines.push('- `npx mason-design-system mcp` — start zero-dependency stdio MCP server (6 tools, 4 resources, 4 prompts)');
  lines.push('- `npx mason-design-system mcp --print-config` — print `.mcp.json` / client MCP config snippet');
  lines.push('');
  lines.push('## 5 Full Page Templates');
  for (const tpl of templates) {
    lines.push(`- **${tpl.title}** (\`${tpl.slug}\`, \`${tpl.subpath}\`): ${tpl.summary}`);
  }
  lines.push('');
  lines.push(`## All ${tagMap.size} Custom Elements`);

  const tiers = [
    ['atoms', 'Atoms (38)'],
    ['molecules', 'Molecules & Controls (47)'],
    ['organisms', 'Organisms (21)'],
    ['sections', 'Sections (17)'],
  ];

  for (const [tierKey, tierLabel] of tiers) {
    lines.push('');
    lines.push(`### ${tierLabel}`);
    for (const decl of tagMap.values()) {
      if (decl.tier !== tierKey) continue;
      const shortSubpath = decl.recommendedSubpath.replace('mason-design-system', '.');
      lines.push(`- \`<${decl.tagName}>\` (\`${shortSubpath}\`): ${decl.summary}`);
    }
  }

  return lines.join('\n') + '\n';
}

await fs.promises.mkdir(distDir, { recursive: true });

const { manifest, tagMap, templates } = buildCustomElementsManifest();
const tokensManifest = buildTokensManifest();
const migrationManifest = buildMigrationManifest(tagMap);
const llmsTxt = buildLlmsTxt(manifest, tagMap, templates);

fs.writeFileSync(path.join(distDir, 'custom-elements.json'), JSON.stringify(manifest, null, 2));
fs.writeFileSync(path.join(distDir, 'tokens.json'), JSON.stringify(tokensManifest, null, 2));
fs.writeFileSync(path.join(distDir, 'migration-map.json'), JSON.stringify(migrationManifest, null, 2));
fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsTxt);

console.log(
  `generated manifests: custom-elements.json (${tagMap.size} tags), tokens.json, migration-map.json (${migrationManifest.patternCount} patterns), llms.txt (${llmsTxt.length} chars)`,
);
