# Makers design system MCP

A read-only [MCP](https://modelcontextprotocol.io) server that lets an AI assistant look up Makers tokens and docs instead of guessing.

Makers is a personal project and is not taking outside contributions right now. Issues and pull requests are limited to the owner.

## Tools

- `search_tokens`: find tokens by name or description, optionally by tier
- `get_token`: one token with light and dark values and its reference chain down to the raw value
- `list_docs` and `get_doc`: the documentation pages

Every tool is read-only. Deprecated tokens are hidden from search unless asked for.

## Knowledge

`knowledge/` holds a snapshot of `tokens.json` and the docs from `makers-design-system`. The link is one way: this repo reads from the design system, and the design system does not depend on it. Refresh the snapshot with:

```bash
npm run sync   # expects ../makers-design-system to be built
```

## Use it

```bash
npm install
npm test
```

Add it to an MCP client with a stdio entry that runs `node /path/to/makers-design-system-mcp/src/server.mjs`.
