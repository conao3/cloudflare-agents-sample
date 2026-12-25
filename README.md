# cloudflare-agents-sample

Small, self-contained samples of the [Cloudflare Agents](https://agents.cloudflare.com/) platform, with a site that explains each one and runs it in the browser. Each single sample exercises one building block; the combined samples put several together. They fit the Workers Free plan, except Code Mode, which needs Workers Paid to deploy.

The site is at <https://s.conao3.com/tools/cloudflare-agents/>.

![Site listing the samples as cards](images/site.png)

The screenshots in this README show a local `wrangler dev` with sample data.

## Samples

![State counter page with the current count and its SQLite history](images/state-counter.png)

![Workflow page with one run waiting for approval and one completed run](images/workflow.png)

![Email page with a simulated message and the reply from the agent](images/email.png)

| Sample                                       | Shows                                                                                           |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [state-counter](samples/state-counter)       | An agent per name, state synced to every tab, `@callable` RPC, SQLite                           |
| [scheduler](samples/scheduler)               | Delayed, dated, cron, and interval schedules                                                    |
| [chat](samples/chat)                         | `AIChatAgent` on Workers AI with server, browser-side, and approval tools                       |
| [mcp-server](samples/mcp-server)             | A stateless MCP server with `createMcpHandler`                                                  |
| [mcp-client](samples/mcp-client)             | An agent that connects to MCP servers and calls their tools                                     |
| [workflow](samples/workflow)                 | A Workflow started from an agent that waits for human approval                                  |
| [browser](samples/browser)                   | Browser Run quick actions and a model that reads pages                                          |
| [email](samples/email)                       | `onEmail` and `replyToEmail`, with simulated mail from the demo page                            |
| [rag](samples/rag)                           | Vectorize and Workers AI embeddings with cited answers                                          |
| [codemode](samples/codemode)                 | Code Mode: the model writes a program that runs in a Dynamic Worker                             |
| [think](samples/think)                       | The Think harness: a ready-made agent loop with a workspace filesystem and background tasks     |
| [sub-agents](samples/sub-agents)             | A Think agent that hands work to Researcher and Planner sub-agents with `agentTool`             |
| [voice](samples/voice)                       | A voice agent: Workers AI speech recognition, a model with tools, and speech                    |
| [storage](samples/storage)                   | Agent state and SQLite next to D1 (shared SQL) and KV (expiring values)                         |
| [ai-gateway](samples/ai-gateway)             | Workers AI through AI Gateway: caching and the per-request gateway log                          |
| [queue-fiber](samples/queue-fiber)           | A task queue with retries, and a durable fiber that resumes from its checkpoint                 |
| [observability](samples/observability)       | A custom observability sink that streams agent events to the page; Workers Logs                 |
| [mcp-oauth](samples/mcp-oauth)               | An MCP server behind OAuth 2.1 with `workers-oauth-provider` and a consent page (local only)    |
| [mcp-elicitation](samples/mcp-elicitation)   | A stateless MCP tool that asks the user for input in two rounds (MRTR)                          |
| [x402](samples/x402)                         | An MCP tool priced in USDC on a testnet with x402 `paidTool`                                    |
| [push](samples/push)                         | Web Push from an agent: VAPID subscriptions in SQLite, test sends, and scheduled reminders      |
| [github-webhook](samples/github-webhook)     | Signed GitHub webhooks routed to an agent per repository, with stats and an event feed          |
| [webmcp](apps/site/web/demos/webmcp.tsx)     | WebMCP: page tools for browser agents, and the MCP server sample bridged into the page          |
| [channels](samples/channels)                 | Experimental Channels: a harness-backed agent shared by everyone in a room over the Web Channel |
| [structured-input](samples/structured-input) | Tools without `execute` rendered as forms in the chat (choice, yes/no, rating)                  |
| [dynamic-tools](samples/dynamic-tools)       | Tools registered by the page at runtime and built on the server from their schemas              |
| [mcp-rpc](samples/mcp-rpc)                   | An agent calling an MCP server in the same Worker over RPC, without HTTP                        |
| [capnweb](samples/capnweb)                   | `useAgent`'s experimental Cap'n Web transport next to the default WebSocket transport           |
| [cross-domain](samples/cross-domain)         | A page on one origin connecting to an agent on another (`useAgent({ host })`, `cors: true`)     |
| [lifecycle](samples/lifecycle)               | `Lifecycle` on a plain Durable Object with `Sessions` (branches, search) and `Streams` (replay) |
| [skills](samples/skills)                     | Agent Skills on Think: instructions and files loaded only when a request matches                |
| [readonly](samples/readonly)                 | Readonly WebSocket connections: a viewer that gets state but cannot write it, promoted live     |
| [pi-harness](samples/pi-harness)             | The Pi Quick Start on the Free plan: `PiHarness`, `createAI`, and a Durable Object Workspace    |

| Combined sample             | Combines                               |
| --------------------------- | -------------------------------------- |
| [research](combos/research) | chat + browser + approval + scheduling |
| [inbox](combos/inbox)       | email + RAG + Workers AI               |
| [tool-hub](combos/tool-hub) | MCP server + browser + RAG             |

The samples use `agents` 0.37.x, `@cloudflare/think` 0.26.x, and `@cloudflare/ai-chat` 0.13.x. Models are the free Workers AI ones: the Quick Start defaults (`@cf/deepseek-ai/deepseek-v4.1-flash-1017` and `glm-5.3-flash`) need Workers Paid, so the samples use `@cf/zai-org/glm-4.7-flash`. AI Search is left out: usage beyond its free included usage is billed from 2026-12-01.

The platform overview, free-plan limits, and what is left out are in [docs/catalog.md](docs/catalog.md).

## Layout

```
apps/site/           # the site and the Worker in front of the samples
  src/samples.ts     # sample registry (list, routing) and BASE, the path of the site
  src/worker.ts      # forwards agent and MCP requests to the samples
  pages/             # static page per sample, written at build time
  web/demos/         # React UI of each demo, loaded when a visitor starts it
  web/public/        # icons, card images, 404 page, headers, service worker
samples/<name>/      # one Worker per single sample
combos/<name>/       # one Worker per combined sample
  src/index.ts
  src/types.ts       # types shared with the demo UI (when the UI needs them)
  wrangler.jsonc
redirect/            # 301 redirects from cloudflare-agents-sample.conao3.com to the site
scripts/workers.sh   # dev, bundle, deploy, and types over every Worker
```

The site is one Worker, `cloudflare-agents-tools`, mounted at `/tools/cloudflare-agents/`:

| Path below the mount                                                                              | Served by                                              |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `/`, `/samples/<name>/`, `/sitemap.xml`, `/llms.txt`, and other files                             | Static assets, without running the Worker              |
| `/agents/<agent>/<name>`                                                                          | The sample that owns `<agent>`, over a service binding |
| `/mcp`, `/hub/mcp`, `/elicit/mcp`, `/x402/mcp`, `/oauth-mcp/*`, `/channels/*`, `/webhooks/github` | The sample with that path, over a service binding      |

The Worker cuts the mount path off before it forwards a request, so a sample routes `/agents/...` or `/mcp` as if it were at the root of a host. `mcp-client` and `mcp-oauth` build public URLs and set `publicUrl` in the registry: they get the full URL, and `BASE_PATH` in their `wrangler.jsonc` names the mount. The UI connects with `useAgent({ prefix, agent, name })`. The sample Workers have `workers_dev: false`, so the site is their only public entry.

`BASE` in `apps/site/src/samples.ts` is repeated in `apps/site/wrangler.jsonc`, `apps/site/web/public/`, and the two `BASE_PATH` values.

## Commands

```sh
nix develop
vp install
pnpm dev                   # build the site and run every Worker on http://localhost:8790/tools/cloudflare-agents/
vp run check               # format, lint, type check, and tests
scripts/workers.sh bundle  # bundle every Worker without uploading it
vp run types               # regenerate worker-configuration.d.ts after editing a wrangler.jsonc
pnpm deploy                # deploy the samples and combos, then the site
```

`wrangler` comes from the Nix devShell, so its `workerd` runs on NixOS. Samples that use Workers AI, Browser Run, or Vectorize use remote bindings and need `wrangler login`. The RAG samples need the Vectorize index once:

```sh
wrangler vectorize create cfas-rag --dimensions=1024 --metric=cosine
```

The `build` task also checks every page: links, titles, descriptions, structured data, and the sitemap.

`push`, `github-webhook`, and `mcp-elicitation` need secrets in their `.dev.vars` (and `wrangler secret put` for a deploy); `wrangler dev` warns when they are missing, and the samples answer with an error until they are set. Their READMEs show how to generate the values.

## Adding a sample

1. Create `samples/<name>/` (or `combos/<name>/`) with `package.json`, `wrangler.jsonc` (`name: cfas-<name>`, `workers_dev: false`, a Durable Object binding and `new_sqlite_classes` migration per agent class), `src/index.ts`, and `README.md`.
2. Add an entry to `samples` in `apps/site/src/samples.ts`, and a service binding to both lists in `apps/site/wrangler.jsonc`. A sample with `localOnly` has no binding in `production`. A new path outside `/agents/` also goes into `run_worker_first`.
3. Add the demo under `apps/site/web/demos/` and register it in `web/mount.tsx`.
4. Add the text to `apps/site/pages/content.ts`, the sample to a group in `pages/views.tsx`, and its card image (1200x630) as `web/public/og/<name>.png`.
5. Run `vp install`, `vp run types`, `vp run build`, and `vp run check`.

## Deploying

`pnpm deploy` deploys the sample Workers that the site binds in production, then the site. It needs `wrangler login`. A deploy to another account changes `account_id` and `routes` in the `production` environment of `apps/site/wrangler.jsonc`.

The manual `Deploy tools site` workflow deploys the site alone: it runs the checks and pushes `master` to the `deploy-tools` branch, which Workers Builds must watch with these settings. The sample Workers must exist before, because the site binds them.

| Setting           | Value                                                              |
| ----------------- | ------------------------------------------------------------------ |
| Worker name       | `cloudflare-agents-tools`                                          |
| Production branch | `deploy-tools` (no preview builds)                                 |
| Root directory    | `/`                                                                |
| Build variable    | `NODE_VERSION` = `26.15.0`                                         |
| Build command     | `pnpm run build:site`                                              |
| Deploy command    | `npx wrangler deploy -c apps/site/wrangler.jsonc --env production` |

Another repository builds and deploys the Worker for the rest of `s.conao3.com`, and neither build reads the other's files.

## License

Apache-2.0
