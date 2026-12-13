export const hexToBytes = (hex: string): Uint8Array<ArrayBuffer> | null => {
  if (!/^([0-9a-f]{2})+$/i.test(hex)) return null
  return new Uint8Array(hex.match(/../g)?.map((pair) => Number.parseInt(pair, 16)) ?? [])
}

export const verifySignature = async (secret: string, body: string, header: string | null) => {
  const signature = hexToBytes(header?.replace(/^sha256=/, "") ?? "")
  if (header === null || !header.startsWith("sha256=") || signature === null) return false
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  )
  const expected = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(body)))
  return (
    signature.byteLength === expected.byteLength &&
    crypto.subtle.timingSafeEqual(signature, expected)
  )
}
