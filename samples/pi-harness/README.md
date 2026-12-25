# pi-harness

The Agents SDK Pi Quick Start on the Workers Free plan: one `PiAgent` per name (`/agents/pi-agent/<name>`), a plain `DurableObject` that installs `PiHarness` on a `Lifecycle`.

- `Lifecycle.install(this).use(this.harness)`: `PiHarness` (`agents/harness/pi`) opens [pi-durable](https://github.com/earendil-works/pi/tree/main/packages/durable) over the Durable Object's SQLite. Pi owns the transcript, the inbox, tool calls, and recovery; the lifecycle job queue wakes the object when Pi has work.
- `createAI({ binding: env.AI })` (`agents/models/pi-ai`): pi-ai models on Workers AI. The sample uses `@cf/zai-org/glm-4.7-flash`, which is free, instead of the Quick Start's `@cf/deepseek-ai/deepseek-v4.1-flash-1017`, which needs Workers Paid.
- `Workspace` from `@cloudflare/computer` with no execution backend: a filesystem stored in the same Durable Object (no Containers, no Dynamic Workers). `createPiTools({ workspace })` gives the model `ls`, `read`, `write`, `edit`, `find`, `grep`, and `delete`, registered as a Pi extension.
- `POST .../prompt` calls `harness.submit()`, which returns once Pi has saved the input. The page polls `GET .../view` for `harness.messages()`, `pending()`, and the files.

The Pi packages (`@earendil-works/pi-durable`, `pi-ai`, `pi-schema`, `chord`) are optional peer dependencies of `agents` at `~1.10.0`.

Try it in the [live demo](https://s.conao3.com/tools/cloudflare-agents/samples/pi-harness/).
