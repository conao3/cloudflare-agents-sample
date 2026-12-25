import type { PushSubscriptionJson } from "./types.ts"

export const messageLimit = 1000

const base64UrlBytes = (value: unknown): number =>
  typeof value === "string" && /^[A-Za-z0-9_-]+={0,2}$/.test(value)
    ? Math.floor((value.replace(/=+$/, "").length * 3) / 4)
    : 0

/** Callable arguments come from any client, so the declared types are not a guarantee. */
export const checkSubscription = (
  subscription: Partial<PushSubscriptionJson> | null,
): PushSubscriptionJson => {
  const { endpoint, keys, expirationTime = null } = subscription ?? {}
  if (typeof endpoint !== "string" || URL.parse(endpoint)?.protocol !== "https:") {
    throw new Error("The subscription endpoint must be an https URL")
  }
  if (!keys || base64UrlBytes(keys.p256dh) !== 65 || base64UrlBytes(keys.auth) < 16) {
    throw new Error("The subscription keys are not valid")
  }
  return { endpoint, keys, expirationTime }
}

export const checkReminder = (message: unknown, delaySeconds: unknown, now = Date.now()) => {
  if (typeof message !== "string" || message.trim() === "" || message.length > messageLimit) {
    throw new Error(`message must be 1-${messageLimit} characters`)
  }
  if (typeof delaySeconds !== "number" || !(delaySeconds > 0)) {
    throw new Error("delaySeconds must be a number above 0")
  }
  if (Number.isNaN(new Date(now + delaySeconds * 1000).getTime())) {
    throw new Error("delaySeconds is too large")
  }
}

/** The host of the push service, for display. */
export const serviceOf = (endpoint: string): string => URL.parse(endpoint)?.host ?? "unknown"
