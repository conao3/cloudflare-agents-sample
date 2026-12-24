import { readFileSync } from "node:fs"
import { join } from "node:path"
import { Marked } from "marked"
import { BASE, samples, sourcePath, type Sample, type SampleId } from "../src/samples.ts"
import { content, type Snippet } from "./content.ts"

const root = join(import.meta.dirname, "../../..")
export const REPOSITORY = "https://github.com/conao3/cloudflare-agents-sample"
export const ORIGIN = "https://s.conao3.com"
export const samplePath = (id: string) => `${BASE}samples/${id}/`
const read = (path: string) => readFileSync(join(root, path), "utf8")

/** The code from the line with `from` to the line that closes it, without the common indent. */
export function excerpt(text: string, { from, above = 0, lines: length }: Snippet): string {
  const lines = text.split("\n")
  const start = lines.findIndex((line) => line.includes(from))
  if (start < 0) throw new Error(`No line contains ${from}`)
  const indent = /^\s*/.exec(lines[start] ?? "")?.[0] ?? ""
  let end = start + (length ?? 1) - 1
  if (length === undefined && /[{([]$|=>$/.test(lines[start] ?? "")) {
    const closes = (line: string) =>
      line.startsWith(indent) && /^[})\]]/.test(line.slice(indent.length))
    do end++
    while (end < lines.length && !(closes(lines[end] ?? "") && !/[{([]$/.test(lines[end] ?? "")))
    if (end === lines.length) throw new Error(`${from} is not closed`)
  }
  return lines
    .slice(start - above, end + 1)
    .map((line) => (line.startsWith(indent) ? line.slice(indent.length) : line))
    .join("\n")
}

const products = {
  Workers: () => true,
  "Durable Objects": (config: string) => config.includes('"durable_objects"'),
  "Workers AI": (config: string) => config.includes('"ai"'),
  Workflows: (config: string) => config.includes('"workflows"'),
  "Browser Run": (config: string) => config.includes('"browser"'),
  Vectorize: (config: string) => config.includes('"vectorize"'),
}

const catalog = read("docs/catalog.md")
const freePlan = new Map(
  catalog
    .slice(catalog.indexOf("## Free plan limits"), catalog.indexOf("## Samples"))
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) => line.split("|").map((cell) => cell.trim()))
    .map(([, product = "", limit = ""]) => [product, limit]),
)
function limitOf(product: string): string {
  const limit = freePlan.get(product)
  if (limit === undefined) throw new Error(`docs/catalog.md has no limit for ${product}`)
  return limit
}

function linkTarget(href: string, sample: Sample, path: string): string {
  if (href === ORIGIN + samplePath(sample.id)) return "#demo"
  if (/^(https?:|#)/.test(href)) return href
  return `${REPOSITORY}/blob/master/${path}/${href}`
}

function renderReadme(sample: Sample, path: string): string {
  const marked = new Marked({
    walkTokens(token) {
      if (token.type === "link") token.href = linkTarget(token.href, sample, path)
      // The page has its own h1 and h2.
      if (token.type === "heading") token.depth = 3
    },
  })
  return marked.parse(read(`${path}/README.md`).replace(/^# .*\n+/, ""), { async: false })
}

const inline = (text: string) => new Marked().parseInline(text, { async: false })

export type SamplePage = Sample & {
  id: SampleId
  path: string
  article: string | undefined
  config: string | undefined
  secrets: string[]
  remote: boolean
  snippets: { caption: string; code: string; file: string }[]
  limitRows: { product: string; html: string }[]
}

export const samplePages: SamplePage[] = samples.map((entry): SamplePage => {
  const sample: Sample & { id: SampleId } = entry
  const source = sourcePath(sample)
  const isFile = source.endsWith(".tsx")
  const config = isFile ? undefined : read(`${source}/wrangler.jsonc`).trimEnd()
  return {
    ...sample,
    path: source,
    article: isFile ? undefined : renderReadme(sample, source),
    config,
    secrets: [...(config?.match(/"required": \[([^\]]*)\]/)?.[1] ?? "").matchAll(/"(\w+)"/g)].map(
      (match) => match[1] ?? "",
    ),
    remote: config?.includes('"remote": true') ?? false,
    snippets: content[sample.id].code.map((snippet) => {
      const file = isFile ? source : `${source}/${snippet.file ?? "src/index.ts"}`
      return { caption: snippet.caption, file, code: excerpt(read(file), snippet) }
    }),
    limitRows: Object.entries(products)
      .filter(([, uses]) => uses(config ?? ""))
      .map(([product]) => ({ product, html: inline(limitOf(product)) })),
  }
})

export const published = samplePages.filter((sample) => sample.localOnly === undefined)
