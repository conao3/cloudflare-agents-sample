import { describe, expect, test } from "vite-plus/test"
import { checkEntry, checkNote } from "./input.ts"

describe("checkNote", () => {
  test("returns the expiry, at least 60 seconds", () => {
    expect(checkNote("k", "v", 120)).toBe(120)
    expect(checkNote("k", "v", 90.5)).toBe(90)
    expect(checkNote("k", "", 5)).toBe(60)
  })

  test.each([
    ["", "v", 60, "key must not be empty"],
    [5, "v", 60, "key must not be empty"],
    ["é".repeat(201), "v", 60, "key must be at most 400 bytes"],
    ["k", 5, 60, "value must be a string"],
    ["k", "v", Number.NaN, "ttlSeconds must be a number"],
    ["k", "v", "60", "ttlSeconds must be a number"],
  ])("rejects %j, %j, %j", (key, value, ttl, error) => {
    expect(() => checkNote(key, value, ttl)).toThrow(error)
  })
})

test("checkEntry", () => {
  expect(() => checkEntry("me", "hi")).not.toThrow()
  expect(() => checkEntry(5, "hi")).toThrow("author must not be empty")
  expect(() => checkEntry("me", " ")).toThrow("message must not be empty")
})
