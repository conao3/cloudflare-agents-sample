import * as z from "zod"
import type { RepoEvent, RepoStats } from "./types.ts"

const user = z.object({ login: z.string() })

const repository = z.object({
  full_name: z.string(),
  html_url: z.string(),
  stargazers_count: z.number(),
  forks_count: z.number(),
  open_issues_count: z.number(),
})

const envelope = z.object({
  action: z.string().optional(),
  repository,
  sender: user.optional(),
})

const ping = z.object({ zen: z.string(), hook_id: z.number() })

const push = z.object({
  ref: z.string(),
  compare: z.string().optional(),
  commits: z.array(z.object({ message: z.string(), url: z.string() })),
})

const pullRequest = z.object({
  number: z.number(),
  pull_request: z.object({
    title: z.string(),
    html_url: z.string(),
    merged: z.boolean().optional(),
  }),
})

const issues = z.object({
  issue: z.object({ number: z.number(), title: z.string(), html_url: z.string() }),
})

const issueComment = z.object({
  issue: z.object({ number: z.number(), title: z.string() }),
  comment: z.object({ body: z.string(), html_url: z.string() }),
})

const fork = z.object({ forkee: z.object({ full_name: z.string(), html_url: z.string() }) })

const release = z.object({
  release: z.object({ tag_name: z.string(), name: z.string().nullable(), html_url: z.string() }),
})

type Envelope = z.infer<typeof envelope>

type Summary = Pick<RepoEvent, "title" | "detail" | "url">

const firstLine = (text: string): string => text.split("\n")[0] ?? ""

const clip = (text: string, length: number): string =>
  text.length > length ? `${text.slice(0, length)}…` : text

const summarize = (type: string, payload: unknown, env: Envelope): Summary => {
  const action = env.action ?? ""
  const repoUrl = env.repository.html_url
  if (type === "ping") {
    const p = ping.parse(payload)
    return { title: `Webhook ${p.hook_id} configured`, detail: p.zen, url: repoUrl }
  }
  if (type === "push") {
    const p = push.parse(payload)
    const branch = p.ref.replace(/^refs\/(heads|tags)\//, "")
    const count = p.commits.length
    return {
      title: `Pushed ${count} commit${count === 1 ? "" : "s"} to ${branch}`,
      detail: firstLine(p.commits[0]?.message ?? ""),
      url: p.compare ?? p.commits[0]?.url ?? repoUrl,
    }
  }
  if (type === "pull_request") {
    const p = pullRequest.parse(payload)
    const verb = action === "closed" && p.pull_request.merged === true ? "merged" : action
    return {
      title: `PR #${p.number} ${verb}`,
      detail: p.pull_request.title,
      url: p.pull_request.html_url,
    }
  }
  if (type === "issues") {
    const p = issues.parse(payload)
    return {
      title: `Issue #${p.issue.number} ${action}`,
      detail: p.issue.title,
      url: p.issue.html_url,
    }
  }
  if (type === "issue_comment") {
    const p = issueComment.parse(payload)
    return {
      title: `Comment ${action} on #${p.issue.number}`,
      detail: clip(firstLine(p.comment.body), 140),
      url: p.comment.html_url,
    }
  }
  if (type === "star") {
    return { title: action === "deleted" ? "Star removed" : "Starred", detail: "", url: repoUrl }
  }
  if (type === "watch") {
    return { title: "Watching (starred)", detail: "", url: repoUrl }
  }
  if (type === "fork") {
    const p = fork.parse(payload)
    return { title: "Forked", detail: p.forkee.full_name, url: p.forkee.html_url }
  }
  if (type === "release") {
    const p = release.parse(payload)
    return {
      title: `Release ${p.release.tag_name} ${action}`,
      detail: p.release.name ?? "",
      url: p.release.html_url,
    }
  }
  return { title: action === "" ? type : `${type} ${action}`, detail: "", url: repoUrl }
}

/** Callable arguments come from any client, so the declared type is not a guarantee. */
export const checkLimit = (limit: unknown): number => z.number().int().min(1).parse(limit)

export type WebhookEvent = Pick<
  RepoEvent,
  "type" | "action" | "title" | "detail" | "url" | "actor"
> & {
  repo: string
  stats: RepoStats
}

const parseJson = (body: string): unknown => {
  try {
    return JSON.parse(body)
  } catch {
    return undefined
  }
}

/** Read a webhook body, or return why it cannot be read. */
export const readEvent = (type: string, body: string): WebhookEvent | { error: string } => {
  const payload = parseJson(body)
  if (payload === undefined) return { error: "Payload is not JSON" }
  const parsed = envelope.safeParse(payload)
  if (!parsed.success) return { error: "Payload has no repository" }
  const env = parsed.data
  try {
    return {
      type,
      action: env.action ?? null,
      ...summarize(type, payload, env),
      actor: env.sender?.login ?? null,
      repo: env.repository.full_name,
      stats: {
        stars: env.repository.stargazers_count,
        forks: env.repository.forks_count,
        openIssues: env.repository.open_issues_count,
      },
    }
  } catch (error) {
    if (error instanceof z.ZodError) return { error: `Payload is not a valid ${type} event` }
    throw error
  }
}
