import { expect, test } from "vite-plus/test"
import { promptLimit, readPrompt } from "./prompt.ts"

test("reads the prompt", () => {
  expect(readPrompt('{"prompt":"list the files"}')).toBe("list the files")
})

test.each(["", "{", "null", "{}", '{"prompt":5}', '{"prompt":" "}'])(
  "returns null for %j",
  (body) => {
    expect(readPrompt(body)).toBeNull()
  },
)

test("returns null for a prompt over the limit", () => {
  expect(readPrompt(JSON.stringify({ prompt: "x".repeat(promptLimit + 1) }))).toBeNull()
})
