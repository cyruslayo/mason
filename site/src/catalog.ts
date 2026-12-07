import type { ComponentMeta, ComponentSpec, Tier } from './catalog-types';
import { ATOM_SPECS } from './previews-atoms';
import { MOLECULE_SPECS } from './previews-molecules';
import { ORGANISM_SPECS } from './previews-organisms';
import { SECTION_SPECS } from './previews-sections';

export type { ComponentMeta, ComponentSpec, Subpath, Tier } from './catalog-types';

export const TIER_ORDER: readonly Tier[] = [
  'Atoms',
  'Molecules & Controls',
  'Organisms',
  'Sections',
];

export const TIER_META: Record<Tier, { label: string; icon: string; summary: string }> = {
  Atoms: {
    label: 'Atoms',
    icon: 'lucide:atom',
    summary: '38 foundational primitives: buttons, FABs, inputs, badges, icons, and shader surfaces.',
  },
  'Molecules & Controls': {
    label: 'Molecules & Controls',
    icon: 'lucide:boxes',
    summary: '42 composed controls: touch lists, swipe rows, action sheets, pickers, dialogs, and cards.',
  },
  Organisms: {
    label: 'Organisms',
    icon: 'lucide:layout-dashboard',
    summary: '20 workspace organisms: adaptive app shells, bottom nav, carousels, charts, and tables.',
  },
  Sections: {
    label: 'Sections',
    icon: 'lucide:panels-top-left',
    summary: '17 full-width page sections: heroes, pricing tables, kanban boards, and footers.',
  },
};

const toClassName = (tag: string): string =>
  tag
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

const buildEsmSnippet = (spec: ComponentSpec): string => {
  const pkgSubpath = spec.subpath.replace(/^mason/, 'mason-design-system');
  const className = toClassName(spec.tag);
  const lines = [
    "import 'mason-design-system/tokens.css';",
    `import '${pkgSubpath}';`,
  ];
  if (spec.tag === 'fx-icon') {
    lines.push(`import { registerLucideLibrary } from '${pkgSubpath}';`);
    lines.push('');
    lines.push('registerLucideLibrary();');
  } else {
    lines.push(`// Class export: ${className}`);
  }
  lines.push('');
  lines.push(`const el = document.createElement('${spec.tag}');`);
  if (spec.hasAgentState) {
    lines.push("el.setAttribute('agent-state', 'idle');");
  }
  lines.push('document.body.append(el);');
  return lines.join('\n');
};

const ALL_SPECS: ComponentSpec[] = [
  ...ATOM_SPECS,
  ...MOLECULE_SPECS,
  ...ORGANISM_SPECS,
  ...SECTION_SPECS,
];

export const CATALOG: readonly ComponentMeta[] = ALL_SPECS.map((spec) => ({
  ...spec,
  htmlSnippet: spec.htmlSnippet ?? `<${spec.tag}></${spec.tag}>`,
  esmSnippet: buildEsmSnippet(spec),
}));

export const BY_TAG: ReadonlyMap<string, ComponentMeta> = new Map(
  CATALOG.map((item) => [item.tag, item]),
);

export const BY_TIER: Record<Tier, ComponentMeta[]> = {
  Atoms: CATALOG.filter((c) => c.tier === 'Atoms'),
  'Molecules & Controls': CATALOG.filter((c) => c.tier === 'Molecules & Controls'),
  Organisms: CATALOG.filter((c) => c.tier === 'Organisms'),
  Sections: CATALOG.filter((c) => c.tier === 'Sections'),
};
