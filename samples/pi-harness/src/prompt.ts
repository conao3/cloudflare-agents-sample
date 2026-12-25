import * as z from "zod"

export const promptLimit = 2000

const schema = z.object({
  prompt: z
    .string()
    .max(promptLimit)
    .refine((prompt) => prompt.trim() !== ""),
})

/** Read the body of `POST prompt`, or return null when it holds no usable prompt. */
export const readPrompt = (body: string): string | null => {
  try {
    return schema.parse(JSON.parse(body)).prompt
  } catch {
    return null
  }
}
