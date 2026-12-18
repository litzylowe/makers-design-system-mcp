import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../knowledge');

export function loadKnowledge(base = dir) {
  const tokens = JSON.parse(readFileSync(join(base, 'tokens.json'), 'utf8')).tokens;
  const docs = readdirSync(join(base, 'docs'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const body = readFileSync(join(base, 'docs', f), 'utf8');
      return { slug: basename(f, '.md'), title: body.match(/^# (.+)$/m)?.[1] ?? f, body };
    });
  return { tokens, docs };
}

export function searchTokens(tokens, { query, tier, includeDeprecated = false }) {
  const q = query?.toLowerCase();
  return tokens.filter(
    (t) =>
      (!tier || t.tier === tier) &&
      (includeDeprecated || !t.deprecated) &&
      (!q || t.path.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)),
  );
}

// Follows references from a token down to its raw value.
export function chainFor(tokens, path) {
  const byPath = new Map(tokens.map((t) => [t.path, t]));
  const chain = [];
  for (let t = byPath.get(path); t; t = t.ref ? byPath.get(t.ref) : undefined) chain.push(t.path);
  return chain;
}
