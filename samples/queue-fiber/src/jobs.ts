import type { Job } from "./types.ts"

export const jobLimit = 30

/** A job whose row can still be in the queue. */
export const isActive = (job: Pick<Job, "status">): boolean =>
  job.status === "pending" || job.status === "running" || job.status === "retrying"

/**
 * Append jobs and keep the list within the limit by dropping the oldest finished jobs.
 * An active job stays, because `runJob` skips a job that is not in the list.
 */
export const addJobs = <T extends Pick<Job, "status">>(
  jobs: readonly T[],
  added: readonly T[],
  limit = jobLimit,
): T[] => {
  const active = jobs.filter(isActive).length
  if (active + added.length > limit) {
    throw new Error(`At most ${limit} jobs can wait at once; ${active} are waiting`)
  }
  const drop = Math.max(0, jobs.length + added.length - limit)
  const dropped = new Set(jobs.filter((job) => !isActive(job)).slice(0, drop))
  return [...jobs.filter((job) => !dropped.has(job)), ...added]
}

/** The number after the highest one in use, so labels stay unique within the list. */
export const nextJobNumber = (jobs: readonly Pick<Job, "label">[]): number =>
  Math.max(0, ...jobs.map((job) => Number(/^Job (\d+)$/.exec(job.label)?.[1] ?? 0))) + 1
