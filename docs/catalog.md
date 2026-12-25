# Catalog

What the Cloudflare Agents platform offers, and which parts the samples of this repository cover.

Sources: <https://agents.cloudflare.com/>, <https://developers.cloudflare.com/agents/>, <https://developers.cloudflare.com/agents/llms.txt>, <https://github.com/cloudflare/agents>, <https://github.com/cloudflare/agents-starter>.

## The core idea

An agent is a Durable Object: one addressable instance per name (`/agents/<class>/<name>`), with its own SQLite, state, WebSocket connections, and alarms. It sleeps when idle (no duration billing while hibernating) and wakes on an HTTP request, a WebSocket message, an email, or a scheduled task.

Packages: `agents` (core, 0.37.x), `@cloudflare/ai-chat` (`AIChatAgent`, 0.13.x), `@cloudflare/think` (0.26.x), `@cloudflare/codemode`, `@cloudflare/computer` (Workspace), `hono-agents`. The Pi harness uses `@earendil-works/pi-durable`, `pi-ai`, `pi-schema`, and `chord` (optional peer dependencies of `agents`, `~1.10.0`).

## Building blocks

| Block                        | What it does                                                                                    | Main API                                                                                                                                    |
| ---------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Agent class                  | Durable Object with lifecycle hooks                                                             | `Agent<Env, State>`, `onStart` / `onRequest` / `onConnect` / `onMessage` / `onEmail`, `routeAgentRequest(request, env)`, `getAgentByName()` |
| State                        | JSON state synced to every connected client                                                     | `initialState`, `this.setState()`, `onStateChanged()`; client `useAgent` (`agents/react`), `AgentClient`                                    |
| SQL                          | Embedded SQLite per agent                                                                       | ``this.sql`select ...` ``                                                                                                                   |
| RPC                          | Methods callable from the client over WebSocket                                                 | `@callable()`, `agent.stub.<method>()`, `agent.call()`, `this.broadcast()`                                                                  |
| Scheduling                   | Delayed, dated, cron, and interval tasks                                                        | `this.schedule(when, "method", payload)`, `scheduleEvery()`, `listSchedules()`                                                              |
| AI chat                      | Streaming chat with persisted history, tools, human-in-the-loop approval                        | `AIChatAgent.onChatMessage()`, `useAgentChat`                                                                                               |
| Models                       | Workers AI (no API key) or other providers through AI Gateway                                   | `env.AI.run(model, ...)`, `createAI` (`agents/models/ai-sdk`)                                                                               |
| Harnesses                    | Ready-made durable agent loops                                                                  | `PiHarness` (`agents/harness/pi`, beta), OpenCode, `Think`                                                                                  |
| Lifecycle                    | Composable Durable Object runtime for a plain `DurableObject`: startup, job queue, capabilities | `Lifecycle.install(this).use(...)` (`agents/lifecycle`, stable), `Sessions` (`agents/sessions`), `Streams` (`agents/streams`)               |
| Agent Skills                 | Instructions and files the model loads only when a task matches                                 | `getSkills()`, `skills.manifest` / `workspace` / `r2` (`agents/skills`), `activate_skill`, `read_skill_resource`                            |
| Readonly connections         | Clients that receive state but cannot write it                                                  | `shouldConnectionBeReadonly`, `setConnectionReadonly`, `isConnectionReadonly`                                                               |
| MCP server                   | Expose tools to Claude Code and other MCP clients                                               | `createMcpHandler` (stateless). `McpAgent` is deprecated                                                                                    |
| MCP client                   | Let the agent use remote MCP servers                                                            | `this.addMcpServer()`, `this.mcp.getAITools()`                                                                                              |
| Workflows                    | Durable multi-step jobs with retries and approval waits                                         | `this.runWorkflow()`, `waitForApproval()`                                                                                                   |
| Sub-agents / agents as tools | One agent delegating to another                                                                 | `subAgent()`, `runAgentTool()`                                                                                                              |
| Queue / fibers               | Background work that survives eviction                                                          | `queue()`, `runFiber()`, `keepAlive()`                                                                                                      |
| Email                        | Receive mail through Email Routing and reply                                                    | `onEmail()`, `replyToEmail()`                                                                                                               |
| Voice                        | Speech-to-text and text-to-speech over WebSocket                                                | `useVoiceAgent`, `VoiceClient`                                                                                                              |
| Browser Run                  | Headless Chrome: page reading, screenshots                                                      | `agents/browser`                                                                                                                            |
| Sandbox / Workspace          | Linux sandbox for shell and scripts, durable filesystem                                         | Sandbox SDK (Containers), `@cloudflare/computer` (the filesystem lives in the Durable Object; `exec` needs a Container or a Dynamic Worker) |
| Code Mode                    | The model writes TypeScript that calls your tools instead of single tool calls                  | `createCodeTool()`, `@cloudflare/codemode`                                                                                                  |
| Search / RAG                 | Vector search and managed RAG                                                                   | Vectorize, AI Search                                                                                                                        |
| Payments                     | Charge per tool call, or pay from the agent                                                     | x402 (`paidTool`, `withX402Client`), MPP                                                                                                    |
| Channels                     | One agent served to web, email, Slack, and Telegram surfaces                                    | `ChannelGateway`, `Channels.forHarness`, `web()` / `slack()` / `telegram()` (`agents/experimental/channels`)                                |

