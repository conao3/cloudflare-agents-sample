# mcp-client

`McpClientAgent` connects to remote MCP servers with `addMcpServer`, keeps the connections in its storage, and calls tools with `this.mcp.callTool`. The browser receives the server list and tools through `useAgent({ onMcpUpdate })`.

A server that needs OAuth stays `authenticating` with an `auth_url`; the page opens it in a popup, and `configureOAuthCallback` answers the callback with a page that closes the popup. `configureElicitationHandlers` forwards a server's questions to the browser as `mcp-elicitation` messages and waits up to 5 minutes for `respondToElicitation`. Tool results that carry x402 payment requirements are shown as a table.

The [live demo](https://s.conao3.com/tools/cloudflare-agents/samples/mcp-client/) has quick-add buttons for the MCP servers of this repository. The OAuth callback is a public URL, so the site forwards requests to this sample with the path it is mounted at, and `BASE_PATH` in `wrangler.jsonc` names that path for `routeAgentRequest` and `addMcpServer`. `global_fetch_strictly_public` lets the deployed Worker reach another Worker of the same account through its public URL.
