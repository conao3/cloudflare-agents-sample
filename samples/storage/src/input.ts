/** The shortest expiry KV accepts. */
export const minTtlSeconds = 60

const keyBytes = 400

/** Callable arguments come from any client, so the declared types are not a guarantee. */
export const checkNote = (key: unknown, value: unknown, ttlSeconds: unknown): number => {
  if (typeof key !== "string" || key.trim() === "") throw new Error("key must not be empty")
  if (new TextEncoder().encode(key).byteLength > keyBytes) {
    throw new Error(`key must be at most ${keyBytes} bytes`)
  }
  if (typeof value !== "string") throw new Error("value must be a string")
  if (typeof ttlSeconds !== "number" || !Number.isFinite(ttlSeconds)) {
    throw new Error("ttlSeconds must be a number")
  }
  return Math.max(minTtlSeconds, Math.floor(ttlSeconds))
}

export const checkEntry = (author: unknown, message: unknown) => {
  if (typeof author !== "string" || author.trim() === "") {
    throw new Error("author must not be empty")
  }
  if (typeof message !== "string" || message.trim() === "") {
    throw new Error("message must not be empty")
  }
}
