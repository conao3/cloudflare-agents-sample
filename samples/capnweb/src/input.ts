import { transports, type Transport } from "./types.ts"

export const textLimit = 500
export const nameLimit = 100

/** Callable arguments come from any client, so the declared types are not a guarantee. */
export const checkTransport = (from: unknown): Transport => {
  const transport = transports.find((t) => t === from)
  if (transport === undefined) throw new Error(`from must be one of ${transports.join(", ")}`)
  return transport
}

export const checkText = (text: unknown): string => {
  if (typeof text !== "string" || text.length > textLimit) {
    throw new Error(`text must be a string of at most ${textLimit} characters`)
  }
  return text
}

export const checkTallyName = (name: unknown): string => {
  if (typeof name !== "string" || name.trim().length > nameLimit) {
    throw new Error(`name must be a string of at most ${nameLimit} characters`)
  }
  return name.trim() === "" ? "default" : name.trim()
}

/** The stored tally, or 0 when the stored value is not a whole number. */
export const readTally = (value: unknown): number =>
  typeof value === "number" && Number.isSafeInteger(value) ? value : 0

export const checkAmount = (by: unknown): number => {
  if (typeof by !== "number" || !Number.isSafeInteger(by)) {
    throw new Error("by must be a whole number")
  }
  return by
}
