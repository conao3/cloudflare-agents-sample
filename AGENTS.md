# AGENTS.md

- Every command runs inside `nix develop`. Use the `wrangler` from the devShell; the npm build of `workerd` does not start on NixOS. Do not add `wrangler` to any `package.json`.
- `vp run check` runs format, lint, type check, and tests. `vp run build` writes `apps/site/dist/` and checks every page of it. `scripts/workers.sh bundle` bundles every Worker without uploading it, and needs the build first. CI runs all three and `treefmt --ci`.
- Tests run in plain Node, so code to test goes into a module that imports neither `agents` nor `cloudflare:workers`.
- Arguments of a `@callable` method and request bodies come from any client: check them before they reach state, SQL, or a binding.
- One Worker per sample under `samples/<name>/` (single building block) or `combos/<name>/` (several together), named `cfas-<name>` with `workers_dev: false`. Follow "Adding a sample" in `README.md` to wire it into the site.
- `apps/site/` is one Worker (`cloudflare-agents-tools`) at `https://s.conao3.com/tools/cloudflare-agents/`: static pages, the demos on them, and the forwarding to the samples. "Layout" in `README.md` describes the routing.
- `BASE` in `apps/site/src/samples.ts` is the path of the site. In `apps/site/web/`, build every URL with the helpers of `web/base.ts` and pass `prefix: agentsPrefix` to `useAgent`.
- Types the demo UI needs live in the sample's `src/types.ts` (exported as `@cfas/<name>/types`) so the UI does not import Worker code. Values the UI receives from `agent.call` are parsed with zod.
- `apps/site/pages/` builds the static page of each sample. It takes the summary from `src/samples.ts`, the explanation from the sample's README, the limits from `docs/catalog.md`, and code from the sample itself, so renaming quoted code or a heading of the catalog can fail the build. Its own text is in `pages/content.ts`.
- Text of the site has no U+00B7, U+30FB, or U+2014, and a description has at most 160 characters. Tests and `scripts/check-dist.mjs` check both.
- Stay inside the Workers Free plan: Workers AI models not marked paid-only (`@cf/zai-org/glm-4.7-flash`, `@cf/baai/bge-m3`), Browser Run quick actions, Vectorize, Workflows. Do not add Containers, Sandbox, AI Search, or the Email Service `send_email` binding.
- `compatibility_date` must not be newer than the date the devShell's `workerd` supports (`wrangler dev` prints the newest supported date when it is too new).
- Each agent class is a Durable Object: declare a binding and a `new_sqlite_classes` migration in `wrangler.jsonc`, and add `nodejs_compat`.
- Verify a change by running `pnpm dev` and starting the demo on the sample's page before calling it done.
