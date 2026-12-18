import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const server = join(dirname(fileURLToPath(import.meta.url)), '../src/server.mjs');

async function withClient(fn) {
  const client = new Client({ name: 'test', version: '0.0.0' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [server] }));
  try { await fn(client); } finally { await client.close(); }
}
const call = async (c, name, args) => JSON.parse((await c.callTool({ name, arguments: args })).content[0].text);

test('lists four read-only tools', () => withClient(async (c) => {
  const { tools } = await c.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ['get_doc', 'get_token', 'list_docs', 'search_tokens']);
  assert.ok(tools.every((t) => t.annotations?.readOnlyHint));
}));

test('get_token returns the reference chain', () => withClient(async (c) => {
  const t = await call(c, 'get_token', { path: 'component.button.primary.background' });
  assert.deepEqual(t.references, [
    'component.button.primary.background', 'color.background.primary', 'theme.primary.default', 'brand.clay.500',
  ]);
  assert.equal(t.light, '#B84A2E');
}));

test('deprecated tokens are hidden from search by default', () => withClient(async (c) => {
  const hidden = await call(c, 'search_tokens', { query: 'text.subtle' });
  assert.ok(!hidden.some((t) => t.path === 'color.text.subtle'));
  const shown = await call(c, 'search_tokens', { query: 'text.subtle', includeDeprecated: true });
  assert.ok(shown.some((t) => t.path === 'color.text.subtle' && t.deprecated));
}));

test('unknown token is an error', () => withClient(async (c) => {
  const r = await c.callTool({ name: 'get_token', arguments: { path: 'nope' } });
  assert.equal(r.isError, true);
}));
