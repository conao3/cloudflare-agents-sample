import { describe, expect, test } from "vite-plus/test"
import { chunk, chunkSize, clampTopK, maxTopK } from "./chunk.ts"

describe("chunk", () => {
  test("joins short paragraphs and separates long ones", () => {
    expect(chunk("a\n\nb\n \nc")).toEqual(["a\n\nb\n\nc"])
    const long = "x".repeat(chunkSize - 1)
    expect(chunk(`${long}\n\n${long}`)).toEqual([long, long])
  })

  test("counts both newlines when joining at the size limit", () => {
    const first = "a".repeat(300)
    const second = "b".repeat(chunkSize - first.length - 2)
    const exact = `${first}\n\n${second}`
    expect(chunk(exact)).toEqual([exact])
    expect(chunk(`${exact}b`)).toEqual([first, `${second}b`])
  })

  test("returns nothing for blank text", () => {
    expect(chunk(" \n\n \n")).toEqual([])
  })

  test("cuts a long paragraph between words without losing any", () => {
    const words = Array.from({ length: 400 }, (_, i) => `word${i}`)
    const chunks = chunk(words.join(" "))
    expect(chunks.length).toBeGreaterThan(1)
    expect(chunks.every((c) => c.length <= chunkSize)).toBe(true)
    expect(chunks.join(" ").split(/\s+/)).toEqual(words)
  })

  test("cuts text without spaces and keeps surrogate pairs whole", () => {
    const text = `a${"😀".repeat(chunkSize)}`
    const chunks = chunk(text)
    expect(chunks.join("")).toBe(text)
    expect(chunks.every((c) => c.length <= chunkSize && !/[\uD800-\uDFFF]/u.test(c))).toBe(true)
  })
})

test("clampTopK", () => {
  expect(clampTopK(4)).toBe(4)
  expect(clampTopK(1000)).toBe(maxTopK)
  for (const topK of [0, -1, 1.5, "4"]) {
    expect(() => clampTopK(topK)).toThrow("topK must be a positive whole number")
  }
})
