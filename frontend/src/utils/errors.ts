import { ApiError } from '../services/httpClient'

/** User-facing text for an error, with hints for the statuses the contract defines. */
export function describeError(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 401) return `API key missing or rejected: ${e.message}`
    if (e.status === 503) return `Provider unreachable: ${e.message}`
    return e.message
  }
  return e instanceof Error ? e.message : 'Unexpected error'
}
