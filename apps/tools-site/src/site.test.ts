import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vite-plus/test"
import { samples } from "../../dashboard/src/samples.ts"
import { content } from "./content.ts"
import { groupedIds } from "./pages.tsx"
import { ORIGIN, pages, renderLlms, renderSitemap } from "./seo.ts"
import { excerpt, samplePages } from "./sources.ts"

const site = join(import.meta.dirname, "..")

describe("sample pages", () => {
  it("has one page per sample of the dashboard", () => {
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

  it("offers no live demo for a sample that is not deployed", () => {
    expect(samplePages.filter((s) => s.demo === undefined).map((s) => s.id)).toEqual([
      "codemode",
      "cross-domain",
    ])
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
    for (const page of pages) {
      expect(renderSitemap()).toContain(`<loc>${ORIGIN}${page.path}</loc>`)
      expect(renderLlms()).toContain(`(${ORIGIN}${page.path})`)
    }
  })

  it("does not use banned symbols", () => {
    const names = ["src", "web"].flatMap((directory) =>
      readdirSync(join(site, directory), { recursive: true })
        .map((name) => join(directory, String(name)))
        .filter((name) => /\.(tsx?|css|html)$|_headers$/.test(name)),
    )
    for (const name of names) {
      expect(readFileSync(join(site, name), "utf8").match(/[\u00b7\u30fb\u2014]/g), name).toBeNull()
    }
  })
})
