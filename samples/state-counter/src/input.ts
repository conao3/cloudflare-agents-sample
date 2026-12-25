export const historyLimit = 100

/** The stored count, or 0 when the stored value is not a whole number. */
export const readCount = (count: unknown): number =>
  typeof count === "number" && Number.isSafeInteger(count) ? count : 0

/** Callable arguments come from any client, so the declared types are not a guarantee. */
export const nextCount = (count: unknown, delta: unknown): number => {
  if (typeof delta !== "number" || !Number.isSafeInteger(delta)) {
    throw new Error("delta must be a whole number")
  }
  const next = readCount(count) + delta
  if (!Number.isSafeInteger(next)) throw new Error("The count is out of range")
  return next
}

export const checkLimit = (limit: unknown): number => {
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1) {
    throw new Error("limit must be a positive whole number")
  }
  return Math.min(limit, historyLimit)
}
