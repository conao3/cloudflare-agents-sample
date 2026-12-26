import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vite-plus/test"
import { BASE, samples, type Sample } from "../src/samples.ts"
import { content } from "./content.ts"
import { pages, renderLlms, renderSitemap } from "./seo.ts"
import { excerpt, ORIGIN, samplePages } from "./sources.ts"
import { groupedIds } from "./views.tsx"

const site = join(import.meta.dirname, "..")
const wrangler = readFileSync(join(site, "wrangler.jsonc"), "utf8")

describe("sample pages", () => {
  it("has one page per sample", () => {
    expect(samplePages.map((sample) => sample.id)).toEqual(samples.map((sample) => sample.id))
    expect(groupedIds.toSorted()).toEqual(samples.map((sample) => sample.id as string).toSorted())
  })

  it("quotes code, configuration and limits from the repository", () => {
    for (const sample of samplePages) {
      expect(sample.snippets.length, sample.id).toBeGreaterThan(0)
      for (const { code } of sample.snippets) {
        expect(code.split("\n").length, `${sample.id}\n${code}`).toBeLessThan(70)
        expect(code).not.toMatch(/^\s*$/)
      }
      expect(sample.limitRows[0]?.html).toContain("100,000 requests/day")
      expect(content[sample.id].related).not.toContain(sample.id)
    }
  })

  it("offers a live demo exactly for the samples that the deployed Worker binds", () => {
    const [local = "", production = ""] = wrangler.split('"production": {')
    for (const sample of samplePages) {
      const binding = `"binding": "${sample.binding}"`
      expect(local, sample.id).toContain(binding)
      expect(production.includes(binding), sample.id).toBe(sample.localOnly === undefined)
    }
  })

  it("mounts the Worker and its static files at BASE", () => {
    const path = BASE.slice(0, -1)
    expect(wrangler).toContain(`"base_path": "${path}"`)
    expect(wrangler).toContain(`"pattern": "s.conao3.com${path}/*"`)
    const [first = ""] = (wrangler.split('"run_worker_first": [')[1] ?? "").split("]")
    for (const sample of samples as readonly Sample[]) {
      for (const served of [...sample.paths.map((p) => path + p), ...(sample.hostPaths ?? [])]) {
        const patterns = [served, `${served}/*`, `${served.replace(/\/[^/]*$/, "")}/*`]
        expect(
          patterns.some((pattern) => first.includes(`"${pattern}"`)),
          served,
        ).toBe(true)
      }
    }
  })

  it("cuts a block at its closing line", () => {
    const text =
      "class A {\n  @callable()\n  add(\n    n: number,\n  ): number {\n    return n\n  }\n  b = 1\n}"
    expect(excerpt(text, { caption: "", from: "  add(", above: 1 })).toBe(
      "@callable()\nadd(\n  n: number,\n): number {\n  return n\n}",
    )
    expect(excerpt(text, { caption: "", from: "b = 1" })).toBe("b = 1")
    expect(() => excerpt(text, { caption: "", from: "missing" })).toThrow("No line contains")
  })
})

describe("search metadata", () => {
  it("is distinct for each page and fits a search result", () => {
    for (const key of ["path", "title", "description", "heading"] as const) {
      expect(new Set(pages.map((page) => page[key])).size).toBe(pages.length)
    }
    for (const page of pages) {
      expect(page.heading.length, page.heading).toBeLessThanOrEqual(65)
      expect(page.description.length, page.description).toBeGreaterThan(100)
      expect(page.description.length, page.description).toBeLessThanOrEqual(160)
      expect(existsSync(join(site, `web/public/og/${page.image}.png`)), page.image).toBe(true)
    }
  })

  it("lists every page in the sitemap and llms.txt", () => {
    const sitemap = renderSitemap()
    const llms = renderLlms()
    for (const page of pages) {
      expect(sitemap).toContain(`<loc>${ORIGIN}${page.path}</loc>`)
      expect(llms).toContain(`(${ORIGIN}${page.path})`)
    }
  })

  it("does not use banned symbols", () => {
    const names = ["src", "pages", "web"].flatMap((directory) =>
      readdirSync(join(site, directory), { recursive: true })
        .map((name) => join(directory, String(name)))
        .filter((name) => /\.(tsx?|css|html)$|_headers$/.test(name)),
    )
    for (const name of names) {
      expect(readFileSync(join(site, name), "utf8").match(/[\u00b7\u30fb\u2014]/g), name).toBeNull()
    }
  })
})
