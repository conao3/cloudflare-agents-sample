import { Agent, callable, getAgentByName, routeAgentRequest } from "agents"
import { checkLimit, readEvent, type WebhookEvent } from "./event.ts"
import { verifySignature } from "./signature.ts"
import { repoAgentName, webhookPath, type RepoEvent, type RepoState } from "./types.ts"

const eventLimit = 100

type EventRow = {
  id: string
  delivery: string | null
  type: string
  action: string | null
  title: string
  detail: string
  url: string | null
  actor: string | null
  received_at: string
}

export class RepoAgent extends Agent<Env, RepoState> {
  override initialState: RepoState = {
    repo: null,
    stats: null,
    events: 0,
    lastEvent: null,
    updatedAt: null,
  }

  override onStart() {
    this.ctx.storage.sql.exec(`create table if not exists events (
      id text primary key,
      delivery text,
      type text not null,
      action text,
      title text not null,
      detail text not null,
      url text,
      actor text,
      received_at text not null
    )`)
  }

  async receive(delivery: string | null, webhook: WebhookEvent): Promise<RepoEvent> {
    const { repo, stats, ...summary } = webhook
    const event: RepoEvent = {
      id: crypto.randomUUID(),
      delivery,
      ...summary,
      receivedAt: new Date().toISOString(),
    }
    this.ctx.storage.sql.exec(
      `insert into events (id, delivery, type, action, title, detail, url, actor, received_at)
      values (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      event.id,
      event.delivery,
      event.type,
      event.action,
      event.title,
      event.detail,
      event.url,
      event.actor,
      event.receivedAt,
    )
    this.ctx.storage.sql.exec(
      `delete from events where id not in (
      select id from events order by received_at desc, rowid desc limit ?
    )`,
      eventLimit,
    )
    this.setState({
      repo,
      stats,
      events: this.count(),
      lastEvent: { type: event.type, at: event.receivedAt },
      updatedAt: event.receivedAt,
    })
    return event
  }

  @callable()
  listEvents(limit: number): RepoEvent[] {
    return this.sql<EventRow>`select * from events order by received_at desc, rowid desc limit ${checkLimit(limit)}`.map(
      (row) => ({
        id: row.id,
        delivery: row.delivery,
        type: row.type,
        action: row.action,
        title: row.title,
        detail: row.detail,
        url: row.url,
        actor: row.actor,
        receivedAt: row.received_at,
      }),
    )
  }

  @callable()
  clearEvents() {
    this.ctx.storage.sql.exec("delete from events")
    this.setState({ ...this.state, events: 0, updatedAt: new Date().toISOString() })
  }

  private count(): number {
    return this.sql<{ n: number }>`select count(*) as n from events`[0]?.n ?? 0
  }
}

const handleWebhook = async (request: Request, env: Env): Promise<Response> => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 })
  const secret = env.GITHUB_WEBHOOK_SECRET
  if (secret === undefined || secret === "") {
    return new Response("GITHUB_WEBHOOK_SECRET is not set", { status: 500 })
  }
  const body = await request.text()
  if (!(await verifySignature(secret, body, request.headers.get("x-hub-signature-256")))) {
    return new Response("Invalid signature", { status: 401 })
  }
  const type = request.headers.get("x-github-event")
  if (type === null) return new Response("Missing X-GitHub-Event", { status: 400 })
  const webhook = readEvent(type, body)
  if ("error" in webhook) return new Response(webhook.error, { status: 400 })
  const name = repoAgentName(webhook.repo)
  const agent = await getAgentByName(env.RepoAgent, name)
  const event = await agent.receive(request.headers.get("x-github-delivery"), webhook)
  return Response.json({ ok: true, agent: name, event })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === webhookPath) return handleWebhook(request, env)
    return (await routeAgentRequest(request, env)) ?? new Response("Not found", { status: 404 })
  },
} satisfies ExportedHandler<Env>
