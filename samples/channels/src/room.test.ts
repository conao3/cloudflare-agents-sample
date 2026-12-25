import { expect, test } from "vite-plus/test"
import { roomOf } from "./room.ts"

test("roomOf", () => {
  expect(roomOf("https://e.x/channels/lobby?as=me")).toBe("lobby")
  expect(roomOf("https://e.x/channels/caf%C3%A9")).toBe("café")
  expect(roomOf("https://e.x/channels/")).toBeUndefined()
  expect(roomOf("https://e.x/channels/a/b")).toBeUndefined()
  expect(roomOf("https://e.x/channels/%E0%A4%A")).toBeUndefined()
})
