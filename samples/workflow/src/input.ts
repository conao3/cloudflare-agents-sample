export const titleLimit = 200

/** Callable arguments come from any client, so the declared type is not a guarantee. */
export const checkTitle = (title: unknown): string => {
  if (typeof title !== "string" || title.trim() === "" || title.length > titleLimit) {
    throw new Error(`title must be 1-${titleLimit} characters`)
  }
  return title
}
