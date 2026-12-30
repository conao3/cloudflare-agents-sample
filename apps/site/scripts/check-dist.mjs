// Check every page of dist/, the site for s.conao3.com/tools/cloudflare-agents/.
import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const origin = "https://s.conao3.com"
const base = "/tools/cloudflare-agents/"
const dist = fileURLToPath(new URL("../dist/", import.meta.url))
const read = (file) => readFileSync(join(dist, file), "utf8")
const names = readdirSync(dist, { recursive: true, encoding: "utf8" })
const pages = names.filter((name) => name.endsWith(".html"))
const samples = readdirSync(join(dist, "samples"))
const seen = { title: new Map(), description: new Map(), canonical: new Map(), h1: new Map() }
const banned = /[\u00b7\u30fb\u2014]|&(mdash|middot);/

function one(html, pattern, file) {
  const found = [...html.matchAll(pattern)].map((match) => match[1])
  assert.equal(found.length, 1, `${file}: ${pattern} matches ${found.length} times`)
  assert.ok(found[0], `${file}: ${pattern} is empty`)
  return found[0]
}
function assertFile(url, file) {
  assert.ok(url.startsWith(base), `${file} refers to ${url}`)
  const path = url.slice(base.length).replace(/[?#].*$/, "")
  const target = path === "" || path.endsWith("/") ? `${path}index.html` : path
  assert.ok(existsSync(join(dist, target)), `${file} refers to missing ${url}`)
}
let links = 0
for (const name of names.filter((file) => /\.(html|xml|txt)$/.test(file) || file === "_headers")) {
  const text = read(name)
  const at = text.search(banned)
  assert.ok(at < 0, `${name} has a banned symbol: ${text.slice(at - 40, at + 40)}`)
}
for (const file of pages) {
  const html = read(file)
  for (const [, url] of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    assertFile(url, file)
    links++
  }
  if (file === "404.html") {
    assert.match(html, /<meta name="robots" content="noindex" \/>/)
    assert.equal([...html.matchAll(/<script\b/g)].length, 0, "404.html has scripts")
    assert.doesNotMatch(html, /ca-pub-|adsbygoogle|google-adsense-account/)
    continue
  }
  const url = origin + base + file.replace(/index\.html$/, "")
  const head = html.slice(0, html.indexOf("</head>"))
  assert.match(html, /<html lang="en">/)
  assert.equal(one(head, /<meta property="og:url" content="([^"]*)"/g, file), url)
  const image = one(head, /<meta property="og:image" content="([^"]*)"/g, file)
  assertFile(image.slice(origin.length), file)
  for (const [key, pattern] of [
    ["title", /<title>([^<]*)<\/title>/g],
    ["description", /<meta name="description" content="([^"]*)"/g],
    ["canonical", /<link rel="canonical" href="([^"]*)"/g],
    ["h1", /<h1[^>]*>([\s\S]*?)<\/h1>/g],
  ]) {
    const value = one(html, pattern, file)
    assert.ok(!seen[key].has(value), `${file} and ${seen[key].get(value)} share a ${key}`)
    seen[key].set(value, file)
  }
  assert.equal([...seen.canonical].at(-1)[0], url)
  const json = JSON.parse(
    one(head, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, file),
  )
  const types = json["@graph"].map((node) => node["@type"])
  for (const type of ["WebPage", "BreadcrumbList", "Person"]) assert.ok(types.includes(type), file)
  assert.match(
    html,
    /<footer[\s\S]*https:\/\/s\.conao3\.com\/blog\/2026\/300455[\s\S]*940f0e[\s\S]*<\/footer>/,
  )
  assert.ok(
    head.includes('<meta name="google-adsense-account" content="ca-pub-6967466971667895" />'),
  )
  assert.ok(
    head.includes(
      '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6967466971667895" crossorigin="anonymous"></script>',
    ),
  )
  const scripts = [...html.matchAll(/<script(?! type="application\/ld\+json")/g)].length
  assert.equal(scripts, file === "index.html" ? 2 : 3, `${file} has ${scripts} scripts`)
  assert.ok(html.includes("5216583791"), `${file} misses the ad slot`)
  assert.ok(html.includes('<p class="text-sm text-zinc-600">Advertisements</p>'))
  assert.ok(html.includes('href="https://s.conao3.com/en/privacy/"'))
  assert.doesNotMatch(html, /cloudflare-agents-sample\.conao3\.com/, `${file} names another host`)
  if (file !== "index.html")
    assert.match(
      html,
      /href="https:\/\/github\.com\/conao3\/cloudflare-agents-sample\/tree\/master\/\w/,
    )
}

const listed = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1])
assert.equal(new Set(listed).size, listed.length)
assert.equal(listed.length, samples.length + 1)
assert.deepEqual(new Set(listed), new Set(seen.canonical.keys()))
for (const url of listed)
  assert.ok(
    read("index.html").includes(`href="${url.slice(origin.length)}"`),
    `the home page misses ${url}`,
  )
assert.ok(!existsSync(join(dist, "robots.txt")), "robots.txt only counts at the host root")
for (const icon of ["favicon.svg", "favicon.ico", "apple-touch-icon.png"])
  assertFile(base + icon, "check")
const rules = read("_headers")
  .split("\n")
  .filter((line) => /^\S/.test(line))
assert.ok(rules.length > 0 && rules.every((rule) => rule.startsWith(base)))
console.log(`${listed.length} pages and ${links} local links checked`)
