import { loadMigrationMap } from '../manifests.mjs';

export function runMapCommand(args, flags) {
  const query = (args[0] ?? '').trim().toLowerCase();
  const from = typeof flags.from === 'string' ? flags.from.toLowerCase() : null;
  const showTokens = Boolean(flags.tokens);
  const json = Boolean(flags.json);

  const map = loadMigrationMap();

  if (from && !map.ecosystems.includes(from)) {
    console.error(
      `Unknown ecosystem "${from}". Expected one of: ${map.ecosystems.join(', ')}`,
    );
    return 1;
  }

  if (showTokens) {
    const tokenData = from ? { [from]: map.tokens[from] } : map.tokens;
    if (json) {
      console.log(JSON.stringify({ ecosystems: from ? [from] : map.ecosystems, tokens: tokenData }, null, 2));
      return 0;
    }
    for (const [eco, mapping] of Object.entries(tokenData)) {
      console.log(`Token crosswalk (${eco} -> --fx-*):`);
      for (const [src, dst] of Object.entries(mapping)) {
        console.log(`  ${src}  ->  ${dst}`);
      }
    }
    return 0;
  }

  const matches = map.patterns.filter((p) => {
    const ecosystemAliases = from
      ? p.aliases[from] ?? []
      : Object.values(p.aliases).flat();

    if (!query) return ecosystemAliases.length > 0;

    return (
      p.id.includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.targets.some((t) => t.includes(query)) ||
      (p.helper && p.helper.toLowerCase().includes(query)) ||
      ecosystemAliases.some((a) => a.toLowerCase().includes(query))
    );
  });

  if (json) {
    console.log(JSON.stringify({ query: query || null, from, count: matches.length, matches }, null, 2));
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
