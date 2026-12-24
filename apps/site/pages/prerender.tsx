import { renderToStaticMarkup } from "react-dom/server"
import { BASE } from "../src/samples.ts"
import { pages, renderHead, renderLlms, renderSitemap } from "./seo.ts"
import { HomeView, SampleView } from "./views.tsx"

const moduleTags = /\s*<(?:script type="module"[^>]*><\/script>|link rel="modulepreload"[^>]*>)/g

/** Every text file of the site. `template` is the HTML that Vite wrote. */
export function renderFiles(template: string): { file: string; text: string }[] {
  const html = pages.map((page) => {
    const body = renderToStaticMarkup(
      page.sample === undefined ? (
        <HomeView page={page} />
      ) : (
        <SampleView page={page} sample={page.sample} />
      ),
    )
    // The home page has no demo.
    const text = (page.sample === undefined ? template.replaceAll(moduleTags, "") : template)
      .replace("<!--seo-head-->", () => renderHead(page))
      .replace("<!--page-->", () => body)
    return { file: `${page.path.slice(BASE.length)}index.html`, text }
  })
  return [
    ...html,
    { file: "sitemap.xml", text: renderSitemap() },
    { file: "llms.txt", text: renderLlms() },
  ]
}
