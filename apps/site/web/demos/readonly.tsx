import {
  connectionsMessage,
  whoAmI,
  type BoardState,
  type ConnectionInfo,
} from "@cfas/readonly/types"
import { useAgent } from "agents/react"
import { useCallback, useEffect, useState } from "react"
import { z } from "zod"
import { agentsPrefix, sitePath } from "../base.ts"
import { Button, Card, ConnectionBadge, formatTime, inputClass } from "../ui.tsx"

const errorText = (e: unknown): string => (e instanceof Error ? e.message : String(e))

const Pane = ({ label, view, name }: { label: string; view: boolean; name: string }) => {
  const [draft, setDraft] = useState("")
  const [log, setLog] = useState<string[]>([])
  const [me, setMe] = useState<z.infer<typeof whoAmI> | null>(null)
  const [connections, setConnections] = useState<ConnectionInfo[]>([])
  const note = (line: string) =>
    setLog((l) => [`${new Date().toLocaleTimeString()} ${line}`, ...l].slice(0, 8))

  const agent = useAgent<BoardState>({
    prefix: agentsPrefix,
    agent: "readonly-agent",
    name,
    query: view ? { mode: "view", label } : { label },
    onStateUpdateError: (error) => note(`setState refused: ${error}`),
    onMessage: (event: MessageEvent) => {
      if (typeof event.data !== "string") return
      try {
        const parsed = connectionsMessage.safeParse(JSON.parse(event.data))
        if (parsed.success) setConnections(parsed.data.connections)
      } catch {
        // Not a JSON message of this sample.
      }
    },
  })
  const connected = agent.identified
  const state = agent.state

  const refreshMe = useCallback(async () => {
    setMe(whoAmI.parse(await agent.call("whoAmI", [])))
  }, [agent])

  useEffect(() => {
    if (connected) void refreshMe()
  }, [connected, connections, refreshMe])

  const call = async (method: string, args: unknown[], ok: string) => {
    try {
      await agent.call(method, args)
      note(ok)
    } catch (e) {
      note(`${method} rejected: ${errorText(e)}`)
    }
  }

  return (
    <Card title={`${label} (${view ? "?mode=view" : "writable on connect"})`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <ConnectionBadge connected={connected} />
        {me !== null && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${me.readonly ? "bg-zinc-200 text-zinc-700" : "bg-green-100 text-green-800"}`}
          >
            {me.readonly ? "Readonly" : "Writable"}
          </span>
        )}
      </div>
      <div className="mb-3 rounded border border-zinc-200 bg-zinc-50 p-2 text-base">
        <p className="whitespace-pre-wrap text-zinc-900">{state?.note || "(empty note)"}</p>
        <p className="mt-1 text-sm text-zinc-500">
          {state?.edits ?? 0} edits
          {state?.updatedAt ? `, last at ${formatTime(state.updatedAt)}` : ""}
        </p>
      </div>
      <textarea
        className={`${inputClass} mb-2 w-full`}
        rows={2}
        value={draft}
        placeholder="New note text"
        onChange={(e) => setDraft(e.target.value)}
      />
      <div className="mb-3 flex flex-wrap gap-2">
        <Button
          onClick={() => void call("editNote", [draft], "editNote accepted")}
          disabled={!connected || draft.trim() === ""}
          disabledReason={connected ? "Type a note" : "Waiting for the connection"}
        >
          editNote (@callable)
        </Button>
        <Button
          tone="secondary"
          onClick={() => {
            agent.setState({
              note: draft,
              edits: (state?.edits ?? 0) + 1,
              updatedAt: new Date().toISOString(),
            })
            note("client setState sent")
          }}
          disabled={!connected || draft.trim() === ""}
          disabledReason={connected ? "Type a note" : "Waiting for the connection"}
        >
          Client setState
        </Button>
        <Button
          tone="secondary"
          onClick={() =>
            void call("setMyReadonly", [!(me?.readonly ?? false)], "readonly flag changed")
          }
          disabled={!connected || me === null}
          disabledReason="Waiting for the connection"
        >
          {me?.readonly ? "Unlock myself" : "Lock myself"}
        </Button>
      </div>
      <h3 className="mb-1 text-sm font-semibold text-zinc-600">Connections</h3>
      <ul className="mb-3 flex flex-col gap-1 text-sm">
        {connections.map((c) => (
          <li key={c.id} className="flex items-center gap-2">
            <code className="text-zinc-800">{c.label}</code>
            <span className="text-zinc-500">{c.readonly ? "readonly" : "writable"}</span>
            {c.id !== me?.id && (
              <button
                type="button"
                className="ml-auto text-orange-700 hover:underline"
                onClick={() =>
                  void call(
                    "setReadonlyFor",
                    [c.id, !c.readonly],
                    `${c.readonly ? "promoted" : "demoted"} ${c.label}`,
                  )
                }
              >
                {c.readonly ? "Promote" : "Demote"}
              </button>
            )}
          </li>
        ))}
      </ul>
      <h3 className="mb-1 text-sm font-semibold text-zinc-600">Log</h3>
      <ul className="font-mono text-xs text-zinc-600">
        {log.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    </Card>
  )
}

export const ReadonlyPage = () => (
  <div className="flex flex-col gap-4">
    <p className="text-base text-zinc-600">
      Both panes connect to <code>{sitePath("/agents/readonly-agent/default")}</code>. The viewer
      connects with <code>?mode=view</code>, so <code>shouldConnectionBeReadonly</code> marks it
      readonly: it still receives the note, but its <code>editNote</code> call and client{" "}
      <code>setState</code> are refused. Promote it from the editor, or lock the editor.
    </p>
    <div className="grid gap-4 md:grid-cols-2">
      <Pane label="editor" view={false} name="default" />
      <Pane label="viewer" view name="default" />
    </div>
  </div>
)
