export const chunkSize = 600
export const maxTopK = 20

/** Cut a paragraph that is longer than a chunk, at a space when there is one in the second half. */
const cut = (paragraph: string): string[] => {
  const parts: string[] = []
  let rest = paragraph
  while (rest.length > chunkSize) {
    const space = rest.lastIndexOf(" ", chunkSize)
    const surrogate = /[\uD800-\uDBFF]/.test(rest.charAt(chunkSize - 1))
    const end = space > chunkSize / 2 ? space : surrogate ? chunkSize - 1 : chunkSize
    parts.push(rest.slice(0, end).trimEnd())
    rest = rest.slice(end).trimStart()
  }
  return [...parts, rest]
}

/** Split a text at blank lines and join short neighbours up to the chunk size. */
export const chunk = (text: string): string[] =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap(cut)
    .reduce<string[]>((chunks, paragraph) => {
      const last = chunks.at(-1)
      if (last !== undefined && last.length + 2 + paragraph.length <= chunkSize) {
        chunks[chunks.length - 1] = `${last}\n\n${paragraph}`
      } else {
        chunks.push(paragraph)
      }
      return chunks
    }, [])

export const clampTopK = (topK: unknown): number => {
  if (typeof topK !== "number" || !Number.isInteger(topK) || topK < 1) {
    throw new Error("topK must be a positive whole number")
  }
  return Math.min(topK, maxTopK)
}
