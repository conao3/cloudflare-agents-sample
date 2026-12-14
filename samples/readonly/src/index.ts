import {
  Agent,
  callable,
  getCurrentAgent,
  routeAgentRequest,
  type Connection,
  type ConnectionContext,
} from "agents"
import type { BoardState, ConnectionInfo } from "./types.ts"

type ConnState = { label?: string }

const labelOf = (connection: Connection<ConnState>): string =>
  connection.state?.label ?? connection.id.slice(0, 8)

export class ReadonlyAgent extends Agent<Env, BoardState> {
  override initialState: BoardState = { note: "", edits: 0, updatedAt: null }

  override shouldConnectionBeReadonly(_connection: Connection, ctx: ConnectionContext): boolean {
    return new URL(ctx.request.url).searchParams.get("mode") === "view"
  }

  override onConnect(connection: Connection<ConnState>, ctx: ConnectionContext) {
    const label = new URL(ctx.request.url).searchParams.get("label") ?? ""
    connection.setState({ label: label.slice(0, 40) || connection.id.slice(0, 8) })
    this.broadcastConnections()
  }

  override onClose(connection: Connection) {
    this.broadcastConnections(connection.id)
  }

  private connectionList(without?: string): ConnectionInfo[] {
    return [...this.getConnections<ConnState>()]
      .filter((c) => c.id !== without)
      .map((c) => ({ id: c.id, label: labelOf(c), readonly: this.isConnectionReadonly(c) }))
  }

  private broadcastConnections(without?: string) {
    this.broadcast(
      JSON.stringify({ type: "connections", connections: this.connectionList(without) }),
    )
  }

  private caller(): Connection<ConnState> {
    const { connection } = getCurrentAgent()
    if (connection === undefined) throw new Error("No calling connection")
    return connection
  }

  @callable()
  whoAmI(): ConnectionInfo {
    const connection = this.caller()
    return {
      id: connection.id,
      label: labelOf(connection),
      readonly: this.isConnectionReadonly(connection),
    }
  }

  @callable()
  connections(): ConnectionInfo[] {
    return this.connectionList()
  }

  // Calls setState, so a readonly connection gets "Connection is readonly".
  @callable()
  editNote(note: string): BoardState {
    const next = {
      note: note.slice(0, 500),
      edits: this.state.edits + 1,
      updatedAt: new Date().toISOString(),
    }
    this.setState(next)
    return next
  }

  // Does not call setState, so it works on a readonly connection too.
  @callable()
  setMyReadonly(readonly: boolean): boolean {
    this.setConnectionReadonly(this.caller(), readonly)
    this.broadcastConnections()
    return readonly
  }

  @callable()
  setReadonlyFor(id: string, readonly: boolean): boolean {
    const target = this.getConnection(id)
    if (target === undefined) throw new Error(`No connection ${id}`)
    if (this.isConnectionReadonly(this.caller())) {
      throw new Error("Only a writable connection can change other connections")
    }
    this.setConnectionReadonly(target, readonly)
    this.broadcastConnections()
    return readonly
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return (await routeAgentRequest(request, env)) ?? new Response("Not found", { status: 404 })
  },
} satisfies ExportedHandler<Env>
