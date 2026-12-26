import * as z from "zod"

const toolArgs = z.record(z.string(), z.unknown())

export const parseToolArgs = (text: string) => {
  try {
    return toolArgs.parse(JSON.parse(text))
  } catch {
    return undefined
  }
}
