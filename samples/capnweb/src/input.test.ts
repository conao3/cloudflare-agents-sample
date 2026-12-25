import { expect, test } from "vite-plus/test"
import { checkAmount, checkTallyName, checkText, checkTransport, readTally } from "./input.ts"

test("checkTransport", () => {
  expect(checkTransport("capnweb")).toBe("capnweb")
  expect(() => checkTransport("zzz")).toThrow("from must be one of cf-websocket, capnweb")
})

test("checkText", () => {
  expect(checkText("hi")).toBe("hi")
  expect(() => checkText(5)).toThrow("text must be a string")
  expect(() => checkText("x".repeat(501))).toThrow("at most 500 characters")
})

test("checkTallyName", () => {
  expect(checkTallyName(" clicks ")).toBe("clicks")
  expect(checkTallyName(" ")).toBe("default")
  expect(() => checkTallyName(5)).toThrow("name must be a string")
})

test("readTally", () => {
  expect(readTally(3)).toBe(3)
  expect(readTally("01")).toBe(0)
  expect(readTally(undefined)).toBe(0)
})

test("checkAmount", () => {
  expect(checkAmount(-1)).toBe(-1)
  for (const by of ["1", 1.5, Number.NaN, null]) {
    expect(() => checkAmount(by)).toThrow("by must be a whole number")
  }
})
