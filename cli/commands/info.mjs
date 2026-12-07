import { findClosestTags, getAllDeclarations, loadCustomElements } from '../manifests.mjs';

export function getComponentInfo(tagRaw) {
  const cem = loadCustomElements();
  const decls = getAllDeclarations(cem);
  const normalized = String(tagRaw ?? '')
    .trim()
    .replace(/^<|>$/g, '')
    .toLowerCase();

  if (!normalized) {
    return { found: false, normalized: '', suggestions: [] };
  }

  const exact = decls.find(
    (d) => d.tagName === normalized || d.tagName === `fx-${normalized}`,
  );

  if (!exact) {
    const probe = normalized.startsWith('fx-') ? normalized : `fx-${normalized}`;
    const suggestions = findClosestTags(
      probe,
      decls.map((d) => d.tagName),
      3,
    );
    return { found: false, normalized, suggestions };
  }

  const attrsSample = exact.attributes
    .slice(0, 2)
    .map((a) => `${a.name}="..."`)
    .join(' ');
  const htmlSnippet = `<${exact.tagName}${attrsSample ? ' ' + attrsSample : ''}></${exact.tagName}>`;
  const esmSnippet = [
    "import 'mason-design-system/tokens.css';",
    `import { ${exact.name} } from '${exact.recommendedSubpath}';`,
  ].join('\n');

  return {
    found: true,
    element: exact,
    htmlSnippet,
    esmSnippet,
  };
}

export function searchComponents({
  query,
  tier,
  subpath,
  hasAgentState,
  limit,
} = {}) {
  const cem = loadCustomElements();
  const decls = getAllDeclarations(cem);
  const q = typeof query === 'string' ? query.trim().replace(/^<|>$/g, '').toLowerCase() : '';
  const tierNorm = typeof tier === 'string' ? tier.trim().toLowerCase() : '';
  const subpathNorm = typeof subpath === 'string' ? subpath.trim() : '';

  const filtered = decls.filter((d) => {
    if (tierNorm && d.tier !== tierNorm) return false;
    if (subpathNorm) {
      const fullSubpath = subpathNorm.startsWith('mason-design-system')
        ? subpathNorm
        : `mason-design-system/${subpathNorm.replace(/^\//, '')}`;
      if (!d.subpaths.includes(fullSubpath)) return false;
    }
    if (typeof hasAgentState === 'boolean' && d.hasAgentState !== hasAgentState) {
      return false;
    }
    if (q) {
      const matchesQuery =
        d.tagName.includes(q) ||
        d.name.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.tier.toLowerCase().includes(q);
      if (!matchesQuery) return false;
    }
    return true;
  });

  const sliced =
    typeof limit === 'number' && Number.isFinite(limit) && limit > 0
      ? filtered.slice(0, Math.floor(limit))
      : filtered;

  return sliced.map((d) => ({
    tagName: d.tagName,
    name: d.name,
    tier: d.tier,
    summary: d.summary,
    recommendedSubpath: d.recommendedSubpath,
    storybookId: d.storybookId,
    hasAgentState: d.hasAgentState,
  }));
}

export function runInfoCommand(args, flags) {
  const queryRaw = (args[0] ?? '').trim();
  const json = Boolean(flags.json);

  if (!queryRaw) {
    console.error('Usage: mason info <fx-tag-or-query> [--json]');
    return 1;
  }

  const info = getComponentInfo(queryRaw);
  if (info.found) {
    const { element: exact, htmlSnippet, esmSnippet } = info;
    const payload = {
      matchType: 'exact',
      element: exact,
      snippets: { html: htmlSnippet, esm: esmSnippet },
    };

    if (json) {
      console.log(JSON.stringify(payload, null, 2));
      return 0;
    }

    console.log(`<${exact.tagName}> (${exact.name}) — tier: ${exact.tier}`);
    console.log(`  Summary: ${exact.summary}`);
    console.log(`  Recommended subpath: ${exact.recommendedSubpath}`);
    console.log(`  All subpaths: ${exact.subpaths.join(', ')}`);
    if (exact.storybookId) console.log(`  Storybook ID: ${exact.storybookId}`);
    if (exact.attributes.length > 0) {
      console.log(
        `  Attributes (${exact.attributes.length}): ${exact.attributes
          .map((a) => `${a.name}:${a.type}`)
          .join(', ')}`,
      );
    }
    if (exact.events.length > 0) {
      console.log(`  Events: ${exact.events.map((e) => e.name).join(', ')}`);
    }
    if (exact.slots.length > 0) {
      console.log(
        `  Slots: ${exact.slots.map((s) => (s.name === '' ? '(default)' : s.name)).join(', ')}`,
      );
    }
    if (exact.cssParts.length > 0) {
      console.log(`  CSS Parts: ${exact.cssParts.map((p) => p.name).join(', ')}`);
    }
    if (exact.houseRules.length > 0) {
      for (const hr of exact.houseRules) {
        console.log(`  House Rule (${hr.rule}): ${hr.note}`);
      }
    }
    console.log(`  HTML: ${htmlSnippet}`);
    console.log(`  ESM:\n    ${esmSnippet.replace(/\n/g, '\n    ')}`);
    return 0;
  }

  const cem = loadCustomElements();
  const templates = cem.mason?.templates ?? [];
  const normalized = queryRaw.replace(/^<|>$/g, '').toLowerCase();

  const elementMatches = searchComponents({ query: normalized });
  const templateMatches = templates
    .filter(
      (t) =>
        t.slug.includes(normalized) ||
        t.title.toLowerCase().includes(normalized) ||
        t.summary.toLowerCase().includes(normalized),
    )
    .map((t) => ({
      slug: t.slug,
      title: t.title,
      subpath: t.subpath,
      summary: t.summary,
    }));

  if (json) {
    console.log(
      JSON.stringify({ matchType: 'search', query: queryRaw, elements: elementMatches, templates: templateMatches }, null, 2),
    );
    return elementMatches.length + templateMatches.length > 0 ? 0 : 1;
  }

  if (elementMatches.length === 0 && templateMatches.length === 0) {
    console.log(`No Mason elements or templates matched "${queryRaw}".`);
    return 1;
  }

  if (elementMatches.length > 0) {
    console.log(`Matching elements (${elementMatches.length}):`);
    for (const m of elementMatches.slice(0, 15)) {
      console.log(`  <${m.tagName}> (${m.recommendedSubpath}) — ${m.summary}`);
    }
  }
  if (templateMatches.length > 0) {
    console.log(`Matching templates (${templateMatches.length}):`);
    for (const t of templateMatches) {
      console.log(`  ${t.slug} (${t.subpath}) — ${t.summary}`);
    }
  }
  return 0;
}
