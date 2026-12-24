/** Where the site is mounted. wrangler.jsonc and web/public/ repeat it. */
export const BASE = "/tools/cloudflare-agents/"

export type Binding =
  | "STATE_COUNTER"
  | "SCHEDULER"
  | "CHAT"
  | "MCP_SERVER"
  | "MCP_CLIENT"
  | "MCP_OAUTH"
  | "MCP_ELICITATION"
  | "X402"
  | "WORKFLOW"
  | "BROWSER"
  | "EMAIL"
  | "RAG"
  | "CODEMODE"
  | "THINK"
  | "SUB_AGENTS"
  | "VOICE"
  | "STORAGE"
  | "AI_GATEWAY"
  | "QUEUE_FIBER"
  | "OBSERVABILITY"
  | "PUSH"
  | "GITHUB_WEBHOOK"
  | "CHANNELS"
  | "STRUCTURED_INPUT"
  | "DYNAMIC_TOOLS"
  | "MCP_RPC"
  | "CAPNWEB"
  | "CROSS_DOMAIN"
  | "LIFECYCLE"
  | "SKILLS"
  | "READONLY"
  | "PI_HARNESS"
  | "RESEARCH"
  | "INBOX"
  | "TOOL_HUB"

export type Sample = {
  id: string
  kind: "single" | "combo"
  title: string
  summary: string
  blocks: readonly string[]
  cost: string
  binding: Binding
  agents: readonly string[]
  /** Paths below BASE that go to this sample. */
  paths: readonly string[]
  /** Paths at the root of the host that go to this sample. */
  hostPaths?: readonly string[]
  /** The sample builds public URLs, so it gets the request URL with BASE in it. */
  publicUrl?: boolean
  localOnly?: string
  source?: string
}

export const sourcePath = (sample: Sample): string =>
  sample.source ?? `${sample.kind === "combo" ? "combos" : "samples"}/${sample.id}`

