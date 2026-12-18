#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { loadKnowledge, searchTokens, chainFor } from './knowledge.mjs';

const { tokens, docs } = loadKnowledge();
const text = (value) => ({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] });
const brief = (t) => ({ path: t.path, tier: t.tier, type: t.type, light: t.values.light, dark: t.values.dark, deprecated: t.deprecated || undefined, description: t.description || undefined });

const server = new McpServer({ name: 'makers-design-system', version: '0.1.0' });

server.registerTool(
  'search_tokens',
  {
    description: 'Search Makers design tokens by name or description. Filter by tier: global, brand, platform, theme, semantic or component. Deprecated tokens are hidden unless asked for.',
    inputSchema: {
      query: z.string().optional().describe('Text to look for in the token path or description'),
      tier: z.enum(['global', 'brand', 'platform', 'theme', 'semantic', 'component']).optional(),
      includeDeprecated: z.boolean().optional(),
    },
    annotations: { readOnlyHint: true },
  },
  async (args) => text(searchTokens(tokens, args).slice(0, 50).map(brief)),
);

server.registerTool(
  'get_token',
  {
    description: 'Get one token by its dotted path, with its light and dark values and the chain of references down to the raw value.',
    inputSchema: { path: z.string().describe('For example color.background.primary') },
    annotations: { readOnlyHint: true },
  },
  async ({ path }) => {
    const t = tokens.find((x) => x.path === path);
    if (!t) return { ...text(`No token named ${path}. Try search_tokens.`), isError: true };
    return text({ ...brief(t), references: chainFor(tokens, path) });
  },
);

server.registerTool(
  'list_docs',
  { description: 'List the Makers documentation pages.', inputSchema: {}, annotations: { readOnlyHint: true } },
  async () => text(docs.map(({ slug, title }) => ({ slug, title }))),
);

server.registerTool(
  'get_doc',
  {
    description: 'Read one documentation page as markdown.',
    inputSchema: { slug: z.string().describe('A slug from list_docs, such as theming') },
    annotations: { readOnlyHint: true },
  },
  async ({ slug }) => {
    const d = docs.find((x) => x.slug === slug);
    return d ? text(d.body) : { ...text(`No page named ${slug}. Try list_docs.`), isError: true };
  },
);

await server.connect(new StdioServerTransport());
