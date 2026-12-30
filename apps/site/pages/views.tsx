import type { ReactNode } from "react"
import { BASE } from "../src/samples.ts"
import icon from "../web/icon.jpg"
import { content } from "./content.ts"
import type { Page } from "./seo.ts"
import { published, REPOSITORY, samplePages, samplePath, type SamplePage } from "./sources.ts"

const link =
  "text-orange-800 underline decoration-orange-800/40 underline-offset-2 hover:decoration-orange-800"
const h2 = "mt-12 text-2xl font-bold tracking-tight"
const card = "rounded-lg border border-zinc-200 bg-white"
const button = "inline-flex items-center rounded-md border px-4 py-2 font-medium"
const pre =
  "overflow-x-auto rounded-lg bg-zinc-900 p-4 font-mono text-sm leading-6 text-zinc-100 [tab-size:2]"

const authorLinks = [
  ["Blog (Conao3 Notes)", "https://s.conao3.com/"],
  ["Portfolio", "https://s.conao3.com/en/portfolio/"],
  ["Public tools", "https://s.conao3.com/sites/"],
  ["OSS contributions", "https://s.conao3.com/en/contributions/"],
  ["GitHub", "https://github.com/conao3"],
  ["X (@conao_3)", "https://x.com/conao_3"],
] as const

