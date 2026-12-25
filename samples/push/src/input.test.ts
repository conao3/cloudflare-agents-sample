import { describe, expect, test } from "vite-plus/test"
import { checkReminder, checkSubscription, messageLimit, serviceOf } from "./input.ts"

const valid = {
  endpoint: "https://push.example/send/abc",
  expirationTime: null,
  keys: { p256dh: "B".repeat(87), auth: "A".repeat(22) },
}

describe("checkSubscription", () => {
  test("accepts a browser subscription, with or without padding", () => {
    expect(checkSubscription(valid)).toEqual(valid)
    const padded = { ...valid, keys: { p256dh: `${"B".repeat(87)}=`, auth: `${"A".repeat(22)}==` } }
    expect(checkSubscription(padded)).toEqual(padded)
  })

  test("rejects a missing subscription or missing keys", () => {
    expect(() => checkSubscription(null)).toThrow("must be an https URL")
    expect(() => checkSubscription({ endpoint: valid.endpoint })).toThrow("keys are not valid")
  })

  test.each(["garbage", "", "http://127.0.0.1:1/x", "file:///etc/passwd"])(
    "rejects the endpoint %j",
    (endpoint) => {
      expect(() => checkSubscription({ ...valid, endpoint })).toThrow("must be an https URL")
    },
  )

  test.each([
    { p256dh: "short", auth: valid.keys.auth },
    { p256dh: valid.keys.p256dh, auth: "short" },
    { p256dh: "!".repeat(87), auth: valid.keys.auth },
  ])("rejects the keys %j", (keys) => {
    expect(() => checkSubscription({ ...valid, keys })).toThrow("keys are not valid")
  })
})

describe("checkReminder", () => {
  test("accepts a message and a delay", () => {
    expect(() => checkReminder("tea", 5)).not.toThrow()
  })

  test.each([-5, 0, "5", Number.NaN, null])("rejects the delay %j", (delay) => {
    expect(() => checkReminder("tea", delay)).toThrow("delaySeconds must be a number above 0")
  })

  test("rejects a delay past the last date", () => {
    expect(() => checkReminder("tea", 1e300)).toThrow("too large")
  })

  test.each(["", "  ", 5, "x".repeat(messageLimit + 1)])("rejects a bad message", (message) => {
    expect(() => checkReminder(message, 5)).toThrow("message must be")
  })
})

test("serviceOf never throws", () => {
  expect(serviceOf(valid.endpoint)).toBe("push.example")
  expect(serviceOf("garbage")).toBe("unknown")
})