## Free plan limits relevant to the samples

| Product              | Free plan                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workers              | 100,000 requests/day, 10 ms CPU per invocation                                                                                                                                                                                                                                                                                                                                  |
| Durable Objects      | SQLite-backed only; 100,000 requests/day, 13,000 GB-s/day, 5 GB storage                                                                                                                                                                                                                                                                                                         |
| Workers AI           | 10,000 Neurons/day. `@cf/zai-org/glm-4.7-flash` (function calling), `@cf/baai/bge-m3`, `@cf/deepgram/flux` (about 14 min of speech recognition a day), and `@cf/deepgram/aura-1` (about 7,300 characters of speech a day) are free; `@cf/deepseek-ai/deepseek-v4.1-flash-1017` and `glm-5.3-flash` (the Quick Start defaults), `kimi-k2.x`, and `deepseek-v4` need Workers Paid |
| Workflows            | 100,000 requests/day, 3,000 steps/day, 1,024 steps per workflow                                                                                                                                                                                                                                                                                                                 |
| Browser Run          | 10 browser minutes/day, 3 concurrent browsers; quick actions answer 429 above a few requests per minute                                                                                                                                                                                                                                                                         |
| Vectorize            | 30 million queried and 5 million stored vector dimensions per month                                                                                                                                                                                                                                                                                                             |
| Email Routing        | Inbound mail is free; it needs the zone's MX to point to Cloudflare                                                                                                                                                                                                                                                                                                             |
| AI Search            | Free included usage; usage beyond it is billed from 2026-12-01                                                                                                                                                                                                                                                                                                                  |
| Containers (Sandbox) | No free tier                                                                                                                                                                                                                                                                                                                                                                    |

On the Free plan, going over a limit makes the request fail; nothing is billed. Workers Paid is USD 5/month. Sources: <https://developers.cloudflare.com/workers/platform/pricing/>, <https://developers.cloudflare.com/durable-objects/platform/pricing/>, <https://developers.cloudflare.com/workers-ai/platform/pricing/>, <https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/>, <https://developers.cloudflare.com/workflows/reference/pricing/>, <https://developers.cloudflare.com/browser-run/pricing/>, <https://developers.cloudflare.com/vectorize/platform/pricing/>, <https://developers.cloudflare.com/email-service/platform/pricing/>, <https://developers.cloudflare.com/ai-search/platform/limits-pricing/>.

The `AI`, `BROWSER`, and `VECTORIZE` bindings run remotely, so `wrangler dev` of those samples needs `wrangler login`.

## Samples

