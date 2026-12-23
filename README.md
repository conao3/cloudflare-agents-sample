# cloudflare-agents-sample

Small, self-contained samples of the [Cloudflare Agents](https://agents.cloudflare.com/) platform, with a dashboard to list them and try each one in the browser. Each single sample exercises one building block; the combined samples put several together. Everything runs on the Workers Free plan.

The dashboard is live at <https://cloudflare-agents-sample.conao3.com>.

![Dashboard listing the samples as cards](images/dashboard.png)

The screenshots in this README show a local `wrangler dev` with sample data.

## Samples

![State counter page with the current count and its SQLite history](images/state-counter.png)

![Workflow page with one run waiting for approval and one completed run](images/workflow.png)

![Email page with a simulated message and the reply from the agent](images/email.png)

| Sample                                        | Shows                                                                                           |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [state-counter](samples/state-counter)        | An agent per name, state synced to every tab, `@callable` RPC, SQLite                           |
| [scheduler](samples/scheduler)                | Delayed, dated, cron, and interval schedules                                                    |
| [chat](samples/chat)                          | `AIChatAgent` on Workers AI with server, browser-side, and approval tools                       |
| [mcp-server](samples/mcp-server)              | A stateless MCP server with `createMcpHandler`                                                  |
| [mcp-client](samples/mcp-client)              | An agent that connects to MCP servers and calls their tools                                     |
| [workflow](samples/workflow)                  | A Workflow started from an agent that waits for human approval                                  |
| [browser](samples/browser)                    | Browser Run quick actions and a model that reads pages                                          |
| [email](samples/email)                        | `onEmail` and `replyToEmail`, with simulated mail from the dashboard                            |
| [rag](samples/rag)                            | Vectorize and Workers AI embeddings with cited answers                                          |
| [codemode](samples/codemode)                  | Code Mode: the model writes a program that runs in a Dynamic Worker                             |
| [think](samples/think)                        | The Think harness: a ready-made agent loop with a workspace filesystem and background tasks     |
| [sub-agents](samples/sub-agents)              | A Think agent that hands work to Researcher and Planner sub-agents with `agentTool`             |
| [voice](samples/voice)                        | A voice agent: Workers AI speech recognition, a model with tools, and speech                    |
| [storage](samples/storage)                    | Agent state and SQLite next to D1 (shared SQL) and KV (expiring values)                         |
| [ai-gateway](samples/ai-gateway)              | Workers AI through AI Gateway: caching and the per-request gateway log                          |
| [queue-fiber](samples/queue-fiber)            | A task queue with retries, and a durable fiber that resumes from its checkpoint                 |
| [observability](samples/observability)        | A custom observability sink that streams agent events to the page; Workers Logs                 |
| [mcp-oauth](samples/mcp-oauth)                | An MCP server behind OAuth 2.1 with `workers-oauth-provider` and a demo consent page            |
| [mcp-elicitation](samples/mcp-elicitation)    | A stateless MCP tool that asks the user for input in two rounds (MRTR)                          |
| [x402](samples/x402)                          | An MCP tool priced in USDC on a testnet with x402 `paidTool`                                    |
| [push](samples/push)                          | Web Push from an agent: VAPID subscriptions in SQLite, test sends, and scheduled reminders      |
| [github-webhook](samples/github-webhook)      | Signed GitHub webhooks routed to an agent per repository, with stats and an event feed          |
| [webmcp](apps/dashboard/web/pages/webmcp.tsx) | WebMCP: page tools for browser agents, and the MCP server sample bridged into the page          |
| [channels](samples/channels)                  | Experimental Channels: a harness-backed agent shared by everyone in a room over the Web Channel |
| [structured-input](samples/structured-input)  | Tools without `execute` rendered as forms in the chat (choice, yes/no, rating)                  |
| [dynamic-tools](samples/dynamic-tools)        | Tools registered by the page at runtime and built on the server from their schemas              |
| [mcp-rpc](samples/mcp-rpc)                    | An agent calling an MCP server in the same Worker over RPC, without HTTP                        |
| [capnweb](samples/capnweb)                    | `useAgent`'s experimental Cap'n Web transport next to the default WebSocket transport           |
| [cross-domain](samples/cross-domain)          | A page on one origin connecting to an agent on another (`useAgent({ host })`, `cors: true`)     |
| [lifecycle](samples/lifecycle)                | `Lifecycle` on a plain Durable Object with `Sessions` (branches, search) and `Streams` (replay) |
| [skills](samples/skills)                      | Agent Skills on Think: instructions and files loaded only when a request matches                |
| [readonly](samples/readonly)                  | Readonly WebSocket connections: a viewer that gets state but cannot write it, promoted live     |
| [pi-harness](samples/pi-harness)              | The Pi Quick Start on the Free plan: `PiHarness`, `createAI`, and a Durable Object Workspace    |

| Combined sample             | Combines                               |
| --------------------------- | -------------------------------------- |
| [research](combos/research) | chat + browser + approval + scheduling |
| [inbox](combos/inbox)       | email + RAG + Workers AI               |
| [tool-hub](combos/tool-hub) | MCP server + browser + RAG             |

The samples use `agents` 0.36.x, `@cloudflare/think` 0.25.x, and `@cloudflare/ai-chat` 0.12.x. Models are the free Workers AI ones: the Quick Start defaults (`@cf/deepseek-ai/deepseek-v4.1-flash-1017` and `glm-5.3-flash`) need Workers Paid, so the samples use `@cf/zai-org/glm-4.7-flash`. AI Search is left out: usage beyond its free included usage is billed from 2026-12-01.

The platform overview, free-plan limits, and what is left out are in [docs/catalog.md](docs/catalog.md).

## Layout

```
apps/dashboard/      # Worker: serves the dashboard and forwards agent and MCP requests to the samples
  src/samples.ts     # sample registry (list, routing)
  src/worker.ts
  web/               # React UI, built into apps/dashboard/dist
samples/<name>/      # one Worker per single sample
combos/<name>/       # one Worker per combined sample
  src/index.ts
  src/types.ts       # types shared with the dashboard UI (when the UI needs them)
  wrangler.jsonc
apps/tools-site/     # static page per sample for s.conao3.com/tools/cloudflare-agents/
scripts/workers.sh   # dev, deploy, and types over every Worker
```

The dashboard Worker reaches each sample through a service binding: `/agents/<agent>/<name>` goes to the sample that owns `<agent>`, and the MCP endpoints (`/mcp`, `/oauth-mcp/*` with its `/.well-known/oauth-*` documents, `/elicit/mcp`, `/x402/mcp`, `/hub/mcp`) go to the MCP servers. The UI connects with the standard `useAgent({ agent, name })`. The sample Workers have `workers_dev: false`, so the dashboard is their only public entry.

## Commands

```sh
nix develop
vp install
pnpm dev            # build the UI and run every Worker on http://localhost:8790
vp run check        # format, lint, and type check
vp run types        # regenerate worker-configuration.d.ts after editing a wrangler.jsonc
pnpm deploy         # deploy the samples and combos, then the dashboard
```

`wrangler` comes from the Nix devShell, so its `workerd` runs on NixOS. Samples that use Workers AI, Browser Run, or Vectorize use remote bindings and need `wrangler login`. The RAG samples need the Vectorize index once:

```sh
wrangler vectorize create cfas-rag --dimensions=1024 --metric=cosine
```

`pnpm deploy` serves the dashboard on the custom domain set in the `production` environment of `apps/dashboard/wrangler.jsonc`; a deploy to another account changes that route to a domain on its own zone.

`push`, `github-webhook`, and `mcp-elicitation` need secrets in their `.dev.vars` (and `wrangler secret put` for a deploy); `wrangler dev` warns when they are missing, and the samples answer with an error until they are set. Their READMEs show how to generate the values.

## Adding a sample

1. Create `samples/<name>/` (or `combos/<name>/`) with `package.json`, `wrangler.jsonc` (`name: cfas-<name>`, `workers_dev: false`, a Durable Object binding and `new_sqlite_classes` migration per agent class), `src/index.ts`, and `README.md`.
2. Add a service binding to `apps/dashboard/wrangler.jsonc` and an entry to `samples` in `apps/dashboard/src/samples.ts`.
3. Add a page under `apps/dashboard/web/pages/` and register it in `web/app.tsx`.
4. Add the sample to `apps/tools-site/src/content.ts` and to a group in `apps/tools-site/src/pages.tsx`, and put its card image (1200x630) in `apps/tools-site/web/public/og/<name>.png`.
5. Run `vp install`, `vp run types`, and `pnpm run build:tools`.

## Static sample pages

`apps/tools-site` builds one static page per sample for `https://s.conao3.com/tools/cloudflare-agents/`, with the key code, the Worker configuration, and the Free plan limits read from this repository. `pnpm run build:tools` writes `apps/tools-site/dist/` and checks every page.

`wrangler.tools.jsonc` defines a separate Worker with static assets only. It shares nothing with the `cfas-*` Workers, and `pnpm deploy` does not deploy it. The Worker for the rest of `s.conao3.com` is built and deployed from another repository. The manual `Deploy tools site` workflow runs the checks and pushes `master` to the `deploy-tools` branch, which Workers Builds must watch with these settings:

| Setting           | Value                                         |
| ----------------- | --------------------------------------------- |
| Worker name       | `cloudflare-agents-tools`                     |
| Production branch | `deploy-tools` (no preview builds)            |
| Root directory    | `/`                                           |
| Build variable    | `NODE_VERSION` = `26.15.0`                    |
| Build command     | `pnpm run build:tools`                        |
| Deploy command    | `npx wrangler deploy -c wrangler.tools.jsonc` |

`redirect/` holds 301 redirects from `cloudflare-agents-sample.conao3.com` to these pages. No workflow deploys it. It would take the domain from the dashboard, so the live demos, the MCP endpoints, and the GitHub webhook have to move first.

## License

Apache-2.0
