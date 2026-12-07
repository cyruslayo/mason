import fs from 'node:fs';
import path from 'node:path';
import {
  SKILLS_DIR,
  loadCustomElements,
  loadDistFileRaw,
  loadTokensManifest,
} from '../manifests.mjs';
import { getComponentInfo, searchComponents } from '../commands/info.mjs';
import { mapFromLibrary } from '../commands/map.mjs';
import { auditProject } from '../commands/audit.mjs';

export class McpError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export const TOOLS = [
  {
    name: 'search_components',
    description:
      'Search Mason Design System custom elements (<fx-*>) by keyword, tier, subpath, or agent-state support.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword to match tagName, class name, summary, or tier.' },
        tier: {
          type: 'string',
          enum: ['atoms', 'molecules', 'organisms', 'sections'],
          description: 'Filter by atomic design tier.',
        },
        subpath: {
          type: 'string',
          description: 'Filter by subpath export (e.g. "mason-design-system/dashboard" or "mobile").',
        },
        hasAgentState: {
          type: 'boolean',
          description: 'Filter to components supporting the A2UI agent-state attribute.',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_component',
    description:
      'Get full metadata (attributes, members, events, slots, cssParts, subpaths, House Rules, and HTML/ESM snippets) for a <fx-*> element.',
    inputSchema: {
      type: 'object',
      properties: {
        tag: {
          type: 'string',
          description: 'Custom element tag name, e.g. "fx-tree-view" or "tree-view".',
        },
      },
      required: ['tag'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_tokens',
    description:
      'Read Mason OKLCH design tokens by group and/or inspect WCAG 2.1 AA accent + on-accent presets.',
    inputSchema: {
      type: 'object',
      properties: {
        group: {
          type: 'string',
          description:
            'Optional token group (surface, ink, border, accent, semantic, radius, elevation, typography, motion, agentState).',
        },
        accent: {
          type: 'string',
          enum: ['indigo', 'emerald', 'vermilion', 'amber', 'cyan'],
          description: 'Optional WCAG-verified accent preset key.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_template',
    description:
      'List all 5 Mason Full Page Templates or fetch full metadata, htmlSnippet, esmSnippet, and required subpaths for one template.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          enum: ['saas-app-shell', 'mobile-pwa', 'workspace-settings', 'auth-onboarding', 'ai-workspace'],
          description: 'Optional template slug. Omit to list all 5 templates.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'map_from_library',
    description:
      'Map incumbent UI library components or CSS tokens (shadcn, MUI, Chakra, Bootstrap, Ionic, HTML) to Mason <fx-*> elements and --fx-* tokens.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Component or pattern name (e.g. "AlertDialog", "Tabs").' },
        from: {
          type: 'string',
          enum: ['shadcn', 'mui', 'chakra', 'bootstrap', 'ionic', 'html'],
          description: 'Source ecosystem.',
        },
        tokens: {
          type: 'boolean',
          description: 'When true, return CSS variable / token crosswalk instead of component patterns.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'audit_workspace',
    description:
      'Run Mason static auditor on a workspace directory to check unknown <fx-*> tags, missing subpath imports, House Rule #5, accent contrast, and HTML sinks.',
    inputSchema: {
      type: 'object',
      properties: {
        dir: {
          type: 'string',
          description: 'Target directory to scan (defaults to current working directory).',
        },
        strict: {
          type: 'boolean',
          description: 'When true, warnings also fail the audit.',
        },
      },
      additionalProperties: false,
    },
  },
];

const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

export const RESOURCES = [
  {
    uri: 'mason://llms.txt',
    name: 'Mason llms.txt',
    description: 'Token-efficient Markdown orientation guide for all 123 Mason elements, 5 templates, and House Rules.',
    mimeType: 'text/markdown',
    distFile: 'llms.txt',
  },
  {
    uri: 'mason://custom-elements',
    name: 'Mason Custom Elements Manifest',
    description: 'Full Custom Elements Manifest (schemaVersion 1.0.0) for all 123 <fx-*> tags and 5 page templates.',
    mimeType: 'application/json',
    distFile: 'custom-elements.json',
  },
  {
    uri: 'mason://tokens',
    name: 'Mason Design Tokens Manifest',
    description: 'Structured --fx-* tokens across dark/light themes, OKLCH derivations, and 5 WCAG accent presets.',
    mimeType: 'application/json',
    distFile: 'tokens.json',
  },
  {
    uri: 'mason://migration-map',
    name: 'Mason Migration Crosswalk',
    description: 'Source-validated component and token crosswalk from shadcn, MUI, Chakra, Bootstrap, Ionic, and HTML.',
    mimeType: 'application/json',
    distFile: 'migration-map.json',
  },
];

const RESOURCE_BY_URI = new Map(RESOURCES.map((r) => [r.uri, r]));

const PROMPT_DEFS = [
  {
    name: 'mason-migrate',
    arguments: [
      {
        name: 'sourceLibrary',
        description: 'Source UI library being migrated (shadcn, mui, chakra, bootstrap, ionic, html).',
        required: false,
      },
    ],
  },
  {
    name: 'mason-build',
    arguments: [
      {
        name: 'template',
        description: 'Optional starter template slug (e.g. saas-app-shell, workspace-settings).',
        required: false,
      },
    ],
  },
  {
    name: 'mason-mobile',
    arguments: [
      {
        name: 'platform',
        description: 'Target mobile runtime (pwa or capacitor).',
        required: false,
      },
    ],
  },
  {
    name: 'mason-weaver',
    arguments: [
      {
        name: 'pack',
        description: 'A2UI v0.9.1 catalog pack (core, dashboard, editorial, mobile).',
        required: false,
      },
    ],
  },
];

function parseSkillFile(skillName) {
  const filePath = path.join(SKILLS_DIR, skillName, 'SKILL.md');
  if (!fs.existsSync(filePath)) {
    throw new McpError(-32602, `Skill file not found for prompt "${skillName}".`);
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  let description = '';
  let body = raw;
  if (fm) {
    const descMatch = fm[1].match(/^description:\s*(.+)$/m);
    if (descMatch) description = descMatch[1].trim().replace(/^['"]|['"]$/g, '');
    body = raw.slice(fm[0].length).trim();
  }
  return { description, body };
}

export function listPrompts() {
  return PROMPT_DEFS.map((def) => {
    const { description } = parseSkillFile(def.name);
    return {
      name: def.name,
      description,
      arguments: def.arguments,
    };
  });
}

export function getPrompt(name, args = {}) {
  if (typeof name !== 'string' || !name.trim()) {
    throw new McpError(-32602, 'Prompt name is required.');
  }
  const def = PROMPT_DEFS.find((p) => p.name === name);
  if (!def) {
    throw new McpError(-32602, `Unknown prompt "${name}".`);
  }
  const { description, body } = parseSkillFile(def.name);
  const argEntries = Object.entries(args ?? {}).filter(
    ([, v]) => v !== undefined && v !== null && String(v).trim() !== '',
  );
  const contextHeader =
    argEntries.length > 0
      ? `Context:\n${argEntries.map(([k, v]) => `- ${k}: ${String(v)}`).join('\n')}\n\n`
      : '';

  return {
    description,
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `${contextHeader}${body}`,
        },
      },
    ],
  };
}

export function readResource(uri) {
  if (typeof uri !== 'string' || !uri.trim()) {
    throw new McpError(-32602, 'Resource URI is required.');
  }
  const resource = RESOURCE_BY_URI.get(uri);
  if (!resource) {
    throw new McpError(-32602, `Unknown resource URI "${uri}".`);
  }
  const text = loadDistFileRaw(resource.distFile);
  return {
    contents: [
      {
        uri: resource.uri,
        mimeType: resource.mimeType,
        text,
      },
    ],
  };
}

function textResult(data, isError = false) {
  return {
    content: [
      {
        type: 'text',
        text: typeof data === 'string' ? data : JSON.stringify(data, null, 2),
      },
    ],
    ...(isError ? { isError: true } : {}),
  };
}

export function callTool(name, args = {}, ctx = {}) {
  if (typeof name !== 'string' || !name.trim()) {
    throw new McpError(-32602, 'Tool name is required.');
  }
  const tool = TOOL_BY_NAME.get(name);
  if (!tool) {
    throw new McpError(-32602, `Unknown tool "${name}".`);
  }
  if (args !== null && typeof args !== 'object') {
    throw new McpError(-32602, 'Tool arguments must be an object.');
  }
  const safeArgs = args ?? {};

  for (const reqKey of tool.inputSchema.required ?? []) {
    const val = safeArgs[reqKey];
    if (val === undefined || val === null || (typeof val === 'string' && val.trim() === '')) {
      throw new McpError(-32602, `Missing required parameter "${reqKey}" for tool "${name}".`);
    }
  }

  switch (name) {
    case 'search_components': {
      const results = searchComponents({
        query: safeArgs.query,
        tier: safeArgs.tier,
        subpath: safeArgs.subpath,
        hasAgentState: safeArgs.hasAgentState,
        limit: safeArgs.limit,
      });
      return textResult({ count: results.length, components: results });
    }

    case 'get_component': {
      if (typeof safeArgs.tag !== 'string') {
        throw new McpError(-32602, 'Parameter "tag" must be a string.');
      }
      const info = getComponentInfo(safeArgs.tag);
      if (!info.found) {
        return textResult(
          {
            error: `Unknown Mason component "${safeArgs.tag}".`,
            suggestions: info.suggestions,
          },
          true,
        );
      }
      return textResult({
        ...info.element,
        htmlSnippet: info.htmlSnippet,
        esmSnippet: info.esmSnippet,
      });
    }

    case 'get_tokens': {
      const manifest = loadTokensManifest();
      const groupKey = typeof safeArgs.group === 'string' ? safeArgs.group.trim() : '';
      const accentKey = typeof safeArgs.accent === 'string' ? safeArgs.accent.trim().toLowerCase() : '';

      if (groupKey && !(groupKey in manifest.groups)) {
        return textResult(
          {
            error: `Unknown token group "${groupKey}".`,
            availableGroups: Object.keys(manifest.groups),
          },
          true,
        );
      }
      if (accentKey && !(accentKey in manifest.accentPresets)) {
        return textResult(
          {
            error: `Unknown accent preset "${accentKey}".`,
            availableAccents: Object.keys(manifest.accentPresets),
          },
          true,
        );
      }

      return textResult({
        version: manifest.version,
        themes: manifest.themes,
        groups: groupKey ? { [groupKey]: manifest.groups[groupKey] } : manifest.groups,
        accentPresets: manifest.accentPresets,
        ...(accentKey ? { selectedAccent: { key: accentKey, ...manifest.accentPresets[accentKey] } } : {}),
      });
    }

    case 'get_template': {
      const cem = loadCustomElements();
      const templates = cem.mason?.templates ?? [];
      const slug = typeof safeArgs.slug === 'string' ? safeArgs.slug.trim() : '';
      if (!slug) {
        return textResult({
          count: templates.length,
          templates: templates.map((t) => ({
            slug: t.slug,
            title: t.title,
            category: t.category,
            summary: t.summary,
            subpaths: t.subpaths,
            storybookId: t.storybookId,
          })),
        });
      }
      const found = templates.find((t) => t.slug === slug);
      if (!found) {
        return textResult(
          {
            error: `Unknown template slug "${slug}".`,
            availableSlugs: templates.map((t) => t.slug),
          },
          true,
        );
      }
      return textResult(found);
    }

    case 'map_from_library': {
      const res = mapFromLibrary({
        query: safeArgs.query,
        from: safeArgs.from,
        tokens: Boolean(safeArgs.tokens),
      });
      if (!res.ok) {
        return textResult({ error: res.error, ecosystems: res.ecosystems }, true);
      }
      return textResult(res);
    }

    case 'audit_workspace': {
      const targetDir =
        typeof safeArgs.dir === 'string' && safeArgs.dir.trim()
          ? path.resolve(safeArgs.dir)
          : path.resolve(ctx.cwd ?? process.cwd());
      const strict = Boolean(safeArgs.strict);
      const report = auditProject(targetDir);
      const passed = report.errors.length === 0 && (!strict || report.warnings.length === 0);
      return textResult({
        dir: report.dir,
        scannedFiles: report.scannedFiles,
        strict,
        passed,
        errors: report.errors,
        warnings: report.warnings,
        info: report.info,
        usedTags: report.usedTags,
        importedSubpaths: report.importedSubpaths,
        recommendedSubpaths: report.optimalSubpaths,
      });
    }

    default:
      throw new McpError(-32602, `Unknown tool "${name}".`);
  }
}
