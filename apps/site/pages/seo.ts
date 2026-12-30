import { BASE } from "../src/samples.ts"
import { content } from "./content.ts"
import {
  ORIGIN,
  published,
  REPOSITORY,
  samplePages,
  samplePath,
  type SamplePage,
} from "./sources.ts"

export type Page = {
  path: string
  title: string
  heading: string
  description: string
  image: string
  sample?: SamplePage
}

const SITE = "Cloudflare Agents Samples"

export const homePage: Page = {
  path: BASE,
  title: `${samplePages.length} Cloudflare Agents SDK Examples with Free Plan Limits`,
  heading: "Cloudflare Agents SDK Examples",
  description: `${samplePages.length} small TypeScript examples of the Cloudflare Agents SDK: state, scheduling, MCP, Workflows, RAG, voice and more. ${published.length} have a live demo on the Free plan.`,
  image: "index",
}

export const pages: Page[] = [
  homePage,
  ...samplePages.map((sample) => ({
    path: samplePath(sample.id),
    title: `${content[sample.id].heading} | ${SITE}`,
    heading: content[sample.id].heading,
    description: content[sample.id].description,
    image: sample.id,
    sample,
  })),
]

const author = {
  "@type": "Person",
  "@id": `${ORIGIN}${BASE}#author`,
  name: "conao3",
  url: "https://s.conao3.com/en/portfolio/",
  image: "https://s.conao3.com/assets/icon.jpg",
  jobTitle: "Software Engineer",
  sameAs: [
    "https://github.com/conao3",
    "https://x.com/conao_3",
    "https://www.linkedin.com/in/conao3/",
    "https://techbookfest.org/organization/b48gui73eygdZDs02kqB1C",
  ],
}

/** The host's WebSite is the blog, so these pages describe themselves as WebPages of it. */
export function structuredData(page: Page) {
  const url = ORIGIN + page.path
  const { sample } = page
  const crumbs = [
    { name: "Conao3 Notes", item: `${ORIGIN}/` },
    { name: "Tools", item: `${ORIGIN}/sites/` },
    { name: SITE, item: ORIGIN + BASE },
    ...(sample === undefined ? [] : [{ name: sample.title, item: url }]),
  ]
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: "Conao3 Notes", url: `${ORIGIN}/` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        primaryImageOfPage: `${ORIGIN}${BASE}og/${page.image}.png`,
        author: { "@id": author["@id"] },
        mainEntity: { "@id": `${url}#main` },
      },
      sample === undefined
        ? {
            "@type": "ItemList",
            "@id": `${url}#main`,
            numberOfItems: samplePages.length,
            itemListElement: samplePages.map((item, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: item.title,
              url: ORIGIN + samplePath(item.id),
            })),
          }
        : {
            "@type": "SoftwareSourceCode",
            "@id": `${url}#main`,
            name: sample.title,
            description: sample.summary,
            codeRepository: REPOSITORY,
            url: `${REPOSITORY}/tree/master/${sample.path}`,
            programmingLanguage: "TypeScript",
            runtimePlatform: "Cloudflare Workers",
            keywords: sample.blocks.join(", "),
            license: "https://www.apache.org/licenses/LICENSE-2.0",
            isAccessibleForFree: true,
            author: { "@id": author["@id"] },
          },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: crumbs.map((crumb, i) => ({
          "@type": "ListItem",
          position: i + 1,
          ...crumb,
        })),
      },
      author,
    ],
  }
}

const escape = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")
const tag = (name: string, attributes: Record<string, string>) =>
  `<${name} ${Object.entries(attributes)
    .map(([key, value]) => `${key}="${escape(value)}"`)
    .join(" ")} />`

export function renderHead(page: Page): string {
  const url = ORIGIN + page.path
  const named = (name: string, value: string) => tag("meta", { name, content: value })
  const property = (key: string, value: string) => tag("meta", { property: key, content: value })
  return [
    `<title>${escape(page.title)}</title>`,
    named("description", page.description),
    named("author", "conao3"),
    tag("link", { rel: "canonical", href: url }),
    property("og:title", page.title),
    property("og:description", page.description),
    property("og:type", "website"),
    property("og:url", url),
    property("og:image", `${ORIGIN}${BASE}og/${page.image}.png`),
    property("og:image:width", "1200"),
    property("og:image:height", "630"),
    property("og:image:alt", page.heading),
    property("og:site_name", "Conao3 Notes"),
    property("og:locale", "en_US"),
    named("twitter:card", "summary_large_image"),
    named("twitter:site", "@conao_3"),
    named("twitter:creator", "@conao_3"),
    named("google-adsense-account", "ca-pub-6967466971667895"),
    `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6967466971667895" crossorigin="anonymous"></script>`,
    `<script type="application/ld+json">${JSON.stringify(structuredData(page)).replaceAll("<", "\\u003c")}</script>`,
  ].join("\n    ")
}

export const renderSitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url>\n    <loc>${ORIGIN}${page.path}</loc>\n  </url>`).join("\n")}
</urlset>
`

export const renderLlms = () => `# Cloudflare Agents SDK Examples

> ${samplePages.length} small TypeScript samples of the Cloudflare Agents SDK. Each page explains one sample with its key code, its Worker configuration and the Workers Free plan limits that apply. ${published.length} samples have a live demo on their page.

Use these pages to find a working example of one Agents SDK feature, or to check whether the feature runs on the Workers Free plan. A sample with a live demo runs on its own page. Two public MCP endpoints accept Streamable HTTP without a login: ${ORIGIN}${BASE}mcp (dice, time and word count) and ${ORIGIN}${BASE}hub/mcp (web pages and documents).

## Samples

${samplePages.map((sample) => `- [${content[sample.id].heading}](${ORIGIN}${samplePath(sample.id)}): ${content[sample.id].description}`).join("\n")}

## Background

- [All samples](${ORIGIN}${BASE})
- [Cloudflare Agents SDK on Workers Free Plan: 36 Samples Tested](https://s.conao3.com/blog/2026/300455)
- [日本語の解説記事](https://s.conao3.com/blog/2026/940f0e)
- [Source code](${REPOSITORY})
- [Sitemap](${ORIGIN}${BASE}sitemap.xml)
`
