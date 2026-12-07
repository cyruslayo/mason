import fs from 'node:fs';
import path from 'node:path';
import { SKILLS_DIR } from '../manifests.mjs';

const TARGET_MAP = {
  agents: '.agents/skills',
  claude: '.claude/skills',
  cursor: '.cursor/skills',
  codex: '.codex/skills',
  gemini: '.gemini/skills',
};

export function listAvailableSkills() {
  if (!fs.existsSync(SKILLS_DIR)) return [];
  const entries = fs.readdirSync(SKILLS_DIR, { withFileTypes: true });
  const skills = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const skillFile = path.join(SKILLS_DIR, entry.name, 'SKILL.md');
    if (!fs.existsSync(skillFile)) continue;
    const raw = fs.readFileSync(skillFile, 'utf8');
    const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    let name = entry.name;
    let description = '';
    if (fm) {
      const nameMatch = fm[1].match(/^name:\s*(.+)$/m);
      const descMatch = fm[1].match(/^description:\s*(.+)$/m);
      if (nameMatch) name = nameMatch[1].trim().replace(/^['"]|['"]$/g, '');
      if (descMatch) description = descMatch[1].trim().replace(/^['"]|['"]$/g, '');
    }
    skills.push({ name, dirName: entry.name, description, sourcePath: skillFile });
  }
  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

function resolveTargets(targetFlag, targetDir) {
  if (targetFlag === 'all') {
    return Object.values(TARGET_MAP);
  }
  if (targetFlag && targetFlag !== 'auto') {
    if (!TARGET_MAP[targetFlag]) {
      throw new Error(
        `Unknown skills target "${targetFlag}". Expected one of: auto, all, ${Object.keys(TARGET_MAP).join(', ')}`,
      );
    }
    return [TARGET_MAP[targetFlag]];
  }

  // auto: always include .agents/skills plus any detected .claude / .cursor / .codex / .gemini
  const resolved = new Set(['.agents/skills']);
  for (const [key, rel] of Object.entries(TARGET_MAP)) {
    const dotDir = `.${key}`;
    if (key !== 'agents' && fs.existsSync(path.join(targetDir, dotDir))) {
      resolved.add(rel);
    }
  }
  return [...resolved];
}

export function installSkills({
  dir = process.cwd(),
  target = 'auto',
  dryRun = false,
} = {}) {
  const targetDir = path.resolve(dir);
  const skills = listAvailableSkills();
  const targetRoots = resolveTargets(target, targetDir);
  const installed = [];

  for (const relRoot of targetRoots) {
    for (const skill of skills) {
      const destDir = path.join(targetDir, relRoot, skill.dirName);
      const destFile = path.join(destDir, 'SKILL.md');
      if (!dryRun) {
        fs.mkdirSync(destDir, { recursive: true });
        fs.copyFileSync(skill.sourcePath, destFile);
      }
      installed.push({
        skill: skill.name,
        target: path.relative(targetDir, destFile).replace(/\\/g, '/'),
        written: !dryRun,
      });
    }
  }

  return { skills: skills.map((s) => s.name), targetRoots, installed, dryRun };
}

export function runSkillsCommand(args, flags) {
  const sub = args[0] ?? 'list';
  const json = Boolean(flags.json);
  const dryRun = Boolean(flags['dry-run']);
  const dir = typeof flags.dir === 'string' ? flags.dir : process.cwd();
  const target = typeof flags.target === 'string' ? flags.target : 'auto';

  if (sub === 'list') {
    const skills = listAvailableSkills().map(({ name, description }) => ({ name, description }));
    if (json) {
      console.log(JSON.stringify({ skills }, null, 2));
    } else {
      console.log('Available Mason agent skills:');
      for (const s of skills) {
        console.log(`  - ${s.name}: ${s.description}`);
      }
    }
    return 0;
  }

  if (sub === 'install') {
    const result = installSkills({ dir, target, dryRun });
    if (json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      const verb = dryRun ? 'Would install' : 'Installed';
      console.log(`${verb} ${result.skills.length} Mason skills (${result.skills.join(', ')}):`);
      for (const item of result.installed) {
        console.log(`  - ${item.target}`);
      }
    }
    return 0;
  }

  console.error(`Unknown skills subcommand "${sub}". Use "mason skills list" or "mason skills install".`);
  return 1;
}