export const samples = [
  {
    id: "state-counter",
    kind: "single",
    title: "State counter",
    summary:
      "An agent per name with state synced to every open tab, @callable RPC, and a SQLite history table.",
    blocks: ["Agent", "setState", "@callable", "this.sql"],
    cost: "Free",
    binding: "STATE_COUNTER",
    agents: ["counter-agent"],
    paths: [],
  },
  {
    id: "scheduler",
    kind: "single",
    title: "Scheduler",
    summary: "Delayed, dated, cron, and interval tasks that wake the agent and record each run.",
    blocks: ["schedule", "scheduleEvery", "listSchedules", "cancelSchedule"],
    cost: "Free",
    binding: "SCHEDULER",
    agents: ["scheduler-agent"],
    paths: [],
  },
  {
    id: "chat",
    kind: "single",
    title: "Chat",
    summary:
      "AIChatAgent on a Workers AI model with persisted history, a server tool, a browser-side tool, and a tool that waits for approval.",
    blocks: ["AIChatAgent", "Workers AI", "useAgentChat", "needsApproval"],
    cost: "Free (Workers AI daily allocation)",
    binding: "CHAT",
    agents: ["chat-agent"],
    paths: [],
  },
  {
    id: "mcp-server",
    kind: "single",
    title: "MCP server",
    summary:
      "A stateless MCP server made with createMcpHandler, served at /mcp for Claude Code and other clients.",
    blocks: ["createMcpHandler", "McpServer"],
    cost: "Free",
    binding: "MCP_SERVER",
    agents: [],
    paths: ["/mcp"],
  },
  {
    id: "mcp-client",
    kind: "single",
    title: "MCP client",
    summary:
      "An agent that connects to remote MCP servers, authorizes with OAuth in a popup, answers elicitations from a form, and calls tools.",
    blocks: [
      "addMcpServer",
      "mcp.callTool",
      "onMcpUpdate",
      "configureOAuthCallback",
      "configureElicitationHandlers",
    ],
    cost: "Free",
    binding: "MCP_CLIENT",
    agents: ["mcp-client-agent"],
    paths: [],
    publicUrl: true,
  },
  {
    id: "mcp-oauth",
    kind: "single",
    title: "MCP server with OAuth",
    summary:
      "An MCP server behind OAuth 2.1 from workers-oauth-provider: dynamic client registration, a consent page for a demo user, and tools that read who called them.",
    blocks: ["OAuthAuthorizationServer", "OAuthResourceServer", "createMcpHandler"],
    cost: "Free (KV free tier)",
    binding: "MCP_OAUTH",
    agents: [],
    paths: ["/oauth-mcp"],
    hostPaths: [
      "/.well-known/oauth-authorization-server/tools/cloudflare-agents",
      "/.well-known/oauth-protected-resource/tools/cloudflare-agents/oauth-mcp",
    ],
    publicUrl: true,
    localOnly:
      "OAuth discovery documents belong at the root of the host, which another Worker serves on s.conao3.com, so this sample runs only with pnpm dev.",
  },
  {
    id: "mcp-elicitation",
    kind: "single",
    title: "MCP elicitation",
    summary:
      "A stateless MCP tool that asks the user for input in two rounds with multi-round-trip requests, carrying signed state between requests.",
    blocks: ["inputRequired", "acceptedContent", "createRequestStateCodec"],
    cost: "Free",
    binding: "MCP_ELICITATION",
    agents: [],
    paths: ["/elicit/mcp"],
  },
  {
    id: "x402",
    kind: "single",
    title: "x402 paid tools",
    summary:
      "An MCP server with a tool that costs USD 0.01 on the Base Sepolia testnet. Unpaid calls get the x402 payment requirements back.",
    blocks: ["withX402", "paidTool", "x402"],
    cost: "Free (testnet, no wallet needed to try)",
    binding: "X402",
    agents: [],
    paths: ["/x402/mcp"],
  },
  {
    id: "workflow",
    kind: "single",
    title: "Workflow",
    summary:
      "A durable multi-step Workflow started from an agent that pauses until a human approves or rejects it.",
    blocks: ["runWorkflow", "AgentWorkflow", "waitForApproval", "onWorkflowProgress"],
    cost: "Free (3,000 steps/day)",
    binding: "WORKFLOW",
    agents: ["workflow-agent"],
    paths: [],
  },
  {
    id: "browser",
    kind: "single",
    title: "Browser",
    summary:
      "Browser Run quick actions: page to Markdown, links, screenshots, and a model that reads a page to answer.",
    blocks: ["agents/browser", "Browser Run", "createQuickActionTools"],
    cost: "Free (10 browser minutes/day)",
    binding: "BROWSER",
    agents: ["browser-agent"],
    paths: [],
  },
  {
    id: "email",
    kind: "single",
    title: "Email",
    summary:
      "An agent that receives mail, keeps an inbox, and replies. The demo page delivers simulated mail.",
    blocks: ["onEmail", "routeAgentEmail", "replyToEmail"],
    cost: "Free",
    binding: "EMAIL",
    agents: ["email-agent"],
    paths: [],
  },
  {
    id: "rag",
    kind: "single",
    title: "RAG",
    summary:
      "Documents chunked and embedded into Vectorize, searched by meaning, and used to answer with citations.",
    blocks: ["Vectorize", "Workers AI embeddings", "generateText"],
    cost: "Free (Vectorize free tier)",
    binding: "RAG",
    agents: ["rag-agent"],
    paths: [],
  },
  {
    id: "codemode",
    kind: "single",
    title: "Code Mode",
    summary:
      "The model writes one JavaScript program that calls the todo tools, run in a sandboxed Dynamic Worker.",
    blocks: ["createCodeTool", "DynamicWorkerExecutor", "worker_loaders"],
    cost: "Free (Workers AI daily allocation)",
    binding: "CODEMODE",
    agents: ["codemode-agent"],
    paths: [],
    localOnly: "Dynamic Workers need Workers Paid, so this sample runs only with pnpm dev.",
  },
  {
    id: "think",
    kind: "single",
    title: "Think harness",
    summary:
      "The Think base class: a ready-made durable agent loop with a persistent workspace filesystem, file tools, and background tasks submitted with submitMessages.",
    blocks: ["Think", "getModel", "workspace", "submitMessages"],
    cost: "Free (Workers AI daily allocation)",
    binding: "THINK",
    agents: ["think-agent"],
    paths: [],
  },
  {
    id: "sub-agents",
    kind: "single",
    title: "Sub-agents",
    summary:
      "A Think agent that hands work to Researcher and Planner sub-agents with agentTool; each helper runs its own loop and storage, and progress streams to the page.",
    blocks: ["agentTool", "sub-agents", "useAgentToolEvents", "createFetchTools"],
    cost: "Free (Workers AI daily allocation)",
    binding: "SUB_AGENTS",
    agents: ["sub-agents-agent"],
    paths: [],
  },
  {
    id: "voice",
    kind: "single",
    title: "Voice",
    summary:
      "Talk to an agent: microphone audio over WebSocket, Deepgram Flux speech recognition, a model with tools, and Deepgram Aura speech, all on Workers AI.",
    blocks: ["withVoice", "WorkersAIFluxSTT", "WorkersAITTS", "useVoiceAgent"],
    cost: "Free (about 14 min of speech recognition a day)",
    binding: "VOICE",
    agents: ["voice-agent"],
    paths: [],
  },
  {
    id: "storage",
    kind: "single",
    title: "D1 and KV",
    summary:
      "Where agent data can live: the agent's own state and SQLite, a D1 database shared by every agent, and KV for small values that expire.",
    blocks: ["D1", "KV", "setState"],
    cost: "Free",
    binding: "STORAGE",
    agents: ["storage-agent"],
    paths: [],
  },
  {
    id: "ai-gateway",
    kind: "single",
    title: "AI Gateway",
    summary:
      "Workers AI calls routed through AI Gateway: response caching with a TTL, request metadata, and the gateway log of each call (cache hit, latency, tokens).",
    blocks: ["AI Gateway", "cacheTtl", "getLog"],
    cost: "Free",
    binding: "AI_GATEWAY",
    agents: ["ai-gateway-agent"],
    paths: [],
  },
  {
    id: "queue-fiber",
    kind: "single",
    title: "Queue and fibers",
    summary:
      "Background work that survives eviction: a FIFO task queue with retries, and a durable fiber that checkpoints with stash and resumes from the checkpoint after a restart.",
    blocks: ["queue", "dequeue", "startFiber", "stash", "onFiberRecovered", "cancelFiber"],
    cost: "Free",
    binding: "QUEUE_FIBER",
    agents: ["queue-fiber-agent"],
    paths: [],
  },
  {
    id: "observability",
    kind: "single",
    title: "Observability",
    summary:
      "A custom observability sink that still publishes every agent event and also streams it to the page as a live log, with Workers Logs enabled.",
    blocks: ["observability", "genericObservability", "broadcast", "Workers Logs"],
    cost: "Free (200,000 log events/day)",
    binding: "OBSERVABILITY",
    agents: ["observability-agent"],
    paths: [],
  },
  {
    id: "push",
    kind: "single",
    title: "Push notifications",
    summary:
      "An agent that sends Web Push notifications with VAPID, now or from a scheduled reminder, so they arrive even after the tab is closed.",
    blocks: ["web-push", "this.schedule", "this.sql", "service worker"],
    cost: "Free",
    binding: "PUSH",
    agents: ["push-agent"],
    paths: [],
  },
  {
    id: "github-webhook",
    kind: "single",
    title: "GitHub webhook",
    summary:
      "A Worker that verifies GitHub webhook signatures and hands each event to an agent per repository, which keeps stats and an event feed.",
    blocks: ["onRequest", "getAgentByName", "HMAC-SHA256", "this.sql"],
    cost: "Free",
    binding: "GITHUB_WEBHOOK",
    agents: ["repo-agent"],
    paths: ["/webhooks/github"],
  },
  {
    id: "webmcp",
    kind: "single",
    title: "WebMCP",
    summary:
      "Page tools registered with the browser's WebMCP API, plus the MCP server sample's tools bridged into the page with registerWebMcp.",
    blocks: ["registerWebMcp", "modelContext.registerTool", "agents/experimental/webmcp"],
    cost: "Free",
    binding: "MCP_SERVER",
    agents: [],
    paths: [],
    source: "apps/site/web/demos/webmcp.tsx",
  },
  {
    id: "channels",
    kind: "single",
    title: "Channels",
    summary:
      "Experimental: a harness-backed agent shared by everyone in a room through the Web Channel; join under a name in two tabs and chat with each other and the model.",
    blocks: ["ChannelGateway", "Channels.forHarness", "ThinkHarness", "WebChannelClient"],
    cost: "Free (Workers AI daily allocation)",
    binding: "CHANNELS",
    agents: [],
    paths: ["/channels"],
  },
  {
    id: "structured-input",
    kind: "single",
    title: "Structured input",
    summary:
      "Client-side tools without execute that the chat renders as forms: options, yes/no, and a rating, answered with addToolOutput.",
    blocks: ["AIChatAgent", "tool without execute", "addToolOutput"],
    cost: "Free (Workers AI daily allocation)",
    binding: "STRUCTURED_INPUT",
    agents: ["structured-input-agent"],
    paths: [],
  },
  {
    id: "dynamic-tools",
    kind: "single",
    title: "Dynamic tools",
    summary:
      "Tools registered by the page at runtime: add or remove them between messages, and the agent builds them from the schemas the client sends.",
    blocks: ["useAgentChat tools", "createToolsFromClientSchemas", "onToolCall"],
    cost: "Free (Workers AI daily allocation)",
    binding: "DYNAMIC_TOOLS",
    agents: ["dynamic-tools-agent"],
    paths: [],
  },
  {
    id: "mcp-rpc",
    kind: "single",
    title: "MCP over RPC",
    summary:
      "An agent that calls an MCP server in the same Worker through its Durable Object binding, with no HTTP in between.",
    blocks: ["addMcpServer(binding)", "McpAgent", "RPC transport"],
    cost: "Free",
    binding: "MCP_RPC",
    agents: ["mcp-rpc-agent"],
    paths: [],
  },
  {
    id: "capnweb",
    kind: "single",
    title: "Cap'n Web transport",
    summary:
      "The same room over useAgent's default cf-websocket transport and the experimental capnweb transport, where an RpcTarget result arrives as a live stub.",
    blocks: ['transport: "capnweb"', "agent.stub", "RpcTarget", "WebSockets"],
    cost: "Free",
    binding: "CAPNWEB",
    agents: ["capnweb-room"],
    paths: [],
  },
  {
    id: "cross-domain",
    kind: "single",
    title: "Cross-domain",
    summary:
      "A page on one origin connecting to an agent on another with useAgent({ host }), and routeAgentRequest's cors option for HTTP.",
    blocks: ["routeAgentRequest cors", "useAgent host", "Origin"],
    cost: "Free",
    binding: "CROSS_DOMAIN",
    agents: ["cross-domain-agent"],
    paths: [],
    localOnly:
      "The second origin is 127.0.0.1 next to localhost, so this sample runs only with pnpm dev.",
  },
  {
    id: "lifecycle",
    kind: "single",
    title: "Lifecycle, Sessions, Streams",
    summary:
      "A plain Durable Object with the composable Lifecycle runtime: Sessions for branching message history with full-text search, and Streams for a durable chunk log that a reader replays from its cursor.",
    blocks: ["Lifecycle", "Sessions", "Streams", "sseResponse"],
    cost: "Free",
    binding: "LIFECYCLE",
    agents: ["lifecycle-object"],
    paths: [],
  },
  {
    id: "skills",
    kind: "single",
    title: "Agent Skills",
    summary:
      "A Think agent with two skills defined in code: only their descriptions are in the prompt, and the model loads instructions and bundled files with activate_skill and read_skill_resource.",
    blocks: ["Think", "getSkills", "skills.manifest", "activate_skill"],
    cost: "Free (Workers AI daily allocation)",
    binding: "SKILLS",
    agents: ["skills-agent"],
    paths: [],
  },
  {
    id: "readonly",
    kind: "single",
    title: "Readonly connections",
    summary:
      "An editor and a viewer on the same agent: a ?mode=view connection receives state but cannot write it, and a writable connection promotes or demotes others live.",
    blocks: ["shouldConnectionBeReadonly", "setConnectionReadonly", "isConnectionReadonly"],
    cost: "Free",
    binding: "READONLY",
    agents: ["readonly-agent"],
    paths: [],
  },
  {
    id: "pi-harness",
    kind: "single",
    title: "Pi harness",
    summary:
      "The Agents SDK Pi Quick Start on the Free plan: PiHarness on a plain Durable Object, a free Workers AI model through createAI, and a Workspace filesystem stored in the object.",
    blocks: ["PiHarness", "Lifecycle", "createAI", "@cloudflare/computer"],
    cost: "Free (Workers AI daily allocation)",
    binding: "PI_HARNESS",
    agents: ["pi-agent"],
    paths: [],
  },
  {
    id: "research",
    kind: "combo",
    title: "Research assistant",
    summary:
      "Chat + Browser Run + approval + scheduling: the model reads pages, and after you approve it, re-reads a page on an interval and keeps summaries.",
    blocks: ["AIChatAgent", "Browser Run", "needsApproval", "scheduleEvery"],
    cost: "Free (Workers AI + 10 browser minutes/day)",
    binding: "RESEARCH",
    agents: ["research-agent"],
    paths: [],
  },
  {
    id: "inbox",
    kind: "combo",
    title: "Support inbox",
    summary:
      "Email + RAG + Workers AI: each incoming mail is answered from the documents stored by the RAG sample, with the sources it used.",
    blocks: ["onEmail", "Vectorize", "generateText", "replyToEmail"],
    cost: "Free",
    binding: "INBOX",
    agents: ["inbox-agent"],
    paths: [],
  },
  {
    id: "tool-hub",
    kind: "combo",
    title: "Tool hub (MCP)",
    summary:
      "MCP server + Browser Run + RAG: one MCP endpoint that lets Claude Code read web pages and search or ask the RAG documents.",
    blocks: ["createMcpHandler", "Browser Run", "Vectorize"],
    cost: "Free (10 browser minutes/day)",
    binding: "TOOL_HUB",
    agents: [],
    paths: ["/hub/mcp"],
  },
] as const satisfies readonly Sample[]

export type SampleId = (typeof samples)[number]["id"]

/** `pathname` without BASE, with its leading slash, or undefined outside BASE. */
export const pathBelowBase = (pathname: string): string | undefined =>
  pathname.startsWith(BASE) ? pathname.slice(BASE.length - 1) : undefined

const agentPath = /^\/agents\/([^/]+)(\/|$)/
const isAt = (pathname: string) => (path: string) =>
  pathname === path || pathname.startsWith(`${path}/`)

/** The sample that answers a request for `pathname`, the path of the public URL. */
export const findSample = (pathname: string): Sample | undefined => {
  const path = pathBelowBase(pathname)
  if (path === undefined) {
    return samples.find((s: Sample) => s.hostPaths?.some(isAt(pathname)))
  }
  const agent = agentPath.exec(path)?.[1]
  return samples.find(
    (s: Sample) => (agent !== undefined && s.agents.includes(agent)) || s.paths.some(isAt(path)),
  )
}