const Footer = () => (
  <footer className="border-t border-zinc-200 bg-zinc-100">
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[5fr_4fr]">
      <div>
        <div className="flex items-start gap-3">
          <img src={icon} alt="" width={40} height={40} loading="lazy" className="rounded-full" />
          <div>
            <p className="font-semibold">conao3</p>
            <p className="text-sm text-zinc-600">
              Software engineer building backend services, web apps, and open-source tools.
            </p>
          </div>
        </div>
        <nav aria-label="Author links" className="mt-4 flex flex-wrap gap-2">
          {authorLinks.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-full border border-zinc-300 bg-white px-3 py-1 text-sm hover:border-orange-700"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
      <div>
        <a
          href="https://s.conao3.com/blog/2026/300455"
          className="font-semibold underline decoration-zinc-400 underline-offset-4 hover:decoration-zinc-900"
        >
          Cloudflare Agents SDK on Workers Free Plan: 36 Samples Tested
        </a>
        <p className="mt-1 text-sm text-zinc-600">
          Which features ran in production on a free account, which needed billing, and what the
          limits were.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-zinc-600">
          <li>
            <a
              href="https://s.conao3.com/blog/2026/940f0e"
              hrefLang="ja"
              lang="ja"
              className="underline underline-offset-2 hover:text-zinc-900"
            >
              日本語の解説記事
            </a>
          </li>
          <li>
            <a href={REPOSITORY} className="underline underline-offset-2 hover:text-zinc-900">
              conao3/cloudflare-agents-sample (Apache-2.0)
            </a>
          </li>
          <li>
            <a
              href="https://developers.cloudflare.com/agents/"
              className="underline underline-offset-2 hover:text-zinc-900"
            >
              Cloudflare Agents documentation
            </a>
          </li>
          <li>
            <a href="https://s.conao3.com/en/privacy/" className={link}>
              Privacy Policy
            </a>
          </li>
        </ul>
      </div>
    </div>
  </footer>
)

const AdSlot = () => (
  <aside className="mt-12 rounded-lg border border-zinc-200 bg-white p-4">
    <p className="text-sm text-zinc-600">Advertisements</p>
    <div
      className="mt-2"
      style={{ minHeight: 250, overflow: "hidden" }}
      data-ad-slot="cloudflare-agents-bottom"
    >
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-6967466971667895"
        data-ad-slot="5216583791"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
    <script
      dangerouslySetInnerHTML={{
        __html:
          '(() => { const ins = document.currentScript?.previousElementSibling?.querySelector("ins.adsbygoogle"); if (!ins || ins.dataset.adsbygooglePushed === "true") return; ins.dataset.adsbygooglePushed = "true"; (window.adsbygoogle = window.adsbygoogle || []).push({}); })();',
      }}
    />
  </aside>
)

const Shell = ({ page, children }: { page: Page; children: ReactNode }) => (
  <div className="flex min-h-screen flex-col">
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
        <a href={BASE} className="flex items-center gap-2 font-semibold whitespace-nowrap">
          <img src={`${BASE}favicon.svg`} alt="" width={28} height={28} />
          <span className="sm:hidden">Agents Samples</span>
          <span className="hidden sm:inline">Cloudflare Agents Samples</span>
        </a>
        <a
          href="https://s.conao3.com/en/portfolio/"
          className="hidden text-sm text-zinc-600 hover:underline sm:inline"
        >
          by conao3
        </a>
        <nav aria-label="Site" className="ml-auto flex gap-4 text-sm">
          <a
            href={BASE}
            aria-current={page.sample === undefined ? "page" : undefined}
            className="hover:underline aria-[current=page]:font-semibold"
          >
            Samples
          </a>
          <a href={REPOSITORY} className="hover:underline">
            GitHub
          </a>
        </nav>
      </div>
    </header>
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-14">
      {children}
      <AdSlot />
    </main>
    <Footer />
  </div>
)

const Plan = ({ sample }: { sample: SamplePage }) =>
  sample.config?.includes('"worker_loaders"') ? (
    <span className="rounded bg-amber-100 px-2 py-0.5 text-sm text-amber-900">
      Needs Workers Paid to deploy
    </span>
  ) : (
    <span className="rounded bg-green-100 px-2 py-0.5 text-sm text-green-900">Free plan</span>
  )

const Snippet = ({ caption, file, code }: SamplePage["snippets"][number]) => (
  <figure className="mt-5">
    <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
      <span className="font-semibold">{caption}</span>
      <a href={`${REPOSITORY}/blob/master/${file}`} className={`font-mono text-sm ${link}`}>
        {file}
      </a>
    </figcaption>
    <pre className={pre} tabIndex={0}>
      <code>{code}</code>
    </pre>
  </figure>
)

function RunLocally({ sample }: { sample: SamplePage }) {
  return (
    <>
      <pre className={`mt-4 ${pre}`} tabIndex={0}>
        <code>{`git clone ${REPOSITORY}.git
cd cloudflare-agents-sample
nix develop
vp install
pnpm dev   # http://localhost:8790${samplePath(sample.id)}`}</code>
      </pre>
      <ul className="mt-4 list-disc space-y-1 pl-6">
        <li>The development shell comes from Nix and includes Node.js, pnpm and Wrangler.</li>
        {sample.remote && (
          <li>
            This sample uses remote bindings, so run <code>wrangler login</code> first.
          </li>
        )}
        {sample.secrets.length > 0 && (
          <li>
            Set{" "}
            {sample.secrets.map((name, i) => (
              <span key={name}>
                {i > 0 && ", "}
                <code>{name}</code>
              </span>
            ))}{" "}
            in <code>{sample.path}/.dev.vars</code>.
          </li>
        )}
      </ul>
    </>
  )
}

/** web/demo.ts starts the demo, and shows the section of a local sample on localhost. */
const Demo = ({ sample }: { sample: SamplePage }) => (
  <section id="demo" data-sample={sample.id} hidden={sample.localOnly !== undefined}>
    <h2 className={h2}>Live demo</h2>
    <div id="demo-root" className="mt-4">
      <div className={`p-6 ${card}`}>
        <p className="max-w-3xl leading-7">
          The demo connects this page to the running sample. Visitors can share the same agent, so
          do not enter anything private.
        </p>
        <button
          id="demo-start"
          type="button"
          className={`mt-4 ${button} cursor-pointer border-orange-800 bg-orange-800 text-white hover:bg-orange-900 disabled:cursor-wait disabled:opacity-60`}
        >
          Start the demo
        </button>
        <noscript>
          <p className="mt-3">The demo needs JavaScript.</p>
        </noscript>
      </div>
    </div>
  </section>
)

export function SampleView({ page, sample }: { page: Page; sample: SamplePage }) {
  const text = content[sample.id]
  return (
    <Shell page={page}>
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-600">
        <a href={BASE} className="hover:underline">
          Cloudflare Agents Samples
        </a>
        <span aria-hidden="true"> / </span>
        {sample.title}
      </nav>
      <h1 className="mt-4 max-w-4xl text-3xl leading-tight font-bold tracking-tight text-balance md:text-4xl">
        {page.heading}
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-8">{sample.summary}</p>
      <ul className="mt-4 flex flex-wrap items-center gap-2">
        <li>
          <Plan sample={sample} />
        </li>
        {sample.blocks.map((block) => (
          <li key={block} className="rounded bg-zinc-200/70 px-2 py-0.5 font-mono text-sm">
            {block}
          </li>
        ))}
      </ul>
      <p className="mt-6 flex flex-wrap gap-3">
        {sample.localOnly === undefined && (
          <a
            href="#demo"
            className={`${button} border-orange-800 bg-orange-800 text-white hover:bg-orange-900`}
          >
            Try the live demo
          </a>
        )}
        <a
          href={`${REPOSITORY}/tree/master/${sample.path}`}
          className={`${button} border-zinc-300 bg-white hover:border-zinc-500`}
        >
          View the source
        </a>
      </p>
      {sample.localOnly !== undefined && (
        <p className="mt-4 max-w-3xl rounded-md border border-amber-300 bg-amber-50 px-4 py-3">
          {sample.localOnly}
        </p>
      )}

      <Demo sample={sample} />

      <h2 className={h2}>When to use it</h2>
      <p className="mt-3 max-w-3xl leading-7">{text.when}</p>

      {sample.article !== undefined && (
        <>
          <h2 className={h2}>How it works</h2>
          <div
            className="readme mt-3 max-w-3xl leading-7"
            dangerouslySetInnerHTML={{ __html: sample.article }}
          />
        </>
      )}

      <h2 className={h2}>Key code</h2>
      {sample.snippets.map((snippet) => (
        <Snippet key={snippet.caption} {...snippet} />
      ))}

      {sample.config !== undefined && (
        <>
          <h2 className={h2}>Worker configuration</h2>
          <p className="mt-3 max-w-3xl leading-7">
            The Worker has no public address of its own (<code>workers_dev</code> is off). The
            Worker of this site forwards requests to it through a service binding.
          </p>
          <pre className={`mt-4 ${pre}`} tabIndex={0}>
            <code>{sample.config}</code>
          </pre>
        </>
      )}

      <h2 className={h2}>Workers Free plan limits</h2>
      <p className="mt-3 max-w-3xl leading-7">{text.limits}</p>
      <div className={`mt-4 overflow-x-auto ${card}`} tabIndex={0}>
        <table className="readme w-full min-w-[32rem] text-left leading-6">
          <thead className="border-b border-zinc-200 text-sm text-zinc-600">
            <tr>
              <th className="w-44 px-4 py-2 font-semibold">Product used</th>
              <th className="px-4 py-2 font-semibold">Free plan</th>
            </tr>
          </thead>
          <tbody>
            {sample.limitRows.map(({ product, html }) => (
              <tr key={product} className="border-b border-zinc-200 align-top last:border-0">
                <th className="px-4 py-2 font-semibold">{product}</th>
                <td className="px-4 py-2" dangerouslySetInnerHTML={{ __html: html }} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-600">
        Going over a limit on the Free plan makes requests fail, but nothing is billed. Limits
        change, so check the{" "}
        <a href="https://developers.cloudflare.com/workers/platform/pricing/" className={link}>
          current Cloudflare pricing
        </a>
        . The article{" "}
        <a href="https://s.conao3.com/blog/2026/300455" className={link}>
          36 samples tested on the Free plan
        </a>{" "}
        covers what happened in production.
      </p>

      <h2 className={h2}>Run it locally</h2>
      <RunLocally sample={sample} />

      <h2 className={h2}>Related samples</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {text.related.map((id) => (
          <li key={id} className={`p-4 ${card}`}>
            <a href={samplePath(id)} className={`font-semibold ${link}`}>
              {content[id].heading}
            </a>
          </li>
        ))}
      </ul>
    </Shell>
  )
}

const groups = [
  {
    title: "State, scheduling and background work",
    ids: [
      "state-counter",
      "scheduler",
      "queue-fiber",
      "workflow",
      "storage",
      "lifecycle",
      "readonly",
    ],
  },
  {
    title: "Chat, models and agent loops",
    ids: [
      "chat",
      "think",
      "skills",
      "sub-agents",
      "pi-harness",
      "structured-input",
      "dynamic-tools",
      "codemode",
      "rag",
      "ai-gateway",
    ],
  },
  {
    title: "MCP servers and clients",
    ids: ["mcp-server", "mcp-client", "mcp-oauth", "mcp-elicitation", "mcp-rpc", "x402", "webmcp"],
  },
  {
    title: "Browser, email, voice and integrations",
    ids: [
      "browser",
      "email",
      "voice",
      "push",
      "github-webhook",
      "channels",
      "observability",
      "capnweb",
      "cross-domain",
    ],
  },
  { title: "Combined samples", ids: ["research", "inbox", "tool-hub"] },
] as const

const byId = new Map<string, SamplePage>(samplePages.map((sample) => [sample.id, sample]))
export const groupedIds: string[] = groups.flatMap((group) => [...group.ids])

export function HomeView({ page }: { page: Page }) {
  return (
    <Shell page={page}>
      <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight md:text-4xl">
        {page.heading}
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-8">
        {samplePages.length} small TypeScript samples for the features of the{" "}
        <a href="https://developers.cloudflare.com/agents/" className={link}>
          Cloudflare Agents SDK
        </a>
        . Every page has the key code, the Worker configuration, and the Workers Free plan limits
        that apply.
      </p>
      <p className="mt-3 max-w-3xl leading-7">
        {published.length} of them have a live demo on their page, running on a free account. Three
        run only on your own machine: Code Mode needs Workers Paid to deploy, the cross-domain
        sample needs two origins, and the OAuth server needs discovery documents at the root of its
        host.
      </p>
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className={h2}>{group.title}</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {group.ids.map((id) => {
              const sample = byId.get(id)
              if (sample === undefined) throw new Error(`No sample ${id}`)
              return (
                <li key={id} className={`p-4 ${card}`}>
                  <a href={samplePath(id)} className={`text-lg font-semibold ${link}`}>
                    {content[sample.id].heading}
                  </a>
                  <p className="mt-2 leading-7 text-zinc-700">{sample.summary}</p>
                  {sample.localOnly !== undefined && (
                    <p className="mt-2 text-sm text-amber-900">Local only</p>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </Shell>
  )
}
