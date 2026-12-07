import fs from 'node:fs';
import path from 'node:path';

function existsAny(dir, patterns) {
  for (const name of patterns) {
    if (fs.existsSync(path.join(dir, name))) return name;
  }
  return null;
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

export function detectProject(targetDir) {
  const dir = path.resolve(targetDir);
  const pkgPath = path.join(dir, 'package.json');
  const pkg = fs.existsSync(pkgPath) ? readJsonSafe(pkgPath) : null;
  const deps = {
    ...(pkg?.dependencies ?? {}),
    ...(pkg?.devDependencies ?? {}),
    ...(pkg?.peerDependencies ?? {}),
  };

  let framework = 'vanilla';
  if (deps.next || existsAny(dir, ['next.config.js', 'next.config.mjs', 'next.config.ts'])) {
    framework = 'nextjs';
  } else if (deps['@capacitor/core'] || existsAny(dir, ['capacitor.config.ts', 'capacitor.config.json'])) {
    framework = 'capacitor';
  } else if (deps.nuxt || existsAny(dir, ['nuxt.config.ts', 'nuxt.config.js'])) {
    framework = 'nuxt';
  } else if (deps.astro || existsAny(dir, ['astro.config.mjs', 'astro.config.ts'])) {
    framework = 'astro';
  } else if (deps['@sveltejs/kit'] || deps.svelte || existsAny(dir, ['svelte.config.js'])) {
    framework = 'svelte';
  } else if (deps.vue) {
    framework = 'vue';
  } else if (deps.react || deps['react-dom']) {
    framework = 'react';
  }

  const typescript =
    Boolean(deps.typescript) || fs.existsSync(path.join(dir, 'tsconfig.json'));

  const uiLibraries = [];
  const hasShadcnConfig = fs.existsSync(path.join(dir, 'components.json'));
  if (hasShadcnConfig || deps['class-variance-authority'] || deps['@radix-ui/react-dialog']) {
    uiLibraries.push('shadcn');
  }
  if (deps.tailwindcss) {
    uiLibraries.push('tailwind');
  }
  if (deps['@mui/material'] || deps['@mui/joy']) {
    uiLibraries.push('mui');
  }
  if (deps['@chakra-ui/react']) {
    uiLibraries.push('chakra');
  }
  if (deps.bootstrap || deps['react-bootstrap']) {
    uiLibraries.push('bootstrap');
  }
  if (deps['@ionic/react'] || deps['@ionic/vue'] || deps['@ionic/angular'] || deps['@ionic/core']) {
    uiLibraries.push('ionic');
  }
  if (uiLibraries.length === 0) {
    uiLibraries.push('html');
  }

  const agentDirs = [];
  for (const agent of ['.agents', '.claude', '.cursor', '.codex', '.gemini']) {
    if (fs.existsSync(path.join(dir, agent))) {
      agentDirs.push(agent);
    }
  }

  const hasSrcDir = fs.existsSync(path.join(dir, 'src'));

  return {
    dir,
    hasPackageJson: Boolean(pkg),
    framework,
    typescript,
    uiLibraries,
    primaryUiLibrary: uiLibraries[0],
    agentDirs,
    hasSrcDir,
  };
}
