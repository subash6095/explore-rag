// The only place that calls fetch. Angular equivalent: an HttpClient wrapper + interceptor.
import type { ErrorResponse } from '../types/api'

export const API_KEY_HEADER = 'X-Provider-Api-Key'

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** The API key is passed per call, sent only as a header and never stored. */
export async function request<T>(url: string, init: RequestInit = {}, apiKey?: string): Promise<T> {
  const headers = new Headers(init.headers)
  if (apiKey) headers.set(API_KEY_HEADER, apiKey)
  let res: Response
  try {
    res = await fetch(url, { ...init, headers })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Is the backend running?')
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = (await res.json()) as Partial<ErrorResponse>
      if (typeof body.error === 'string' && body.error) message = body.error
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, message)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
