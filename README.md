# cloudflare-agents-sample

Learning how Cloudflare Agents components fit together is faster when each capability runs in isolation and can be inspected in a browser. `cloudflare-agents-sample` collects 32 self-contained [Cloudflare Agents](https://agents.cloudflare.com/) samples (`agents` 0.37.x, `@cloudflare/think`, `@cloudflare/ai-chat`) alongside an interactive site at <https://s.conao3.com/tools/cloudflare-agents/>.

![Site](images/site.png)

## Quick start

Enter the Nix development shell (which provides Node 26, `pnpm`, `wrangler`, and `vp`), install dependencies, and start the local Workers dev server on port 8790:

```bash
nix develop
vp install
pnpm dev
```

`pnpm dev` runs `wrangler dev` on port `8790` so you can explore and execute the samples locally.

## Verification and bundling

Run static checks, type verification, and Worker bundling with the project scripts:

```bash
# Run lint and formatting checks
vp run check

# Run TypeScript type checking
vp run types

# Bundle Workers for deployment
scripts/workers.sh bundle
```

## Sample scope

- **32 self-contained samples:** Individual samples isolate one building block, and combined samples compose multiple building blocks together.
- **Core packages:** Uses `agents` 0.37.x, `@cloudflare/think`, and `@cloudflare/ai-chat`.
- **Plan compatibility:** All samples fit the Cloudflare Workers Free plan, except Code Mode, which requires Workers Paid to deploy.

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) for details.
