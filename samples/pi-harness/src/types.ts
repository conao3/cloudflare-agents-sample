import { z } from "zod"

export const piModel = "@cf/zai-org/glm-4.7-flash"

export const transcriptItem = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant", "tool"]),
  text: z.string(),
  tool: z.string().optional(),
})

export const piView = z.object({
  busy: z.boolean(),
  pending: z.number(),
  items: z.array(transcriptItem),
  files: z.array(z.object({ path: z.string(), size: z.number() })),
})

export const submitResult = z.object({ operationId: z.string() })

export type TranscriptItem = z.infer<typeof transcriptItem>
export type PiView = z.infer<typeof piView>
