import { z } from "zod"

export const objectInfo = z.object({
  name: z.string(),
  starts: z.number(),
  startedAt: z.string(),
})

export const sessionMessage = z.object({
  id: z.string(),
  role: z.string(),
  text: z.string(),
  children: z.array(z.string()),
})

export const historyView = z.object({
  leafId: z.string().nullable(),
  messages: z.array(sessionMessage),
})

export const searchHit = z.object({ id: z.string(), role: z.string(), content: z.string() })

export const streamStatus = z.object({
  streamId: z.string(),
  state: z.enum(["streaming", "completed", "errored"]),
  cursor: z.number(),
  createdAt: z.number(),
})

export type ObjectInfo = z.infer<typeof objectInfo>
export type SessionMessageView = z.infer<typeof sessionMessage>
export type HistoryView = z.infer<typeof historyView>
export type SearchHit = z.infer<typeof searchHit>
export type StreamStatusView = z.infer<typeof streamStatus>

export const tickerWords = [
  "alpha",
  "bravo",
  "charlie",
  "delta",
  "echo",
  "foxtrot",
  "golf",
  "hotel",
  "india",
  "juliett",
  "kilo",
  "lima",
  "mike",
  "november",
  "oscar",
  "papa",
  "quebec",
  "romeo",
  "sierra",
  "tango",
] as const
