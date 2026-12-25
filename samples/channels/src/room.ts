const roomPath = /^\/channels\/([^/]+)$/

/** The room named by a path like `/channels/<room>`, or undefined for any other path. */
export const roomOf = (url: string): string | undefined => {
  const name = roomPath.exec(new URL(url).pathname)?.[1]
  if (name === undefined) return undefined
  try {
    return decodeURIComponent(name)
  } catch {
    return undefined
  }
}
