# lifecycle

The composable Durable Object runtime without the `Agent` class: one `LifecycleObject` per name (`/agents/lifecycle-object/<name>`), a plain `DurableObject` that installs two capabilities on a `Lifecycle`.

- `Lifecycle.install(this)` (`agents/lifecycle`, stable): installs `fetch` and `alarm`, resolves the object's name (`lifecycle.name`), runs `onStart` once per in-memory lifetime before any request, and dispatches the rest to `onRequest`. The page shows how many times the object has started.
- `Sessions` (`agents/sessions`, experimental): tree-structured message history in SQLite. Append messages, branch from any earlier message with `parentId`, read one branch with `getHistory({ leafId })`, list a message's children with `getBranches`, and search with FTS5 (`session.search`).
- `Streams` (`agents/streams`, experimental): a durable chunk log with a cursor. A producer appends one word every 0.5 s; `sseResponse` serves it as Server-Sent Events with the cursor as the event `id`, so a reader that reconnects with `?from=<cursor>` replays the rest and then tails live chunks.

Everything is SQLite in one Durable Object, so it runs on the Workers Free plan. Try it in the [live demo](https://s.conao3.com/tools/cloudflare-agents/samples/lifecycle/).
