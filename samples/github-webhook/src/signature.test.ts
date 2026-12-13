import { describe, expect, test } from "vite-plus/test"
import { hexToBytes, verifySignature } from "./signature.ts"

const toBytes = (input: ArrayBuffer | ArrayBufferView): Uint8Array =>
  ArrayBuffer.isView(input)
    ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
    : new Uint8Array(input)

if (typeof crypto.subtle.timingSafeEqual !== "function") {
  Object.defineProperty(crypto.subtle, "timingSafeEqual", {
    configurable: true,
    value: (a: ArrayBuffer | ArrayBufferView, b: ArrayBuffer | ArrayBufferView): boolean => {
      const left = toBytes(a)
      const right = toBytes(b)
      if (left.byteLength !== right.byteLength) {
        throw new TypeError("Input buffers must have the same byte length")
      }
      let diff = 0
      for (let i = 0; i < left.byteLength; i += 1) {
        diff |= (left[i] ?? 0) ^ (right[i] ?? 0)
      }
      return diff === 0
    },
  })
}

const signHex = async (secret: string, body: string): Promise<string> => {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  )
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(body)))
  return Array.from(mac, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

describe("hexToBytes", () => {
  test("parses valid hex pairs", () => {
    expect(hexToBytes("00ff1a")).toEqual(new Uint8Array([0x00, 0xff, 0x1a]))
  })

  test("rejects odd-length, non-hex, and empty strings", () => {
    expect(hexToBytes("abc")).toBeNull()
    expect(hexToBytes("zzzz")).toBeNull()
    expect(hexToBytes("")).toBeNull()
  })
})

describe("verifySignature", () => {
  const secret = "test-webhook-secret"
  const body = '{"action":"opened"}'

  test("accepts a valid sha256= signature", async () => {
    const digest = await signHex(secret, body)
    await expect(verifySignature(secret, body, `sha256=${digest}`)).resolves.toBe(true)
  })

  test("rejects a wrong secret", async () => {
    const digest = await signHex("wrong-secret", body)
    await expect(verifySignature(secret, body, `sha256=${digest}`)).resolves.toBe(false)
  })

  test("rejects a header without the sha256= prefix", async () => {
    const digest = await signHex(secret, body)
    await expect(verifySignature(secret, body, digest)).resolves.toBe(false)
  })

  test("rejects odd-length hex", async () => {
    const digest = await signHex(secret, body)
    await expect(verifySignature(secret, body, `sha256=${digest.slice(0, -1)}`)).resolves.toBe(
      false,
    )
  })

  test("rejects non-hex characters", async () => {
    const digest = await signHex(secret, body)
    await expect(verifySignature(secret, body, `sha256=zz${digest.slice(2)}`)).resolves.toBe(false)
  })

  test("rejects an empty header", async () => {
    await expect(verifySignature(secret, body, "")).resolves.toBe(false)
  })

  test("rejects a null header", async () => {
    await expect(verifySignature(secret, body, null)).resolves.toBe(false)
  })
})
