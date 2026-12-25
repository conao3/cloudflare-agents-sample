import {
  historyView,
  objectInfo,
  searchHit,
  streamStatus,
  type HistoryView,
  type ObjectInfo,
  type SearchHit,
  type StreamStatusView,
} from "@cfas/lifecycle/types"
import { useCallback, useEffect, useRef, useState } from "react"
import { z } from "zod"
import { sitePath } from "../base.ts"
import { Button, Card, Field, inputClass } from "../ui.tsx"

const base = (name: string) => sitePath(`/agents/lifecycle-object/${encodeURIComponent(name)}`)

const getJson = async <T,>(url: string, schema: z.ZodType<T>): Promise<T> => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`)
  return schema.parse(await response.json())
}

const postJson = async (url: string, body: unknown): Promise<unknown> => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`)
  return response.json()
}

const Session = ({ name }: { name: string }) => {
  const [view, setView] = useState<HistoryView>({ leafId: null, messages: [] })
  const [leaf, setLeaf] = useState<string | null>(null)
  const [parentId, setParentId] = useState<string | null>(null)
  const [text, setText] = useState("")
  const [role, setRole] = useState<"user" | "assistant">("user")
  const [query, setQuery] = useState("")
  const [hits, setHits] = useState<SearchHit[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    async (leafId: string | null) => {
      const q = leafId === null ? "" : `?leaf=${encodeURIComponent(leafId)}`
      setView(await getJson(`${base(name)}/history${q}`, historyView))
    },
    [name],
  )

  useEffect(() => {
    void load(leaf).catch((e: unknown) => setError(String(e)))
  }, [leaf, load])

  const append = async () => {
    setError(null)
    try {
      const result = z
        .object({ id: z.string() })
        .parse(await postJson(`${base(name)}/messages`, { text, role, parentId }))
      setText("")
      setParentId(null)
      setRole(role === "user" ? "assistant" : "user")
      setLeaf(result.id)
      await load(result.id)
    } catch (e) {
      setError(String(e))
    }
  }

  const search = async () => {
    if (query.trim() === "") return
    setError(null)
    try {
      const url = `${base(name)}/search?q=${encodeURIComponent(query)}`
      setHits(await getJson(url, z.array(searchHit)))
    } catch (e) {
      setError(String(e))
    }
  }

  const clear = async () => {
    setError(null)
    try {
      await postJson(`${base(name)}/clear`, {})
      setLeaf(null)
      setHits(null)
      await load(null)
    } catch (e) {
      setError(String(e))
    }
  }

  return (
    <Card title="Sessions: a message tree">
      <ol className="mb-3 flex flex-col gap-1 text-base">
        {view.messages.length === 0 && <li className="text-zinc-500">No messages yet.</li>}
        {view.messages.map((m) => (
          <li
            key={m.id}
            className={`rounded border p-2 ${m.id === parentId ? "border-orange-400" : "border-zinc-200"}`}
          >
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <span className="font-semibold">{m.role}</span>
              <code>{m.id.slice(0, 8)}</code>
              <button
                type="button"
                className="ml-auto text-orange-700 hover:underline"
                onClick={() => setParentId(m.id === parentId ? null : m.id)}
              >
                {m.id === parentId ? "Cancel branch" : "Branch from here"}
              </button>
            </div>
            <p className="whitespace-pre-wrap text-zinc-900">{m.text}</p>
            {m.children.length > 1 && (
              <div className="mt-1 flex flex-wrap gap-1 text-sm">
                <span className="text-zinc-500">{m.children.length} branches:</span>
                {m.children.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setLeaf(c)}
                    className={`rounded px-1.5 ${view.messages.some((v) => v.id === c) ? "bg-orange-100 text-orange-800" : "bg-zinc-100 text-zinc-700"}`}
                  >
                    {c.slice(0, 8)}
                  </button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="mb-2 flex gap-2">
        <select
          className={inputClass}
          value={role}
          onChange={(e) => setRole(e.target.value === "assistant" ? "assistant" : "user")}
        >
          <option value="user">user</option>
          <option value="assistant">assistant</option>
        </select>
        <input
          className={`${inputClass} flex-1`}
          value={text}
          placeholder={parentId === null ? "Append to the current leaf" : "Append as a new branch"}
          onChange={(e) => setText(e.target.value)}
        />
        <Button onClick={() => void append()} disabled={text.trim() === ""} disabledReason="Type">
          Append
        </Button>
      </div>
      <div className="mb-3 flex gap-2">
        <Button tone="secondary" onClick={() => setLeaf(null)}>
          Latest leaf
        </Button>
        <Button
          tone="danger"
          onClick={() => void clear()}
          disabled={view.messages.length === 0}
          disabledReason="Nothing to clear"
        >
          Clear
        </Button>
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          void search()
        }}
      >
        <input
          className={`${inputClass} flex-1`}
          value={query}
          placeholder="Full-text search (FTS5)"
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button
          tone="secondary"
          onClick={() => void search()}
          disabled={query.trim() === ""}
          disabledReason="Type a word"
        >
          Search
        </Button>
      </form>
      {hits !== null && (
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          {hits.length === 0 && <li className="text-zinc-500">No hits.</li>}
          {hits.map((h) => (
            <li key={h.id}>
              <button
                type="button"
                className="text-left text-orange-700 hover:underline"
                onClick={() => setLeaf(h.id)}
              >
                {h.role} <code>{h.id.slice(0, 8)}</code>: {h.content}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error !== null && <p className="mt-2 text-base text-red-700">{error}</p>}
    </Card>
  )
}

type Chunk = { seq: number; word: string }

const StreamsCard = ({ name }: { name: string }) => {
  const [streams, setStreams] = useState<StreamStatusView[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [chunks, setChunks] = useState<Chunk[]>([])
  const [status, setStatus] = useState("idle")
  const source = useRef<EventSource | null>(null)

  const refresh = useCallback(async () => {
    setStreams(await getJson(`${base(name)}/streams`, z.array(streamStatus)))
  }, [name])

  useEffect(() => {
    void refresh()
    const timer = setInterval(() => void refresh(), 2000)
    return () => clearInterval(timer)
  }, [refresh])

  const disconnect = () => {
    source.current?.close()
    source.current = null
    setStatus("disconnected")
  }

  useEffect(() => () => source.current?.close(), [])

  const connect = (streamId: string, from: number) => {
    source.current?.close()
    const es = new EventSource(`${base(name)}/streams/${streamId}?from=${from}`)
    source.current = es
    setStatus(`reading from cursor ${from}`)
    es.addEventListener("message", (event: MessageEvent<string>) => {
      const data = z.object({ n: z.number(), word: z.string() }).parse(JSON.parse(event.data))
      setChunks((c) => [...c, { seq: Number(event.lastEventId), word: data.word }])
    })
    es.addEventListener("up-to-date", () => setStatus("up to date, tailing live chunks"))
    es.addEventListener("done", () => {
      setStatus("stream completed")
      es.close()
    })
    es.addEventListener("error", () => {
      if (es.readyState === EventSource.CLOSED) setStatus("closed")
    })
  }

  const nextCursor = chunks.length === 0 ? 0 : (chunks.at(-1)?.seq ?? -1) + 1

  return (
    <Card title="Streams: a durable chunk log">
      <div className="mb-3 flex flex-wrap gap-2">
        <Button
          onClick={() =>
            void postJson(`${base(name)}/streams`, {}).then((r) => {
              const { streamId } = z.object({ streamId: z.string() }).parse(r)
              setSelected(streamId)
              setChunks([])
              connect(streamId, 0)
              return refresh()
            })
          }
        >
          Start a stream
        </Button>
        <Button
          tone="secondary"
          onClick={disconnect}
          disabled={source.current === null}
          disabledReason="Not reading"
        >
          Disconnect
        </Button>
        <Button
          tone="secondary"
          onClick={() => selected !== null && connect(selected, nextCursor)}
          disabled={selected === null || source.current !== null}
          disabledReason={selected === null ? "Pick a stream" : "Already reading"}
        >
          Resume from cursor {nextCursor}
        </Button>
      </div>
      <p className="mb-2 text-sm text-zinc-500">{status}</p>
      <div className="mb-3 flex min-h-8 flex-wrap gap-1">
        {chunks.map((c) => (
          <span key={c.seq} className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs">
            {c.seq}:{c.word}
          </span>
        ))}
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-zinc-500">
          <tr>
            <th className="font-normal">Stream</th>
            <th className="font-normal">State</th>
            <th className="font-normal">Cursor</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {streams.map((s) => (
            <tr key={s.streamId} className="border-t border-zinc-100">
              <td className="py-1 font-mono">{s.streamId}</td>
              <td>{s.state}</td>
              <td className="tabular-nums">{s.cursor}</td>
              <td className="text-right">
                <button
                  type="button"
                  className="text-orange-700 hover:underline"
                  onClick={() => {
                    setSelected(s.streamId)
                    setChunks([])
                    connect(s.streamId, 0)
                  }}
                >
                  Replay
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

const Info = ({ name }: { name: string }) => {
  const [info, setInfo] = useState<ObjectInfo | null>(null)
  useEffect(() => {
    void getJson(`${base(name)}/info`, objectInfo).then(setInfo)
  }, [name])
  return (
    <p className="text-sm text-zinc-500">
      {info === null
        ? "Loading"
        : `lifecycle.name = "${info.name}", onStart has run ${info.starts} time(s); this instance started at ${new Date(info.startedAt).toLocaleTimeString()}.`}
    </p>
  )
}

export const LifecyclePage = () => {
  const [draft, setDraft] = useState("default")
  const [name, setName] = useState("default")
  return (
    <div className="flex flex-col gap-4">
      <Card title="Durable Object instance">
        <form
          className="mb-2 flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (draft.trim() !== "") setName(draft.trim())
          }}
        >
          <Field label="Name (each name is a separate Durable Object)">
            <input
              className={inputClass}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </Field>
          <Button
            tone="secondary"
            onClick={() => setName(draft.trim())}
            disabled={draft.trim() === "" || draft.trim() === name}
            disabledReason={draft.trim() === "" ? "Enter a name" : "Already on this name"}
          >
            Open
          </Button>
          <span className="ml-auto text-xs text-zinc-500">
            <code>
              {sitePath("/agents/lifecycle-object/")}
              {name}
            </code>
          </span>
        </form>
        <Info key={name} name={name} />
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Session key={`s-${name}`} name={name} />
        <StreamsCard key={`t-${name}`} name={name} />
      </div>
    </div>
  )
}
