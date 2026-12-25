import { describe, expect, test } from "vite-plus/test"
import { readMessage, textLimit } from "./message.ts"

describe("readMessage", () => {
  test("reads the text, role, and parent", () => {
    expect(readMessage('{"text":"hi","role":"assistant","parentId":"a"}')).toEqual({
      text: "hi",
      role: "assistant",
      parentId: "a",
    })
  })

  test("falls back to a user message on the latest leaf", () => {
    expect(readMessage('{"text":"hi","role":"other","parentId":null}')).toEqual({
      text: "hi",
      role: "user",
      parentId: undefined,
    })
    expect(readMessage('{"text":"hi"}')?.role).toBe("user")
  })

  test.each(["", "{", "null", "[]", "{}", '{"text":5}', '{"text":"  "}'])(
    "returns null for %j",
    (body) => {
      expect(readMessage(body)).toBeNull()
    },
  )

  test("returns null for a text over the limit", () => {
    expect(readMessage(JSON.stringify({ text: "x".repeat(textLimit) }))).not.toBeNull()
    expect(readMessage(JSON.stringify({ text: "x".repeat(textLimit + 1) }))).toBeNull()
  })
})
