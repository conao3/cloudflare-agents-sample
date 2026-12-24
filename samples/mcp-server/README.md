# mcp-server

A stateless MCP server: `createMcpHandler` builds a fresh `McpServer` for each request and serves it over Streamable HTTP at `/mcp`. Tools: `roll_dice`, `utc_now`, `word_count`.

Connect Claude Code with `claude mcp add --transport http cfas https://s.conao3.com/tools/cloudflare-agents/mcp`, or call it from the [live demo](https://s.conao3.com/tools/cloudflare-agents/samples/mcp-server/).
