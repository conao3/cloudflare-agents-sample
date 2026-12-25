import { expect, test } from "vite-plus/test"
import { checkTitle, titleLimit } from "./input.ts"

test("checkTitle", () => {
  expect(checkTitle("Release notes")).toBe("Release notes")
  for (const title of [5, null, "", "  ", "x".repeat(titleLimit + 1)]) {
    expect(() => checkTitle(title)).toThrow("title must be 1-200 characters")
  }
})
