import { describe, expect, test } from "vite-plus/test"
import { checkLimit, historyLimit, nextCount, readCount } from "./input.ts"

describe("nextCount", () => {
  test("adds whole numbers", () => {
    expect(nextCount(1, 5)).toBe(6)
    expect(nextCount(1, -5)).toBe(-4)
  })

  test.each(["5", null, undefined, 1.5, Number.NaN, Number.POSITIVE_INFINITY, {}])(
    "rejects the delta %s",
    (delta) => {
      expect(() => nextCount(1, delta)).toThrow("delta must be a whole number")
    },
  )

  test("rejects a count that a number cannot hold exactly", () => {
    expect(() => nextCount(Number.MAX_SAFE_INTEGER, 1)).toThrow("out of range")
  })
})

test("a stored count that is not a whole number counts as 0", () => {
  expect(readCount(7)).toBe(7)
  expect(readCount("151")).toBe(0)
  expect(nextCount("151", 1)).toBe(1)
})

describe("checkLimit", () => {
  test("keeps a normal limit and caps a large one", () => {
    expect(checkLimit(20)).toBe(20)
    expect(checkLimit(1e9)).toBe(historyLimit)
  })

  test.each([-1, 0, 1.5, "x", null, undefined])("rejects the limit %s", (limit) => {
    expect(() => checkLimit(limit)).toThrow("limit must be a positive whole number")
  })
})
