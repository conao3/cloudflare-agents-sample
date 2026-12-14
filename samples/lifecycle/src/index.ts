import { DurableObject } from "cloudflare:workers"
import { routeAgentRequest } from "agents"
import { Lifecycle } from "agents/lifecycle"
import { Sessions, type SessionMessage } from "agents/sessions"
import { sseResponse, Streams } from "agents/streams"
import {
  tickerWords,
  type HistoryView,
  type ObjectInfo,
  type SessionMessageView,
  type StreamStatusView,
} from "./types.ts"

const textOf = (message: SessionMessage): string =>
  message.parts.map((p) => ("text" in p && typeof p.text === "string" ? p.text : "")).join("")

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export class LifecycleObject extends DurableObject<Env> {
  readonly sessions = new Sessions()
  readonly streams = new Streams()
  readonly lifecycle = Lifecycle.install(this).use(this.sessions).use(this.streams)
  readonly session = this.sessions.session()
  startedAt = ""

  async onStart(): Promise<void> {
    this.startedAt = new Date().toISOString()
    const starts = ((await this.ctx.storage.get<number>("starts")) ?? 0) + 1
    await this.ctx.storage.put("starts", starts)
  }

  async info(): Promise<ObjectInfo> {
    return {
      name: this.lifecycle.name,
      starts: (await this.ctx.storage.get<number>("starts")) ?? 0,
      startedAt: this.startedAt,
    }
  }

  async history(leafId: string | null): Promise<HistoryView> {
    const leaf = leafId ?? (await this.session.getLatestLeaf())?.id ?? null
    if (leaf === null) return { leafId: null, messages: [] }
    const path = await this.session.getHistory({ leafId: leaf })
    const messages = await Promise.all(
      path.map(async (m): Promise<SessionMessageView> => ({
        id: m.id,
        role: m.role,
        text: textOf(m),
        children: (await this.session.getBranches(m.id)).map((c) => c.id),
      })),
    )
    return { leafId: leaf, messages }
  }

  async produce(streamId: string): Promise<void> {
    const stream = await this.streams.open(streamId, { metadata: { kind: "ticker" } })
    for (let i = stream.cursor; i < tickerWords.length; i++) {
      await sleep(500)
      stream.append({ n: i, word: tickerWords[i] ?? "" })
    }
    stream.close()
  }

  async onRequest(request: Request): Promise<Response> {
    const url = new URL(request.url)
    const [, , , , action = "", arg] = url.pathname.split("/")
    const method = request.method

    if (method === "GET" && action === "info") return Response.json(await this.info())

    if (method === "GET" && action === "history") {
      return Response.json(await this.history(url.searchParams.get("leaf")))
    }

    if (method === "POST" && action === "messages") {
      const body = await request.json<{
        text?: unknown
        role?: unknown
        parentId?: unknown
      }>()
      if (typeof body.text !== "string" || body.text.trim() === "" || body.text.length > 2000) {
        return Response.json({ error: "text must be 1-2000 characters" }, { status: 400 })
      }
      const role = body.role === "assistant" ? "assistant" : "user"
      const parentId = typeof body.parentId === "string" ? body.parentId : undefined
      const result = await this.session.appendMessage(
        { id: crypto.randomUUID(), role, parts: [{ type: "text", text: body.text }] },
        parentId === undefined ? { source: "client" } : { parentId, source: "client" },
      )
      return Response.json({ id: result.message.id })
    }

    if (method === "POST" && action === "clear") {
      await this.session.clearMessages()
      return Response.json({ ok: true })
    }

    if (method === "GET" && action === "search") {
      const q = url.searchParams.get("q") ?? ""
      if (q.trim() === "") return Response.json([])
      const hits = await this.session.search(q)
      return Response.json(hits.map((h) => ({ id: h.id, role: h.role, content: h.content })))
    }

    if (method === "GET" && action === "streams" && arg !== undefined) {
      return sseResponse(this.streams, arg, { request })
    }

    if (method === "GET" && action === "streams") {
      const list = await this.streams.list({ limit: 10 })
      return Response.json(
        list.map((s): StreamStatusView => ({
          streamId: s.streamId,
          state: s.state,
          cursor: s.cursor,
          createdAt: s.createdAt,
        })),
      )
    }

    if (method === "POST" && action === "streams") {
      const streamId = `ticker-${Date.now()}`
      this.ctx.waitUntil(this.produce(streamId))
      return Response.json({ streamId })
    }

    return new Response("Not found", { status: 404 })
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return (await routeAgentRequest(request, env)) ?? new Response("Not found", { status: 404 })
  },
} satisfies ExportedHandler<Env>
