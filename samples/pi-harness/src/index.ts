import { DurableObject } from "cloudflare:workers"
import { Workspace } from "@cloudflare/computer"
import { createPiTools } from "@cloudflare/computer/tools/pi-ai"
import { createModels } from "@earendil-works/pi-ai/models"
import { createRegistry, Harness, type ToolRegistration } from "@earendil-works/pi-durable"
import { routeAgentRequest } from "agents"
import { PiHarness } from "agents/harness/pi"
import { Lifecycle } from "agents/lifecycle"
import { createAI } from "agents/models/pi-ai"
import { promptLimit, readPrompt } from "./prompt.ts"
import { piModel, type PiView, type TranscriptItem } from "./types.ts"

type Part = { type: string; text?: string; name?: string; arguments?: unknown }
type Message = { role: string; content: string | readonly Part[]; toolName?: string }

const textOf = (content: Message["content"]): string =>
  typeof content === "string"
    ? content
    : content
        .filter((p) => p.type === "text")
        .map((p) => p.text ?? "")
        .join("")

const project = (entryId: string, messages: readonly Message[]): TranscriptItem[] =>
  messages.flatMap((m, i): TranscriptItem[] => {
    const id = `${entryId}:${i}`
    if (m.role === "user") return [{ id, role: "user", text: textOf(m.content) }]
    if (m.role === "toolResult")
      return [{ id, role: "tool", tool: m.toolName ?? "tool", text: textOf(m.content) }]
    const parts = typeof m.content === "string" ? [] : m.content
    const calls = parts
      .filter((p) => p.type === "toolCall")
      .map((p, j): TranscriptItem => ({
        id: `${id}:call${j}`,
        role: "tool",
        tool: `${p.name ?? "tool"} (call)`,
        text: JSON.stringify(p.arguments ?? {}),
      }))
    const text = textOf(m.content)
    return [...(text === "" ? [] : [{ id, role: "assistant" as const, text }]), ...calls]
  })

export class PiAgent extends DurableObject<Env> {
  readonly ai = createAI({ binding: this.env.AI })
  readonly registry = createRegistry()
  readonly workspace = new Workspace({ storage: this.ctx.storage })

  readonly harness = new PiHarness({
    harness: async ({ storage, context, instrument }) => {
      await this.workspace.ready()
      const { tools, execute } = createPiTools({ workspace: this.workspace })
      this.registry.install({
        name: "workspace",
        sections: [
          {
            key: "preamble",
            tag: false,
            render: () =>
              "You are a helpful assistant running on the Pi harness inside a Cloudflare Durable Object. " +
              "You have a virtual filesystem stored in the Durable Object's SQLite. Use the file tools " +
              "(ls, read, write, edit, find, grep, delete) when the user asks about files. Keep answers short.",
          },
        ],
        tools: tools.map((tool): ToolRegistration => ({
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters,
          async execute(args, _api, ctx) {
            const result = await execute(
              { id: crypto.randomUUID(), name: tool.name, arguments: args },
              { abortSignal: ctx.abortSignal },
            )
            return { output: result.content, isError: result.isError }
          },
        })),
      })
      const models = createModels()
      models.setProvider(this.ai.provider)
      return Harness.open(storage, instrument({ models, registry: this.registry }), context)
    },
    defaults: { model: this.ai(piModel), maxTurns: 8 },
  })

  readonly lifecycle = Lifecycle.install(this).use(this.harness)

  async view(): Promise<PiView> {
    const [entries, pending, busy, files] = await Promise.all([
      this.harness.messages(),
      this.harness.pending(),
      this.harness.session().busy(),
      this.workspace.fs.find("/", undefined, { limit: 100 }),
    ])
    const fileList = await Promise.all(
      files
        .filter((f) => f.type === "file")
        .map(async (f) => ({
          path: f.path,
          size: (await this.workspace.fs.stat(f.path))?.size ?? 0,
        })),
    )
    return {
      busy,
      pending: pending.length,
      items: entries.flatMap((e) => project(String(e.id), (e.model ?? []) as readonly Message[])),
      files: fileList,
    }
  }

  async onRequest(request: Request): Promise<Response> {
    const action = new URL(request.url).pathname.split("/").at(-1)
    if (request.method === "POST" && action === "prompt") {
      const prompt = readPrompt(await request.text())
      if (prompt === null) {
        const error = `prompt must be 1-${promptLimit} characters`
        return Response.json({ error }, { status: 400 })
      }
      const receipt = await this.harness.submit(prompt, { operationId: crypto.randomUUID() })
      return Response.json({ operationId: receipt.operationId })
    }
    if (request.method === "POST" && action === "reset") {
      await this.harness.session().reset()
      return Response.json({ ok: true })
    }
    if (request.method === "GET" && action === "view") {
      return Response.json(await this.view())
    }
    return new Response("Not found", { status: 404 })
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return (await routeAgentRequest(request, env)) ?? new Response("Not found", { status: 404 })
  },
} satisfies ExportedHandler<Env>
