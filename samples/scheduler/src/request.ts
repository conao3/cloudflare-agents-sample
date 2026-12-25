import type { ScheduleRequest } from "./types.ts"

export const minIntervalSeconds = 1

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null

const checkSeconds = (value: unknown, now: number): number => {
  if (typeof value !== "number" || !(value > 0)) {
    throw new Error("seconds must be a number above 0")
  }
  if (Number.isNaN(new Date(now + value * 1000).getTime())) {
    throw new Error("seconds is too large")
  }
  return value
}

/** Callable arguments come from any client, so the declared type is not a guarantee. */
export const checkRequest = (request: unknown, now = Date.now()): ScheduleRequest => {
  if (!isRecord(request)) throw new Error("The request must be an object")
  const { kind, message } = request
  if (typeof message !== "string") throw new Error("message must be a string")
  if (kind === "delayed") return { kind, seconds: checkSeconds(request.seconds, now), message }
  if (kind === "scheduled") {
    const { at } = request
    if (typeof at !== "string" || Number.isNaN(Date.parse(at))) {
      throw new Error("at must be a date")
    }
    return { kind, at, message }
  }
  if (kind === "cron") {
    const { cron } = request
    if (typeof cron !== "string" || cron.trim() === "") {
      throw new Error("cron must be a cron expression")
    }
    return { kind, cron, message }
  }
  if (kind === "interval") {
    const seconds = checkSeconds(request.seconds, now)
    if (seconds < minIntervalSeconds) {
      throw new Error(`An interval is at least ${minIntervalSeconds} second`)
    }
    return { kind, seconds, message }
  }
  throw new Error("kind must be delayed, scheduled, cron, or interval")
}
