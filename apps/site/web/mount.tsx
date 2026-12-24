import { StrictMode, type ComponentType } from "react"
import { createRoot } from "react-dom/client"
import type { SampleId } from "../src/samples.ts"

const demos: Record<SampleId, () => Promise<ComponentType>> = {
  "state-counter": async () => (await import("./demos/state-counter.tsx")).StateCounterPage,
  scheduler: async () => (await import("./demos/scheduler.tsx")).SchedulerPage,
  chat: async () => (await import("./demos/chat.tsx")).ChatPage,
  "mcp-server": async () => (await import("./demos/mcp-server.tsx")).McpServerPage,
  "mcp-client": async () => (await import("./demos/mcp-client.tsx")).McpClientPage,
  "mcp-oauth": async () => (await import("./demos/mcp-oauth.tsx")).McpOauthPage,
  "mcp-elicitation": async () => (await import("./demos/mcp-elicitation.tsx")).McpElicitationPage,
  x402: async () => (await import("./demos/x402.tsx")).X402Page,
  workflow: async () => (await import("./demos/workflow.tsx")).WorkflowPage,
  browser: async () => (await import("./demos/browser.tsx")).BrowserPage,
  email: async () => (await import("./demos/email.tsx")).EmailPage,
  rag: async () => (await import("./demos/rag.tsx")).RagPage,
  codemode: async () => (await import("./demos/codemode.tsx")).CodemodePage,
  think: async () => (await import("./demos/think.tsx")).ThinkPage,
  "sub-agents": async () => (await import("./demos/sub-agents.tsx")).SubAgentsPage,
  voice: async () => (await import("./demos/voice.tsx")).VoicePage,
  storage: async () => (await import("./demos/storage.tsx")).StoragePage,
  "ai-gateway": async () => (await import("./demos/ai-gateway.tsx")).AiGatewayPage,
  "queue-fiber": async () => (await import("./demos/queue-fiber.tsx")).QueueFiberPage,
  observability: async () => (await import("./demos/observability.tsx")).ObservabilityPage,
  push: async () => (await import("./demos/push.tsx")).PushPage,
  "github-webhook": async () => (await import("./demos/github-webhook.tsx")).GithubWebhookPage,
  webmcp: async () => (await import("./demos/webmcp.tsx")).WebmcpPage,
  channels: async () => (await import("./demos/channels.tsx")).ChannelsPage,
  "structured-input": async () =>
    (await import("./demos/structured-input.tsx")).StructuredInputPage,
  "dynamic-tools": async () => (await import("./demos/dynamic-tools.tsx")).DynamicToolsPage,
  "mcp-rpc": async () => (await import("./demos/mcp-rpc.tsx")).McpRpcPage,
  capnweb: async () => (await import("./demos/capnweb.tsx")).CapnwebPage,
  "cross-domain": async () => (await import("./demos/cross-domain.tsx")).CrossDomainPage,
  lifecycle: async () => (await import("./demos/lifecycle.tsx")).LifecyclePage,
  skills: async () => (await import("./demos/skills.tsx")).SkillsPage,
  readonly: async () => (await import("./demos/readonly.tsx")).ReadonlyPage,
  "pi-harness": async () => (await import("./demos/pi-harness.tsx")).PiHarnessPage,
  research: async () => (await import("./demos/research.tsx")).ResearchPage,
  inbox: async () => (await import("./demos/inbox.tsx")).InboxPage,
  "tool-hub": async () => (await import("./demos/tool-hub.tsx")).ToolHubPage,
}

const isSampleId = (id: string): id is SampleId => Object.hasOwn(demos, id)

export const mount = async (root: HTMLElement, id: string): Promise<void> => {
  if (!isSampleId(id)) throw new Error(`No demo for ${id}`)
  const Demo = await demos[id]()
  createRoot(root).render(
    <StrictMode>
      <Demo />
    </StrictMode>,
  )
}
