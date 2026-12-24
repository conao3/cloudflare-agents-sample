# mcp-oauth

A stateless MCP server (`createMcpHandler`) behind OAuth 2.1 from `@cloudflare/workers-oauth-provider`. One Worker holds both roles: `OAuthAuthorizationServer` serves dynamic client registration (`/oauth-mcp/register`) and the token endpoint (`/oauth-mcp/token`), and `OAuthResourceServer` answers requests to `/oauth-mcp/mcp` without a valid token with 401 and a `WWW-Authenticate` challenge.

`/oauth-mcp/authorize` shows a consent page for a single demo user with Approve and Deny (`beginConsent`, `approveConsent`, `denyConsent`). After approval the user's props travel with the token, and the tools `whoami` and `greet` read them with `getMcpAuthContext()`.

The issuer is `<origin>/tools/cloudflare-agents`, with the path from `BASE_PATH` in `wrangler.jsonc`. For an issuer with a path, RFC 8414 and RFC 9728 put the discovery documents at the root of the host:

- `/.well-known/oauth-authorization-server/tools/cloudflare-agents`
- `/.well-known/oauth-protected-resource/tools/cloudflare-agents/oauth-mcp/mcp`

Another Worker serves the root of `s.conao3.com`, so this sample runs only with `pnpm dev`. On a host where both paths can be routed to the site, it can be deployed like the others. Grants and tokens are stored in the `OAUTH_KV` namespace.

Connect from Claude Code with `claude mcp add --transport http cfas-oauth http://localhost:8790/tools/cloudflare-agents/oauth-mcp/mcp`, or authorize from the MCP client sample at `/tools/cloudflare-agents/samples/mcp-client/`.
