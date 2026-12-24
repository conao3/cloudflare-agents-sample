import type { SampleId } from "../src/samples.ts"

/** Code taken from a tracked file: the block that starts at the line containing `from`. */
export type Snippet = {
  caption: string
  from: string
  /** Lines to include above `from`, such as a decorator. */
  above?: number
  /** The number of lines, for code that is not one block. */
  lines?: number
  file?: string
}

export type Content = {
  /** The page heading and, with the site name, the title of its search result. */
  heading: string
  description: string
  /** When this pattern fits, and what to use when it does not. */
  when: string
  /** Free plan behavior that is specific to this sample. */
  limits: string
  code: readonly Snippet[]
  related: readonly SampleId[]
}

export const content: Record<SampleId, Content> = {
  "state-counter": {
    heading: "Sync Cloudflare Agent State to Every Tab with setState",
    description:
      "A Cloudflare Agents SDK counter with setState, @callable RPC and a SQLite history table. One Durable Object per name, running on the Workers Free plan.",
    when: "Start here if you are new to the Agents SDK. The same three pieces (state that is pushed to clients, methods the browser can call, and SQL for history) carry over to dashboards, multiplayer documents and live forms. Keep the state small, because each change sends the whole state to every connected client. Rows that only some clients need belong in SQLite.",
    limits:
      "The counter only uses a SQLite-backed Durable Object and WebSocket messages. It calls no model, so there are no Neurons to run out of.",
    code: [
      {
        caption: "Update the state and record the change in SQLite",
        from: "add(delta: number)",
        above: 1,
      },
      { caption: "Read rows back with the sql tag", from: "history(limit: number)", above: 1 },
    ],
    related: ["scheduler", "readonly", "storage"],
  },
  scheduler: {
    heading: "Cloudflare Agents Schedule API: Delays, Dates, Cron, Intervals",
    description:
      "Schedule work inside a Cloudflare Agent with schedule and scheduleEvery: a delay, a date, a cron expression or an interval. Tested on the Workers Free plan.",
    when: "Use it for reminders, polling and cleanup that belong to one agent instance, such as one user or one room. Each instance keeps its own list of schedules, so there is no shared cron job that has to loop over every user. For one job per Worker, a Cron Trigger is simpler.",
    limits:
      "Schedules are rows in the agent's SQLite, and a Durable Object alarm wakes the agent. The agent sleeps between runs, so only the runs themselves use the daily request and duration allowance. A short interval left running is the easiest way to use that allowance up.",
    code: [
      {
        caption: "One method per kind of schedule",
        from: "async add(request: ScheduleRequest)",
        above: 1,
      },
    ],
    related: ["push", "queue-fiber", "research"],
  },
  chat: {
    heading: "AIChatAgent on Workers AI with Tools and Human Approval",
    description:
      "A streaming chat on Cloudflare Workers AI with AIChatAgent: persisted history, a server tool, a browser-side tool, and a tool that waits for user approval.",
    when: "Use it for a chat where some tools run on the server, some need the browser, and some must not run without consent. If you want the agent loop, file tools and background turns ready-made, look at the Think sample instead.",
    limits:
      "The model is @cf/zai-org/glm-4.7-flash, which supports function calling and runs on a free account. The default models of the Quick Start need Workers Paid, so copying it unchanged fails on a free account.",
    code: [
      { caption: "A tool that pauses until the user approves it", from: "transferPoints: tool({" },
      { caption: "A tool without execute runs in the browser", from: "getLocalTime: tool({" },
    ],
    related: ["structured-input", "dynamic-tools", "think"],
  },
  "mcp-server": {
    heading: "Stateless MCP Server on Cloudflare Workers: createMcpHandler",
    description:
      "Build a stateless MCP server on Cloudflare Workers with createMcpHandler and connect Claude Code over Streamable HTTP. Working code and a live endpoint.",
    when: "Choose createMcpHandler when your tools do not need to remember anything between requests, which covers most API wrappers and utilities. It needs no Durable Object. McpAgent, the older stateful class, is feature-frozen, and new servers should start from createMcpHandler.",
    limits:
      "Each tool call is one Worker request, and this sample has no Durable Object or model binding. CPU time per request is the limit to watch if your tools parse large inputs.",
    code: [
      {
        caption: "Serve a new McpServer for each request",
        from: "fetch(request: Request, env: Env, ctx",
      },
      { caption: "Register a tool with a zod schema", from: "server.registerTool(" },
    ],
    related: ["mcp-oauth", "mcp-elicitation", "tool-hub"],
  },
  "mcp-client": {
    heading: "Connect a Cloudflare Agent to MCP Servers with addMcpServer",
    description:
      "Use a Cloudflare Agent as an MCP client: connect with addMcpServer, authorize with OAuth in a popup, answer elicitation forms, and call remote tools.",
    when: "Use it when your agent should use tools that someone else hosts. The agent keeps the connections in its storage, so a user connects a server once and the agent reconnects after it wakes up. If the server is in the same Worker, the RPC transport avoids HTTP altogether.",
    limits:
      "Connections are held by the Durable Object, and no model is involved until you pass the tools to one. A Worker that calls another Worker of the same account through its public URL needs the global_fetch_strictly_public compatibility flag.",
    code: [
      {
        caption: "Close the popup after OAuth, and route questions to the browser",
        from: "override onStart()",
      },
      {
        caption: "Connect to a server and call its tools",
        from: "async callTool(serverId: string",
        above: 1,
      },
    ],
    related: ["mcp-server", "mcp-oauth", "mcp-rpc"],
  },
  "mcp-oauth": {
    heading: "Add OAuth 2.1 to an MCP Server on Cloudflare Workers",
    description:
      "Protect a remote MCP server with OAuth 2.1 using workers-oauth-provider: dynamic client registration, a consent page, and tools that read the caller.",
    when: "Use it when tools act on behalf of a user or expose private data. The sample approves a single demo user. In a real server, replace that part with your own login before you show the consent page, and keep the rest of the flow.",
    limits:
      "Grants and tokens are stored in Workers KV, which has a free tier. The MCP server itself stays stateless and needs no Durable Object. The demo is local only because OAuth discovery documents belong at the root of the host, and another Worker serves the root of this one.",
    code: [
      { caption: "Read the authorized user inside a tool", from: "async ({ greeting })" },
      { caption: "Exchange the approved consent for a redirect", from: "const decide = async" },
    ],
    related: ["mcp-server", "mcp-client", "x402"],
  },
  "mcp-elicitation": {
    heading: "MCP Elicitation on Workers: Ask the User Mid-Tool-Call",
    description:
      "Ask for user input during an MCP tool call without a session: inputRequired, acceptedContent and signed requestState on Cloudflare Workers.",
    when: "Use it when a tool cannot finish without a choice, a missing field or a confirmation. The server signs its progress and hands it to the client, so a two-step form needs no Durable Object and no stored session. Clients that only speak the older stateful protocol are rejected here on purpose.",
    limits:
      "Every round is an independent Worker request and nothing waits in memory. You need one secret of at least 32 bytes to sign the state.",
    code: [
      {
        caption: "Reject invalid answers before asking for confirmation",
        from: 'if (state.step === "details")',
      },
      {
        caption: "Sign the state and accept only stateless clients",
        from: "fetch(request: Request, env: Env, ctx",
      },
    ],
    related: ["mcp-server", "mcp-client", "structured-input"],
  },
  x402: {
    heading: "Charge per MCP Tool Call with x402 on Cloudflare Workers",
    description:
      "Put a price on an MCP tool with withX402 and paidTool. This Cloudflare Workers sample returns x402 payment requirements for USD 0.01 on a testnet.",
    when: "Use it to test pay-per-call tools for agents before you handle real money. Free and paid tools can live on the same server. The sample stops at the payment requirements, so settle a payment with a funded testnet wallet before you move to a real network.",
    limits:
      "The Worker is stateless and uses no paid Cloudflare feature. The network is Base Sepolia, so the price is in testnet USDC. The recipient address in the configuration is a placeholder.",
    code: [
      {
        caption: "A free tool and a paid tool on one server",
        from: "const createServer = (recipient",
      },
    ],
    related: ["mcp-server", "mcp-client", "mcp-oauth"],
  },
  workflow: {
    heading: "Human Approval in Cloudflare Workflows with waitForApproval",
    description:
      "Start a Cloudflare Workflow from an agent, pause it at waitForApproval, and stream progress to the browser. Runs on the Workers Free plan.",
    when: "Use a Workflow when a job has several steps that must not repeat after a failure, or when it waits for a person. The agent starts the job and shows its progress, and the Workflow keeps the results of finished steps. For short background work without a wait, the agent's own queue is enough.",
    limits:
      "Each step.do counts toward the daily steps of the Free plan. The approval in this sample times out after 1 hour.",
    code: [
      { caption: "Wait for a person between two durable steps", from: "override async run(event" },
      {
        caption: "Resume the waiting step from the agent",
        from: "async approve(id: string)",
        above: 1,
      },
    ],
    related: ["queue-fiber", "scheduler", "chat"],
  },
  browser: {
    heading: "Read and Screenshot Web Pages from an Agent: Browser Run",
    description:
      "Turn pages into Markdown, list links, take screenshots, and let a model read a page with createQuickActionTools on Cloudflare Browser Run.",
    when: "Use quick actions when one call per page is enough: read it, list its links or capture it. They render JavaScript, which a plain fetch does not. For static pages, a fetch tool saves browser minutes.",
    limits:
      "Browser minutes are the scarce part. In production, more than a few quick actions per minute returned HTTP 429 on the Free plan, so space out calls and handle that status.",
    code: [
      {
        caption: "Give a model the quick actions as tools",
        from: "ask(url: string, question: string)",
        above: 1,
      },
      { caption: "Read a page as Markdown", from: "markdown(url: string)", above: 1 },
    ],
    related: ["research", "tool-hub", "sub-agents"],
  },
  email: {
    heading: "Build an Email Agent on Cloudflare: onEmail, replyToEmail",
    description:
      "Receive, parse and answer mail in a Cloudflare Agent with onEmail, routeAgentEmail and replyToEmail. Try it with simulated mail in the live demo.",
    when: "Use it for mailboxes that answer or file messages by themselves. The demo delivers simulated mail through the same onEmail method, so you can develop the agent before you touch DNS. Receiving real mail needs Email Routing on a zone whose MX records point to Cloudflare.",
    limits:
      "Inbound mail and replies to it fit the Free plan. Sending to arbitrary addresses needs Workers Paid, so this sample only replies.",
    code: [
      { caption: "Parse a message and reply to it", from: "async onEmail(email: AgentEmail)" },
      { caption: "Route mail from Email Routing to one agent", from: "async email(message" },
    ],
    related: ["inbox", "scheduler", "github-webhook"],
  },
  rag: {
    heading: "RAG on Cloudflare: Vectorize, Workers AI and Cited Answers",
    description:
      "Chunk documents, embed them with bge-m3, search Vectorize, and answer with citations. A complete RAG agent in TypeScript on the Workers Free plan.",
    when: "Use it when answers must come from your own documents and point back to them. Each agent instance has its own Vectorize namespace, so one index serves many separate document sets. The sample splits on paragraphs, which is enough for short text. Long structured documents need a better splitter.",
    limits:
      "Embeddings and answers use Workers AI, and Vectorize counts stored and queried dimensions. bge-m3 produces 1,024 dimensions per chunk. New vectors take a few seconds to become searchable.",
    code: [
      { caption: "Answer from numbered context", from: "async ask(question: string)", above: 1 },
      {
        caption: "Search the namespace of this agent",
        from: "async search(query: string",
        above: 1,
      },
    ],
    related: ["inbox", "tool-hub", "storage"],
  },
  codemode: {
    heading: "Code Mode for Cloudflare Agents: Let the Model Write Code",
    description:
      "Code Mode gives a model one tool and lets it write a program that calls your functions in a Dynamic Worker. Sample code and Free plan limits.",
    when: "Use it when a task needs many tool calls in a row, such as adding ten todos and marking three of them. The model writes one program instead of one call per step. With two or three simple tools, ordinary tool calls are easier to follow.",
    limits:
      "This sample does not run on a free account in production. Dynamic Workers need Workers Paid, and a deploy without it is rejected with code 10195. It runs locally with wrangler dev.",
    code: [
      {
        caption: "Wrap the tools in a single code tool",
        from: "const codemode = createCodeTool({",
      },
    ],
    related: ["chat", "think", "sub-agents"],
  },
  think: {
    heading: "Cloudflare Think Harness: Agent Loop with a File Workspace",
    description:
      "Extend Think to get a durable agent loop, chat history, a workspace filesystem and background turns from two methods. Runs on the Workers Free plan.",
    when: "Use Think when you want an assistant that keeps files and finishes work after the browser has closed, and you do not want to write the loop. Use AIChatAgent when you need control over how each turn calls the model.",
    limits:
      "The workspace lives in the Durable Object's SQLite, so files need no container and no Dynamic Worker. Model calls use the daily Workers AI allowance.",
    code: [
      {
        caption: "Queue a turn that continues without the browser",
        from: "async submitTask(prompt: string)",
        above: 1,
      },
      { caption: "Read the files that the model wrote", from: "async files(): Promise", above: 1 },
    ],
    related: ["skills", "sub-agents", "pi-harness"],
  },
  "sub-agents": {
    heading: "Agents as Tools: Delegate to Sub-Agents with agentTool",
    description:
      "A Cloudflare Think agent that delegates to Researcher and Planner sub-agents with agentTool, each with its own loop, storage and live progress.",
    when: "Use sub-agents when a task splits into parts that need different instructions or tools, and you want their long intermediate output kept out of the main conversation. Every helper adds model calls and time, so a single agent with more tools is the better first attempt.",
    limits:
      "Helpers run inside the parent's Durable Object and need no binding of their own. One question can start several model loops, which uses the Workers AI allowance faster than a plain chat.",
    code: [
      { caption: "Expose two helper agents as tools", from: "research: agentTool(Researcher, {" },
      { caption: "Limit the pages that a helper can fetch", from: "return createFetchTools({" },
    ],
    related: ["think", "browser", "research"],
  },
  voice: {
    heading: "Build a Voice Agent on Cloudflare Workers AI: withVoice",
    description:
      "A browser voice agent with withVoice, Deepgram Flux speech recognition, a model with tools and Aura speech, all on Cloudflare Workers AI.",
    when: "Use it for hands-free assistants, spoken reminders and voice front ends to an existing agent. Audio, text and speech share the agent's WebSocket, so there is no media server to run. Keep the answers short, because the user has to listen to all of them.",
    limits:
      "Speech uses the daily Workers AI allowance quickly: it covers about 14 minutes of recognition or about 7,300 characters of speech a day.",
    code: [
      {
        caption: "Choose the speech recognition and speech models",
        from: "override createTranscriber(",
      },
      { caption: "Speak a scheduled reminder to every caller", from: "async speakReminder(" },
    ],
    related: ["chat", "scheduler", "channels"],
  },
  storage: {
    heading: "Agent State, D1 or KV: Where to Store Data in Cloudflare Agents",
    description:
      "Compare the three places an agent can keep data on Cloudflare: its own state and SQLite, a shared D1 database, and KV values that expire.",
    when: "Keep data in the agent when only that agent uses it. Use D1 when several agents or Workers query the same tables. Use KV for small values that are read often and can be slightly out of date, such as cached settings.",
    limits:
      "All three have a free tier. KV values here live for at least 60 seconds, which is the minimum expirationTtl, and list is eventually consistent.",
    code: [
      {
        caption: "Write to a D1 database shared by every agent",
        from: "async sign(author: string",
        above: 1,
      },
      { caption: "Store a KV value that expires", from: "async putNote(key: string", above: 1 },
    ],
    related: ["state-counter", "rag", "lifecycle"],
  },
  "ai-gateway": {
    heading: "Cache Workers AI Responses with AI Gateway in an Agent",
    description:
      "Route Workers AI calls through AI Gateway from a Cloudflare Agent: set cacheTtl, skip the cache, and read cache hits, latency and tokens with getLog.",
    when: "Use it when users repeat the same questions or when you need to see what each model call took. The gateway is an option on env.AI.run, so you can add it to an existing agent without changing the prompts.",
    limits:
      "A cached answer does not run the model again. In production, a repeated question came back from the gateway cache in about 100 ms, once the first answer had been stored for a few seconds.",
    code: [
      {
        caption: "Read what the gateway recorded for a call",
        from: "async log(logId: string)",
        above: 1,
      },
      {
        caption: "Send a call through the gateway",
        from: "const output: unknown = await this.env.AI.run(",
      },
    ],
    related: ["chat", "observability", "rag"],
  },
  "queue-fiber": {
    heading: "Durable Background Jobs in Cloudflare Agents: Queues, Fibers",
    description:
      "Run background work that survives Durable Object eviction: a task queue with retries and a fiber that resumes from its last ctx.stash checkpoint.",
    when: "Use the queue for many small independent jobs that may be retried. Use a fiber for one long job that can save its position and continue. If the job has steps that call other systems and must not repeat, a Workflow gives you stronger guarantees.",
    limits:
      "Queue items and checkpoints are rows in the agent's SQLite. A running fiber keeps the Durable Object in memory, so its duration counts toward the daily allowance until it finishes.",
    code: [
      {
        caption: "Continue from the saved step after a restart",
        from: "override async onFiberRecovered(",
      },
      { caption: "Save a checkpoint after every step", from: "private async countFrom(" },
    ],
    related: ["workflow", "scheduler", "lifecycle"],
  },
  observability: {
    heading: "Stream Cloudflare Agents Events to a Live Log in the Browser",
    description:
      "Replace the observability sink of a Cloudflare Agent to broadcast RPC, state, schedule, queue and fiber events to the page, and keep Workers Logs.",
    when: "Use a custom sink while you build an agent and want to see which events a click causes, or to forward events to your own system. For production logs, the enabled flag in wrangler.jsonc may be all you need.",
    limits:
      "On the Free plan, Workers Logs takes up to 200,000 log events a day and keeps them for 3 days. The live log uses broadcast instead of state, because setState inside the sink would emit another event.",
    code: [
      {
        caption: "Forward each event and broadcast it",
        from: "override observability: Observability = {",
      },
    ],
    related: ["queue-fiber", "ai-gateway", "scheduler"],
  },
  push: {
    heading: "Send Web Push Notifications from a Cloudflare Agent (VAPID)",
    description:
      "Subscribe a browser and send Web Push from a Cloudflare Agent with web-push and VAPID, now or from a scheduled reminder after the tab has closed.",
    when: "Use it when an agent finishes something while the user is away. A WebSocket message only reaches open tabs, but a push arrives through the browser's push service. The user has to grant permission, so ask at the moment when the reminder makes sense.",
    limits:
      "Subscriptions and reminders are in the agent's SQLite, and an alarm sends the reminder. You need a VAPID key pair as secrets. Changing the keys invalidates existing subscriptions.",
    code: [
      {
        caption: "Schedule a reminder and store it",
        from: "async createReminder(message: string",
        above: 1,
      },
      { caption: "Send a reminder when the alarm fires", from: "async sendReminder({ id }" },
    ],
    related: ["scheduler", "email", "voice"],
  },
  "github-webhook": {
    heading: "GitHub Webhooks on Cloudflare Workers: Verify and Route",
    description:
      "Verify X-Hub-Signature-256 with WebCrypto and route each GitHub event to one Cloudflare Agent per repository with getAgentByName. Full TypeScript code.",
    when: "The pattern fits any signed webhook: check the signature on the raw body first, then pick the agent that owns the data. One agent per repository keeps events in order and gives each repository its own SQLite history.",
    limits:
      "Each delivery is one Worker request and one call to a Durable Object. The agent keeps the newest 100 events, so its storage does not grow without bound.",
    code: [
      {
        caption: "Check the signature before parsing the event",
        from: "const handleWebhook = async",
      },
      {
        caption: "Compare HMAC-SHA256 signatures in constant time",
        from: "export const verifySignature",
        file: "src/signature.ts",
      },
    ],
    related: ["email", "observability", "state-counter"],
  },
  webmcp: {
    heading: "WebMCP: Register Page Tools for Browser Agents",
    description:
      "Register tools with the browser's WebMCP API, and bridge the tools of a remote MCP server into the page with registerWebMcp from the Agents SDK.",
    when: "Use it to try out how a browser agent could use your page through declared tools instead of reading the screen. The page checks for the API first and shows whether the browser has it, because support is still experimental.",
    limits:
      "The page tools run in the visitor's browser. The bridge calls the stateless MCP server sample, so each remote tool call is one Worker request.",
    code: [
      { caption: "Define the tools that belong to the page", from: "const createPageTools = (" },
    ],
    related: ["mcp-server", "mcp-client", "dynamic-tools"],
  },
  channels: {
    heading: "Shared Chat Room with One AI Agent: Cloudflare Channels",
    description:
      "Put several people and one model in the same room with ChannelGateway, Channels.forHarness and ThinkHarness, the experimental Channels API.",
    when: "Use it to explore one agent that talks to a group instead of a single user. The API is marked experimental and can change between releases, so pin the version of agents if you build on it. The demo takes the participant name from the URL. A real app must take it from a session that it can verify.",
    limits:
      "One Durable Object serves the whole room, and the harness runs one message at a time. Every message that the model answers uses the Workers AI allowance.",
    code: [
      {
        caption: "Compose the harness, channels and WebSockets",
        from: "export class ChannelsAgent",
      },
      { caption: "Route everyone in a room to the same agent", from: "new ChannelGateway({" },
    ],
    related: ["chat", "voice", "lifecycle"],
  },
  "structured-input": {
    heading: "Render AI Tool Calls as Forms with addToolOutput",
    description:
      "Let a model ask for choices, yes/no answers and ratings with tools that have no execute, and render each call as a form in a Cloudflare AIChatAgent chat.",
    when: "Use it when free text would be ambiguous, as in onboarding questions, surveys or picking one of several options. The model decides which question to ask, and your page controls how it looks. The answer returns as a typed tool result, so there is nothing to parse.",
    limits:
      "Showing the form costs nothing, but each answer starts another model step, so a long questionnaire uses more of the daily Workers AI allowance than one prompt.",
    code: [{ caption: "Three question types without execute", from: "const tools = {" }],
    related: ["chat", "dynamic-tools", "mcp-elicitation"],
  },
  "dynamic-tools": {
    heading: "Register AI Tools at Runtime with createToolsFromClientSchemas",
    description:
      "Let the page define an agent's tools at runtime: send JSON Schemas with useAgentChat, build them on a Cloudflare Agent, and run them in the browser.",
    when: "Use it when the application that embeds the agent decides which tools exist, as in a widget, an SDK or a plugin system. Schemas come from the client, so treat them as untrusted input, and keep tools that touch private data on the server.",
    limits:
      "Tool schemas travel with every message and count as model input. Register only the tools that the current page needs.",
    code: [
      { caption: "Build the tools from the client's schemas", from: "const result = streamText({" },
    ],
    related: ["chat", "structured-input", "webmcp"],
  },
  "mcp-rpc": {
    heading: "Call an MCP Server over Durable Object RPC, without HTTP",
    description:
      "Connect a Cloudflare Agent to an MCP server in the same Worker by passing its Durable Object binding to addMcpServer. No URL, fetch or OAuth.",
    when: "Use it when you write both the agent and the tools and still want the MCP interface between them. Props let the agent pass the caller's identity directly. If other clients need the same tools, serve them over HTTP with createMcpHandler as well.",
    limits:
      "Agent and server are two Durable Objects in one Worker, and calls between them do not leave Cloudflare. The transport works with McpAgent, which is feature-frozen.",
    code: [
      {
        caption: "Pass the binding instead of a URL",
        from: "async addCounter(user: string)",
        above: 1,
      },
      { caption: "Keep state inside the MCP server", from: "async ({ amount })" },
    ],
    related: ["mcp-client", "mcp-server", "capnweb"],
  },
  capnweb: {
    heading: "Cap'n Web Transport in Cloudflare Agents: Live RPC Stubs",
    description:
      "Compare the default WebSocket transport of useAgent with the experimental Cap'n Web transport, which returns an RpcTarget as a live stub.",
    when: "Use Cap'n Web when a method should return an object that the client keeps calling, such as a cursor or a handle. The default transport is the better choice for state sync and plain JSON results, because its connections can hibernate.",
    limits:
      "An open Cap'n Web connection keeps the Durable Object in memory, and that duration counts toward the daily allowance. The default transport hibernates while it is idle.",
    code: [
      {
        caption: "An object that the client can keep calling",
        from: "class TallyHandle extends RpcTarget",
      },
      { caption: "Expose the methods of the room", from: "class RoomCallables extends RpcTarget" },
    ],
    related: ["state-counter", "mcp-rpc", "lifecycle"],
  },
  "cross-domain": {
    heading: "Connect to a Cloudflare Agent from Another Domain (CORS)",
    description:
      "Use an agent from a page on another origin: the host option of useAgent for WebSockets, and the cors option of routeAgentRequest for HTTP.",
    when: "Use it when your front end and your agents have different hostnames. CORS does not restrict WebSocket connections, so any site can open one. If only your own pages may connect, check the Origin header in onBeforeConnect.",
    limits:
      "The Worker runs on the Free plan. The demo is local only because it needs two origins, localhost and 127.0.0.1, and this site has only one.",
    code: [
      {
        caption: "Answer the preflight and add the CORS headers",
        from: "async fetch(request: Request, env: Env)",
      },
      { caption: "Record the origin of each visitor", from: "private record(request: Request" },
    ],
    related: ["state-counter", "readonly", "capnweb"],
  },
  lifecycle: {
    heading: "Durable Object Lifecycle with Sessions and Resumable Streams",
    description:
      "Compose a plain Durable Object with Lifecycle, Sessions for branching and searchable history, and Streams that replay from a cursor over SSE.",
    when: "Use Lifecycle when you want parts of the Agents SDK without extending the Agent class. Sessions fits chats where users edit an earlier message and continue from there. Streams fits long output that a client must be able to resume after it loses the connection.",
    limits:
      "Everything is stored in the SQLite of one Durable Object, including the full-text index. Sessions and Streams are marked experimental, so expect changes between releases.",
    code: [
      {
        caption: "Install two capabilities on a DurableObject",
        from: "readonly sessions = new Sessions()",
        lines: 4,
      },
      { caption: "Read one branch of the history", from: "async history(leafId" },
      { caption: "Append to a stream from its cursor", from: "async produce(streamId: string)" },
    ],
    related: ["queue-fiber", "pi-harness", "capnweb"],
  },
  skills: {
    heading: "Agent Skills on Cloudflare: Load Instructions on Demand",
    description:
      "Define Agent Skills in code with skills.manifest. The model sees only names and descriptions, then loads instructions and files when a request matches.",
    when: "Use skills when an agent has several specialized procedures and putting all of them in the system prompt would make every request longer. With one short procedure, the system prompt is simpler. Write each description as the condition for using the skill, because that is all the model sees at first.",
    limits:
      "The skills here contain instructions and files but no scripts, so they need no Worker Loader binding. Loading a skill adds one or two tool calls to the turn.",
    code: [
      { caption: "Return the skill catalog from a Think agent", from: "override getSkills()" },
      { caption: "Tell the model to activate a skill first", from: "override getSystemPrompt()" },
    ],
    related: ["think", "sub-agents", "pi-harness"],
  },
  readonly: {
    heading: "Read-Only WebSocket Connections in Cloudflare Agents",
    description:
      "Give viewers live agent state without write access: shouldConnectionBeReadonly, setConnectionReadonly, and live promotion of a viewer to an editor.",
    when: "Use it for public dashboards, presentations and shared documents where most visitors only watch. The server enforces it, so a modified client still cannot write state. The sample decides by a query parameter. Decide by the user's session in a real app.",
    limits:
      "The check runs when a connection opens and needs no extra storage or product. Callable methods that do not write state still work for viewers, so check permissions in any method that has other side effects.",
    code: [
      {
        caption: "Decide the access level when a client connects",
        from: "override shouldConnectionBeReadonly(",
      },
      {
        caption: "Promote or demote another connection",
        from: "setReadonlyFor(id: string",
        above: 1,
      },
    ],
    related: ["state-counter", "cross-domain", "channels"],
  },
  "pi-harness": {
    heading: "Run the Pi Agent Harness on the Workers Free Plan",
    description:
      "The Cloudflare Agents Pi Quick Start with a model that a free account can call: PiHarness, createAI and a Workspace filesystem in a Durable Object.",
    when: "Use it when you want Pi's transcript, tools and recovery on Cloudflare. Think is the closer fit if you prefer the SDK's own chat protocol and React hooks. The Pi packages are optional peer dependencies of agents, so install them at the versions that your agents release expects.",
    limits:
      "The Quick Start's default model needs Workers Paid. This sample switches to @cf/zai-org/glm-4.7-flash, and its workspace has no execution backend, so it needs neither Containers nor Dynamic Workers.",
    code: [
      {
        caption: "Create a free Workers AI model and a workspace",
        from: "readonly ai = createAI(",
        lines: 3,
      },
      {
        caption: "Accept a prompt once Pi has saved it",
        from: 'if (request.method === "POST" && action === "prompt")',
      },
    ],
    related: ["think", "skills", "lifecycle"],
  },
  research: {
    heading: "AI Research Agent That Watches Web Pages on a Schedule",
    description:
      "Combine AIChatAgent, Browser Run, tool approval and scheduleEvery: a Cloudflare agent that reads pages and re-reads them after you approve.",
    when: "Use it as a starting point for monitoring agents, such as changelogs, prices or status pages. The approval step matters because an approved watch keeps running and using browser minutes until someone stops it.",
    limits:
      "Browser minutes run out first. Each check of a watched page opens the page and asks the model for a summary, so choose an interval in hours and remove watches that you no longer need.",
    code: [
      { caption: "Start a repeated check only after approval", from: "watchPage: tool({" },
      { caption: "Read the page again and store a summary", from: "async recheck(payload" },
    ],
    related: ["browser", "scheduler", "chat"],
  },
  inbox: {
    heading: "AI Support Inbox: Answer Email from Your Own Documents",
    description:
      "Combine onEmail, Vectorize and Workers AI: a Cloudflare agent that answers each incoming mail from stored documents and records its sources.",
    when: "Use it to draft or send first replies to common support questions. The prompt tells the model to hand over to a person when the documents do not cover a question. For customer mail, review replies before you let the agent send them by itself.",
    limits:
      "Each mail needs one embedding, one Vectorize query and one model call. The live demo takes simulated mail, because real delivery needs Email Routing on your own zone.",
    code: [
      {
        caption: "Find knowledge, write a reply and send it",
        from: "async onEmail(email: AgentEmail)",
      },
      { caption: "Ignore weak matches", from: "private async lookup(query: string)" },
    ],
    related: ["email", "rag", "tool-hub"],
  },
  "tool-hub": {
    heading: "One MCP Endpoint for Web Pages and Docs: Tool Hub on Workers",
    description:
      "An MCP server on Cloudflare Workers that lets Claude Code read web pages with Browser Run and search or ask your documents in Vectorize.",
    when: "Use it to give a coding assistant a few tools of your own behind one URL. The server is stateless and only connects bindings, so adding a tool means adding one registerTool call. The sample is public. Put OAuth in front before you connect private documents.",
    limits:
      "Reading a page uses browser minutes, and searching uses Workers AI and Vectorize. Page text is cut at 8,000 characters to keep tool results short.",
    code: [
      {
        caption: "Read a page with Browser Run",
        from: "server.registerTool(",
      },
      { caption: "Answer from the documents with citations", from: "async ({ question })" },
    ],
    related: ["mcp-server", "rag", "browser"],
  },
}
