import { describe, expect, test } from "vite-plus/test"
import { checkRequest } from "./request.ts"

const message = "hello"

describe("checkRequest", () => {
  test.each([
    { kind: "delayed", seconds: 0.5, message },
    { kind: "scheduled", at: "2030-01-01T00:00:00.000Z", message },
    { kind: "cron", cron: "* * * * *", message },
    { kind: "interval", seconds: 1, message },
  ])("accepts a $kind request", (request) => {
    expect(checkRequest(request)).toEqual(request)
  })

  test.each([
    [{ kind: "delayed", seconds: "5", message }, "seconds must be a number above 0"],
    [{ kind: "delayed", seconds: -5, message }, "seconds must be a number above 0"],
    [{ kind: "delayed", seconds: Number.NaN, message }, "seconds must be a number above 0"],
    [{ kind: "delayed", seconds: 1e300, message }, "seconds is too large"],
    [{ kind: "scheduled", at: "nope", message }, "at must be a date"],
    [{ kind: "scheduled", message }, "at must be a date"],
    [{ kind: "cron", cron: 5, message }, "cron must be a cron expression"],
    [{ kind: "interval", seconds: 0.01, message }, "at least 1 second"],
    [{ kind: "bogus", seconds: 100, message }, "kind must be"],
    [{ kind: "delayed", seconds: 5 }, "message must be a string"],
    [null, "must be an object"],
  ])("rejects %j", (request, error) => {
    expect(() => checkRequest(request)).toThrow(error)
  })
})
