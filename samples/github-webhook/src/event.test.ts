import { describe, expect, test } from "vite-plus/test"
import { checkLimit, readEvent } from "./event.ts"

const repository = {
  full_name: "octo/repo",
  html_url: "https://github.com/octo/repo",
  stargazers_count: 3,
  forks_count: 1,
  open_issues_count: 2,
}

const read = (type: string, payload: object) =>
  readEvent(type, JSON.stringify({ repository, sender: { login: "octocat" }, ...payload }))

const closedPullRequest = (merged: boolean) =>
  read("pull_request", {
    action: "closed",
    number: 7,
    pull_request: { title: "T", html_url: "https://github.com/p/7", merged },
  })

test("checkLimit", () => {
  expect(checkLimit(50)).toBe(50)
  for (const limit of [-1, 0, 1.5, "x", null]) expect(() => checkLimit(limit)).toThrow()
})

describe("readEvent", () => {
  test("reads a push with the repository stats and the actor", () => {
    const commits = [{ message: "Fix it\n\nDetails", url: "https://github.com/c/1" }]
    expect(read("push", { ref: "refs/heads/main", commits })).toEqual({
      type: "push",
      action: null,
      title: "Pushed 1 commit to main",
      detail: "Fix it",
      url: "https://github.com/c/1",
      actor: "octocat",
      repo: "octo/repo",
      stats: { stars: 3, forks: 1, openIssues: 2 },
    })
  })

  test("reads the push of a deleted branch, which has no commits", () => {
    expect(read("push", { ref: "refs/heads/old", commits: [] })).toMatchObject({
      title: "Pushed 0 commits to old",
      detail: "",
      url: repository.html_url,
    })
  })

  test("tells a merged pull request from a closed one", () => {
    expect(closedPullRequest(true)).toMatchObject({ title: "PR #7 merged" })
    expect(closedPullRequest(false)).toMatchObject({ title: "PR #7 closed" })
  })

  test("names an event it has no summary for", () => {
    expect(read("label", { action: "created" })).toMatchObject({ title: "label created" })
  })

  test("reports a body that is not JSON", () => {
    expect(readEvent("ping", "payload=%7B%7D")).toEqual({ error: "Payload is not JSON" })
  })

  test("reports a payload without a repository", () => {
    expect(readEvent("ping", "{}")).toEqual({ error: "Payload has no repository" })
    expect(readEvent("ping", "null")).toEqual({ error: "Payload has no repository" })
  })

  test("reports a known event without its fields", () => {
    expect(read("push", {})).toEqual({ error: "Payload is not a valid push event" })
  })
})