| Sample             | Kind   | Building blocks                                                                                                                              |
| ------------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `state-counter`    | single | Agent class, `setState`, `@callable`, `this.sql`                                                                                             |
| `scheduler`        | single | `schedule` (delay, date, cron), `scheduleEvery`, `listSchedules`, `cancelSchedule`                                                           |
| `chat`             | single | `AIChatAgent`, Workers AI, server / browser-side / approval tools                                                                            |
| `mcp-server`       | single | `createMcpHandler`, `McpServer`                                                                                                              |
| `mcp-client`       | single | `addMcpServer`, `mcp.callTool`, `onMcpUpdate`                                                                                                |
| `workflow`         | single | `runWorkflow`, `AgentWorkflow`, `waitForApproval`                                                                                            |
| `browser`          | single | Browser Run quick actions, `createQuickActionTools`                                                                                          |
| `email`            | single | `onEmail`, `routeAgentEmail`, `replyToEmail` (simulated mail from the demo page)                                                             |
| `rag`              | single | Vectorize, `@cf/baai/bge-m3` embeddings, cited answers                                                                                       |
| `codemode`         | single | `createCodeTool`, `DynamicWorkerExecutor`, `worker_loaders`                                                                                  |
| `think`            | single | `Think`, workspace file tools, `submitMessages`                                                                                              |
| `sub-agents`       | single | `agentTool`, sub-agents, `useAgentToolEvents`, `createFetchTools`                                                                            |
| `voice`            | single | `withVoice`, `WorkersAIFluxSTT`, `WorkersAITTS`, `useVoiceAgent`                                                                             |
| `storage`          | single | agent state and SQLite, D1, KV                                                                                                               |
| `ai-gateway`       | single | AI Gateway `cacheTtl`, `aiGatewayLogId`, `getLog`                                                                                            |
| `research`         | combo  | chat + browser + approval + `scheduleEvery`                                                                                                  |
| `inbox`            | combo  | email + Vectorize + Workers AI                                                                                                               |
| `tool-hub`         | combo  | MCP server + Browser Run + Vectorize                                                                                                         |
| `queue-fiber`      | single | `queue`, `dequeue`, `getQueue`, `startFiber`, `stash`, `onFiberRecovered`, `cancelFiber`                                                     |
| `observability`    | single | `observability` sink, `genericObservability`, `broadcast`, Workers Logs                                                                      |
| `mcp-oauth`        | single | `OAuthAuthorizationServer`, `OAuthResourceServer` (`@cloudflare/workers-oauth-provider`), `createMcpHandler`, KV (runs only with `pnpm dev`) |
| `mcp-elicitation`  | single | `inputRequired`, `inputResponse`, `acceptedContent`, `createRequestStateCodec`                                                               |
| `x402`             | single | `withX402`, `paidTool` (Base Sepolia testnet, no wallet)                                                                                     |
| `push`             | single | `web-push` (VAPID), `this.schedule`, `this.sql`, service worker                                                                              |
| `github-webhook`   | single | `getAgentByName`, HMAC-SHA256 signature check, `this.sql`                                                                                    |
| `webmcp`           | single | `registerWebMcp` (`agents/experimental/webmcp`), `modelContext.registerTool` (page only, uses `mcp-server`)                                  |
| `channels`         | single | `ChannelGateway`, `web()`, `Channels.forHarness`, `WebChannel`, `ThinkHarness`, `Lifecycle`, `WebChannelClient` (experimental)               |
| `structured-input` | single | `AIChatAgent`, tools without `execute`, `addToolOutput`                                                                                      |
| `dynamic-tools`    | single | `useAgentChat({ tools })`, `createToolsFromClientSchemas`, `onToolCall`                                                                      |
| `mcp-rpc`          | single | `addMcpServer(name, binding, { props })`, `McpAgent`, RPC transport                                                                          |
| `capnweb`          | single | `useAgent({ transport: "capnweb" })`, `WebSockets` (`agents/websockets`), `RpcTarget`                                                        |
| `cross-domain`     | single | `routeAgentRequest(..., { cors: true })`, `useAgent({ host })` (runs only with `pnpm dev`)                                                   |
| `lifecycle`        | single | `Lifecycle` on a plain `DurableObject`, `Sessions` (branches, FTS5 search), `Streams` (`sseResponse`, cursor replay)                         |
| `skills`           | single | `Think`, `getSkills`, `skills.manifest` with `resources`, `activate_skill`, `read_skill_resource`                                            |
| `readonly`         | single | `shouldConnectionBeReadonly`, `setConnectionReadonly`, `isConnectionReadonly`, `onStateUpdateError`                                          |
| `pi-harness`       | single | `PiHarness`, `Lifecycle`, `createAI` (`agents/models/pi-ai`), `@cloudflare/computer` Workspace, `glm-4.7-flash`                              |

## Left out

| Block                                                              | Why                                                                                              |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Sandbox SDK                                                        | Runs on Containers, which have no free tier                                                      |
| AI Search                                                          | Usage beyond the free included usage is billed from 2026-12-01                                   |
| Sending mail to arbitrary addresses (`send_email` / Email Service) | Needs Workers Paid                                                                               |
| Real inbound mail for `email` and `inbox`                          | The available zone's MX points to another mail provider; the samples take simulated mail instead |
| Web search (`env.AI.websearch`)                                    | Billed from AI Gateway credits; with a zero balance it answers 402 `web_search_payment_required` |
