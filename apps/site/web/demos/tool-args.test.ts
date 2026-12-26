import { expect, test } from "vite-plus/test"
import { parseToolArgs } from "./tool-args.ts"

test("tool arguments must be a JSON object", () => {
  for (const text of ["{", "[]", "null", "false", "1", '"text"']) {
    expect(parseToolArgs(text)).toBeUndefined()
  }
  expect(parseToolArgs("{}")).toEqual({})
  expect(parseToolArgs('{"items":[1]}')).toEqual({ items: [1] })
})
