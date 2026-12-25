import { expect, test } from "vite-plus/test"
import { checkMail } from "./simulated.ts"

test("checkMail accepts a one-line sender and subject", () => {
  expect(() => checkMail("a@example.com", "", "line 1\nline 2")).not.toThrow()
})

test.each([
  ["", "s", "t", "from must be"],
  ["a@example.com\r\nX-Evil: 1", "s", "t", "from must be"],
  [5, "s", "t", "from must be"],
  ["a@example.com", "s\n\nforged body", "t", "subject must be"],
  ["a@example.com", "s", null, "text must be"],
])("checkMail rejects %j, %j, %j", (from, subject, text, error) => {
  expect(() => checkMail(from, subject, text)).toThrow(error)
})
