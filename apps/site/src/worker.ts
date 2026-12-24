import { findSample, pathBelowBase, type Binding } from "./samples.ts"

type Services = Partial<Record<Binding, { fetch: (request: Request) => Promise<Response> }>>

export default {
  async fetch(request: Request, env: Services): Promise<Response> {
    const url = new URL(request.url)
    const sample = findSample(url.pathname)
    if (sample === undefined) {
      return new Response("Not found", { status: 404 })
    }
    const service = env[sample.binding]
    if (service === undefined) {
      return new Response(`${sample.title} is not deployed here: ${sample.localOnly ?? ""}`, {
        status: 404,
      })
    }
    if (sample.publicUrl) {
      return service.fetch(request)
    }
    url.pathname = pathBelowBase(url.pathname) ?? url.pathname
    return service.fetch(new Request(url, request))
  },
} satisfies ExportedHandler<Env>
