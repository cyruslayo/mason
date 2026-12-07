import { loadMigrationMap } from '../manifests.mjs';

export function mapFromLibrary({ query, from, tokens = false } = {}) {
  const q = typeof query === 'string' ? query.trim().toLowerCase() : '';
  const fromNorm = typeof from === 'string' && from.trim() ? from.trim().toLowerCase() : null;
  const map = loadMigrationMap();

  if (fromNorm && !map.ecosystems.includes(fromNorm)) {
    return {
      ok: false,
      error: `Unknown ecosystem "${fromNorm}". Expected one of: ${map.ecosystems.join(', ')}`,
      ecosystems: map.ecosystems,
    };
  }

  if (tokens) {
    const tokenData = fromNorm ? { [fromNorm]: map.tokens[fromNorm] } : map.tokens;
    return {
      ok: true,
      mode: 'tokens',
      ecosystems: fromNorm ? [fromNorm] : map.ecosystems,
      tokens: tokenData,
    };
  }

  const matches = map.patterns.filter((p) => {
    const ecosystemAliases = fromNorm
      ? p.aliases[fromNorm] ?? []
      : Object.values(p.aliases).flat();

    if (!q) return ecosystemAliases.length > 0;

    return (
      p.id.includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.targets.some((t) => t.includes(q)) ||
      (p.helper && p.helper.toLowerCase().includes(q)) ||
      ecosystemAliases.some((a) => a.toLowerCase().includes(q))
    );
  });

  return {
    ok: true,
    mode: 'patterns',
    query: q || null,
    from: fromNorm,
    count: matches.length,
    matches,
  };
}

export function runMapCommand(args, flags) {
  const query = (args[0] ?? '').trim().toLowerCase();
  const from = typeof flags.from === 'string' ? flags.from.toLowerCase() : null;
  const showTokens = Boolean(flags.tokens);
  const json = Boolean(flags.json);

  const result = mapFromLibrary({ query, from, tokens: showTokens });

  if (!result.ok) {
    console.error(result.error);
    return 1;
  }

  if (result.mode === 'tokens') {
    if (json) {
      console.log(JSON.stringify({ ecosystems: result.ecosystems, tokens: result.tokens }, null, 2));
      return 0;
    }
    for (const [eco, mapping] of Object.entries(result.tokens)) {
      console.log(`Token crosswalk (${eco} -> --fx-*):`);
      for (const [src, dst] of Object.entries(mapping)) {
        console.log(`  ${src}  ->  ${dst}`);
      }
    }
    return 0;
  }

  const { matches } = result;
  if (json) {
    console.log(JSON.stringify({ query: result.query, from: result.from, count: matches.length, matches }, null, 2));
    return matches.length > 0 ? 0 : 1;
  }

  if (matches.length === 0) {
    console.log(`No migration mapping found for "${query || from}".`);
    return 1;
  }

  for (const m of matches) {
    const targets = m.targets.map((t) => `<${t}>`).join(', ');
    const helper = m.helper ? ` | helper: ${m.helper}` : '';
    const srcAliases = from ? (m.aliases[from] ?? []).join(', ') : m.id;
    console.log(`${srcAliases} -> ${targets} (${m.subpath}${helper})`);
    if (m.propsMap && Object.keys(m.propsMap).length > 0) {
      const propsStr = Object.entries(m.propsMap)
        .map(([k, v]) => `${k} => ${v}`)
        .join('; ');
      console.log(`  Props: ${propsStr}`);
    }
    if (m.notes) console.log(`  Notes: ${m.notes}`);
  }
  return 0;
}
