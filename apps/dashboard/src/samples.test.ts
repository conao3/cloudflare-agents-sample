import { describe, expect, test } from "vite-plus/test"
import { findSample } from "./samples.ts"

describe("findSample", () => {
  test("routes agent paths to the owning sample binding", () => {
    expect(findSample("/agents/counter-agent/x")?.binding).toBe("STATE_COUNTER")
  })

  test("routes exact and nested MCP paths to MCP_SERVER", () => {
    expect(findSample("/mcp")?.binding).toBe("MCP_SERVER")
    expect(findSample("/mcp/x")?.binding).toBe("MCP_SERVER")
  })

  test("returns undefined for non-boundary prefixes and unknown agents", () => {
    expect(findSample("/mcpx")).toBeUndefined()
    expect(findSample("/agents/unknown/x")).toBeUndefined()
  })
})
