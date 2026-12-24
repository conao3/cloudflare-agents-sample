import { describe, expect, test } from "vite-plus/test"
import { findSample, pathBelowBase } from "./samples.ts"
import worker from "./worker.ts"

const base = "/tools/cloudflare-agents"

describe("findSample", () => {
  test("routes agent paths to the owning sample binding", () => {
    expect(findSample(`${base}/agents/counter-agent/x`)?.binding).toBe("STATE_COUNTER")
  })

  test("routes exact and nested MCP paths to MCP_SERVER", () => {
    expect(findSample(`${base}/mcp`)?.binding).toBe("MCP_SERVER")
    expect(findSample(`${base}/mcp/x`)?.binding).toBe("MCP_SERVER")
  })

  test("routes the OAuth discovery documents of the mount only", () => {
    const metadata = "/.well-known/oauth-authorization-server"
    expect(findSample(`${metadata}${base}`)?.id).toBe("mcp-oauth")
    expect(findSample(metadata)).toBeUndefined()
    expect(findSample(`${metadata}/tools/other`)).toBeUndefined()
  })

  test("returns undefined outside the mount, for non-boundary prefixes and unknown agents", () => {
    for (const path of [
      "/mcp",
      "/agents/counter-agent/x",
      base,
      `${base}x/mcp`,
      `${base}/`,
      `${base}/mcpx`,
      `${base}/agents/unknown/x`,
    ]) {
      expect(findSample(path), path).toBeUndefined()
    }
  })

  test("cuts the mount off at its slash", () => {
    expect(pathBelowBase(`${base}/hub/mcp`)).toBe("/hub/mcp")
    expect(pathBelowBase(base)).toBeUndefined()
    expect(pathBelowBase(`${base}x/mcp`)).toBeUndefined()
  })
})

describe("worker", () => {
  const echo = { fetch: async (request: Request) => Response.json([request.method, request.url]) }
  const call = async (path: string, init?: RequestInit) => {
    const env = { MCP_SERVER: echo, MCP_CLIENT: echo }
    const response = await worker.fetch(new Request(`https://example.com${path}`, init), env)
    return { status: response.status, body: await response.text() }
  }

  test("forwards a request without the mount and keeps the method and query", async () => {
    expect((await call(`${base}/mcp?x=1`, { method: "POST", body: "{}" })).body).toBe(
      '["POST","https://example.com/mcp?x=1"]',
    )
  })

  test("keeps the public URL for a sample that builds URLs", async () => {
    const path = `${base}/agents/mcp-client-agent/default/callback?code=1`
    expect((await call(path)).body).toBe(`["GET","https://example.com${path}"]`)
  })

  test("answers 404 for a sample without a binding", async () => {
    const { status, body } = await call(`${base}/agents/codemode-agent/default`)
    expect(status).toBe(404)
    expect(body).toContain("Code Mode is not deployed here")
  })
})
