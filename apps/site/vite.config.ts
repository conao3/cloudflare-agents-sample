import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, runnerImport, type Plugin } from "vite-plus"
import { BASE } from "./src/samples.ts"

const outDir = resolve(import.meta.dirname, "dist")

/** Write every page as complete HTML. Only the demos use client JavaScript. */
function prerender(): Plugin {
  const assets = new Map<string, string>()
  return {
    name: "prerender",
    apply: "build",
    async buildStart() {
      const name = "icon.jpg"
      const source = await readFile(join(import.meta.dirname, "web", name))
      this.emitFile({ type: "asset", name, originalFileName: name, source })
    },
    writeBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type !== "asset") continue
        for (const source of item.originalFileNames) assets.set(source, BASE + item.fileName)
      }
    },
    closeBundle: {
      order: "post",
      sequential: true,
      async handler() {
        const { module } = await runnerImport<typeof import("./pages/prerender.tsx")>(
          "/pages/prerender.tsx",
          {
            root: import.meta.dirname,
            configFile: false,
            mode: "production",
            logLevel: "error",
            plugins: [react()],
          },
        )
        const template = await readFile(join(outDir, "index.html"), "utf8")
        for (const { file, text } of module.renderFiles(template)) {
          let output = text
          for (const [source, url] of assets)
            output = output.replaceAll(`"/web/${source}"`, `"${url}"`)
          await mkdir(dirname(join(outDir, file)), { recursive: true })
          await writeFile(join(outDir, file), output)
        }
      },
    },
  }
}

export default defineConfig({
  root: "web",
  base: BASE,
  plugins: [react(), tailwindcss(), prerender()],
  build: { outDir, emptyOutDir: true, assetsInlineLimit: 0 },
})
