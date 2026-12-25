import { z } from "zod"

export const textLimit = 2000

const schema = z.object({
  text: z
    .string()
    .max(textLimit)
    .refine((text) => text.trim() !== ""),
  role: z.unknown().optional(),
  parentId: z.unknown().optional(),
})

export type NewMessage = { text: string; role: "user" | "assistant"; parentId: string | undefined }

/** Read the body of `POST messages`, or return null when it holds no usable text. */
export const readMessage = (body: string): NewMessage | null => {
  try {
    const { text, role, parentId } = schema.parse(JSON.parse(body))
    return {
      text,
      role: role === "assistant" ? "assistant" : "user",
      parentId: typeof parentId === "string" ? parentId : undefined,
    }
  } catch {
    return null
  }
}
