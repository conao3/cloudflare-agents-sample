import { piModel, piView, submitResult, type PiView } from "@cfas/pi-harness/types"
import { useCallback, useEffect, useState } from "react"
import { sitePath } from "../base.ts"
import { InlineMarkdown } from "../markdown.tsx"
import { Button, Card, inputClass } from "../ui.tsx"

const base = sitePath("/agents/pi-agent/default")

const empty: PiView = { busy: false, pending: 0, items: [], files: [] }

const suggestions = [
  "Write a file /notes/haiku.md with a haiku about Durable Objects, then list the files.",
  "Read /notes/haiku.md and add a title line to it.",
  "Which files are in the workspace, and how big are they?",
]

export const PiHarnessPage = () => {
  const [view, setView] = useState<PiView>(empty)
  const [input, setInput] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const refresh = useCallback(async () => {
    const response = await fetch(`${base}/view`)
    if (!response.ok) throw new Error(`${response.status} ${await response.text()}`)
    setView(piView.parse(await response.json()))
  }, [])

  const working = sending || view.busy || view.pending > 0

  useEffect(() => {
    void refresh().catch((e: unknown) => setError(String(e)))
  }, [refresh])

  useEffect(() => {
    if (!working) return undefined
    const timer = setInterval(() => {
      void refresh().catch((e: unknown) => setError(String(e)))
    }, 1500)
    return () => clearInterval(timer)
  }, [working, refresh])

  const send = async (prompt: string) => {
    setError(null)
    setSending(true)
    try {
      const response = await fetch(`${base}/prompt`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt }),
      })
      if (!response.ok) throw new Error(`${response.status} ${await response.text()}`)
      submitResult.parse(await response.json())
      setInput("")
      await refresh()
    } catch (e) {
      setError(String(e))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-2">
        <Card title="Pi session (root)">
          <div className="mb-3 flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
            {view.items.length === 0 && (
              <p className="text-base text-zinc-500">
                Ask for something that uses the files. Pi saves the input, runs the model and the
                tools in the Durable Object, and the page polls the transcript.
              </p>
            )}
            {view.items.map((item) =>
              item.role === "tool" ? (
                <div
                  key={item.id}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm"
                >
                  <code className="font-semibold text-zinc-800">{item.tool}</code>
                  <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-[13px] text-zinc-600">
                    {item.text}
                  </pre>
                </div>
              ) : (
                <div
                  key={item.id}
                  className={`rounded-md px-3 py-2 text-base ${item.role === "user" ? "self-end bg-orange-50 text-zinc-900" : "bg-white text-zinc-900 ring-1 ring-zinc-200"}`}
                >
                  <InlineMarkdown text={item.text} />
                </div>
              ),
            )}
            {working && <p className="text-sm text-zinc-500">Pi is working</p>}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (input.trim() !== "") void send(input)
            }}
          >
            <input
              className={`${inputClass} flex-1`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message"
            />
            <Button
              onClick={() => void send(input)}
              disabled={input.trim() === "" || sending}
              disabledReason={sending ? "Sending" : "Type a message"}
            >
              Send
            </Button>
          </form>
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="rounded-full border border-zinc-300 px-2 py-0.5 text-xs text-zinc-700 hover:border-orange-400"
                onClick={() => void send(s)}
                disabled={sending}
              >
                {s}
              </button>
            ))}
          </div>
          {error !== null && <p className="mt-2 text-base text-red-700">{error}</p>}
        </Card>
      </div>
      <div className="flex flex-col gap-4">
        <Card title={`Workspace files (${view.files.length})`}>
          {view.files.length === 0 ? (
            <p className="text-base text-zinc-500">No files yet.</p>
          ) : (
            <ul className="text-sm">
              {view.files.map((f) => (
                <li key={f.path} className="flex justify-between">
                  <code>{f.path}</code>
                  <span className="tabular-nums text-zinc-500">{f.size} B</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-sm text-zinc-500">
            A <code>Workspace</code> from <code>@cloudflare/computer</code> with no execution
            backend: the files live in the Durable Object's SQLite, next to Pi's transcript.
          </p>
        </Card>
        <Card title="Harness">
          <ul className="flex list-disc flex-col gap-1 pl-4 text-sm text-zinc-700">
            <li>
              <code>PiHarness</code> installed on <code>Lifecycle.install(this)</code> of a plain{" "}
              <code>DurableObject</code>.
            </li>
            <li>
              Model <code>{piModel}</code> through <code>createAI</code> (
              <code>agents/models/pi-ai</code>), free on Workers AI.
            </li>
            <li>
              Pending operations: {view.pending}; busy: {String(view.busy)}
            </li>
          </ul>
          <div className="mt-3">
            <Button
              tone="danger"
              onClick={() => void fetch(`${base}/reset`, { method: "POST" }).then(() => refresh())}
              disabled={working || view.items.length === 0}
              disabledReason={working ? "Pi is working" : "Nothing to reset"}
            >
              Reset context
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
