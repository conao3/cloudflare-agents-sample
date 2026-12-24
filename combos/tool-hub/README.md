# tool-hub

MCP server + Browser Run + RAG. One stateless MCP endpoint at `/hub/mcp` with `read_page`, `list_links` (Browser Run), `search_docs`, and `ask_docs` (the `rag` sample's Vectorize index and Workers AI).

Connect Claude Code with `claude mcp add --transport http cfas-hub https://s.conao3.com/tools/cloudflare-agents/hub/mcp`, or call it from the [live demo](https://s.conao3.com/tools/cloudflare-agents/samples/tool-hub/).
