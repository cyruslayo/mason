import { loadPackageJson } from './manifests.mjs';
import { runInitCommand } from './commands/init.mjs';
import { runInfoCommand } from './commands/info.mjs';
import { runMapCommand } from './commands/map.mjs';
import { runAuditCommand } from './commands/audit.mjs';
import { runSkillsCommand } from './commands/skills.mjs';
import { runMcpCommand } from './commands/mcp.mjs';

function parseArgv(argv) {
  const positionals = [];
  const flags = {};

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--') {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (token.startsWith('--no-')) {
      flags[token.slice(5)] = false;
      continue;
    }
    if (token.startsWith('--')) {
      const eq = token.indexOf('=');
      if (eq >= 0) {
        flags[token.slice(2, eq)] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith('-')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
      continue;
    }
    if (token === '-h') {
      flags.help = true;
      continue;
    }
    if (token === '-v') {
      flags.version = true;
      continue;
    }
    positionals.push(token);
  }

  return { positionals, flags };
}

function printHelp(version) {
  console.log(`mason v${version} — Agent-First CLI for mason-design-system

Usage:
  mason <command> [options]

Commands:
  init [--dir <path>] [--theme dark|light] [--accent indigo|emerald|vermilion|amber|cyan] [--skills|--no-skills] [--mcp|--no-mcp] [--dry-run] [--yes] [--json]
      Detect framework & UI library, create mason.setup.css, mason-jsx.d.ts & .mcp.json, and install agent skills.

  info <tag-or-query> [--json]
      Inspect a <fx-*> custom element (attributes, events, slots, parts, subpath, snippets) or search all 123 tags & 5 templates.

  map [query] [--from shadcn|mui|chakra|bootstrap|ionic|html] [--tokens] [--json]
      Map incumbent UI components or CSS tokens onto Mason <fx-*> elements and --fx-* variables.

  audit [dir] [--strict] [--json]
      Audit project for unknown <fx-*> tags, missing subpath imports, House Rule #5 violations, accent contrast hazards, and HTML sinks.

  skills <list|install> [--target auto|claude|cursor|codex|gemini|agents|all] [--dir <path>] [--dry-run] [--json]
      List or install portable Mason SKILL.md agent playbooks.

  mcp [--print-config] [--client claude|cursor|codex|generic]
      Start the zero-dependency stdio MCP server (or print .mcp.json client config).
`);
}

export async function runCli(argv) {
  const pkg = loadPackageJson();
  const { positionals, flags } = parseArgv(argv);
  const cmd = positionals[0];
  const rest = positionals.slice(1);

  if (flags.version) {
    console.log(pkg.version);
    return 0;
  }

  if (!cmd || flags.help || cmd === 'help') {
    printHelp(pkg.version);
    return 0;
  }

  switch (cmd) {
    case 'init':
      return runInitCommand(rest, flags);
    case 'info':
      return runInfoCommand(rest, flags);
    case 'map':
      return runMapCommand(rest, flags);
    case 'audit':
      return runAuditCommand(rest, flags);
    case 'skills':
      return runSkillsCommand(rest, flags);
    case 'mcp':
      return runMcpCommand(rest, flags);
    default:
      console.error(`Unknown command "${cmd}". Run "mason --help" for usage.`);
      return 1;
  }
}
