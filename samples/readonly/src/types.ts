import { z } from "zod"

export type BoardState = {
  note: string
  edits: number
  updatedAt: string | null
}

export const connectionInfo = z.object({
  id: z.string(),
  label: z.string(),
  readonly: z.boolean(),
})

export const connectionsMessage = z.object({
  type: z.literal("connections"),
  connections: z.array(connectionInfo),
})

export const whoAmI = z.object({ id: z.string(), label: z.string(), readonly: z.boolean() })

export type ConnectionInfo = z.infer<typeof connectionInfo>
