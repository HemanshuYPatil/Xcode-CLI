# MCP Web Search Server

Standalone MCP server that exposes a `web_search` tool using Brave Search or Tavily.

## Requirements

- Node.js 18+
- Brave Search API key (optional)
- Tavily API key (optional)

## Local run

```bash
cd mcp/web-search-server
npm install
set BRAVE_API_KEY=your_key_here
set TAVILY_API_KEY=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
npm start
```

Server listens on `http://localhost:3000/mcp` by default.

## Render deploy

1. Create a new Web Service on Render.
2. Root directory: `mcp/web-search-server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variable: `BRAVE_API_KEY` and/or `TAVILY_API_KEY`

Render will set `PORT` automatically.

## OpenCode config

Add a remote MCP entry:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "web_search": {
      "type": "remote",
      "url": "https://YOUR-RENDER-SERVICE.onrender.com/mcp",
      "enabled": true
    }
  }
}
```

To let the model decide when to search, add to `AGENTS.md`:

```md
When you need up-to-date or external info, use the `web_search` MCP tool.
Only use it when the answer is not in the local repo or prior context.
```

## Provider selection

The tool accepts an optional `provider` input:

- `brave`
- `tavily`

If not set, the server picks the first configured provider.
