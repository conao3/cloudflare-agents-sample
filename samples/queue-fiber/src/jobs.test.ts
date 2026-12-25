import { describe, expect, test } from "vite-plus/test"
import { addJobs, isActive, nextJobNumber } from "./jobs.ts"
import type { JobStatus } from "./types.ts"

const job = (id: number, status: JobStatus = "pending") => ({ id, label: `Job ${id}`, status })
const ids = (jobs: { id: number }[]) => jobs.map((j) => j.id)

test("isActive", () => {
  expect((["pending", "running", "retrying"] as const).every((s) => isActive(job(1, s)))).toBe(true)
  expect((["done", "failed", "removed"] as const).some((s) => isActive(job(1, s)))).toBe(false)
})

describe("addJobs", () => {
  test("drops the oldest finished jobs first and keeps every active one", () => {
    const jobs = [job(1), job(2, "done"), job(3, "retrying"), job(4, "failed"), job(5, "removed")]
    expect(ids(addJobs(jobs, [job(6), job(7)], 5))).toEqual([1, 3, 5, 6, 7])
  })

  test("keeps finished jobs while there is room", () => {
    expect(ids(addJobs([job(1, "done")], [job(2)], 2))).toEqual([1, 2])
  })

  test("rejects jobs that would push an active one out", () => {
    expect(() => addJobs([job(1), job(2)], [job(3)], 2)).toThrow("At most 2 jobs can wait at once")
  })
})

describe("nextJobNumber", () => {
  test("continues after the highest label", () => {
    expect(nextJobNumber([])).toBe(1)
    expect(nextJobNumber([job(4), job(30), job(7)])).toBe(31)
  })
})
