import { BASE, type SampleId } from "../src/samples.ts"

export const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname)

/** The `prefix` option of `useAgent`: every agent is below the path of the site. */
export const agentsPrefix = `${BASE.slice(1)}agents`

/** The public path for a path of a sample Worker. */
export const sitePath = (path: `/${string}`): string => BASE.slice(0, -1) + path

export const siteUrl = (path: `/${string}`): string => window.location.origin + sitePath(path)

/** The page of a sample. The hash starts its demo. */
export const demoPath = (id: SampleId): string => sitePath(`/samples/${id}/#demo`)
