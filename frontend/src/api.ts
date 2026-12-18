// All backend calls live here. Types mirror docs/api-contract.md exactly.

export interface Provider {
  id: string
  label: string
  requiresApiKey: boolean
}
export interface ProvidersResponse {
  providers: Provider[]
}
export interface ModelInfo {
  id: string
  displayName: string
}
export interface ModelsResponse {
  models: ModelInfo[]
}
export interface IngestResponse {
  documentId: string
  fileName: string
  extractedCharacters: number
  chunkCount: number
  durationMs: number
  message: string
}
export interface ChatSelection {
  provider: string
  model: string
}
export interface QueryRequest {
  question: string
  chat: ChatSelection
}
export interface RetrievedChunk {
  rank: number
  score: number
  fileName: string
  text: string
}
export interface QueryResponse {
  question: string
  answer: string
  retrievedChunks: RetrievedChunk[]
  durationMs: number
  chatProvider: string
  chatModel: string
}
export interface IndexedDocument {
  id: string
  fileName: string
  chunkCount: number
}
export interface StatusResponse {
  indexedDocuments: IndexedDocument[]
  totalChunks: number
  embeddingModel: string
  ingestProgress: string
}
export interface MessageResponse {
  message: string
}
export interface ErrorResponse {
  error: string
}

export const API_KEY_HEADER = 'X-Provider-Api-Key'

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(url: string, init: RequestInit = {}, apiKey?: string): Promise<T> {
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

export const getProviders = () => request<ProvidersResponse>('/api/providers')

export const getModels = (providerId: string, apiKey?: string) =>
  request<ModelsResponse>(`/api/providers/${encodeURIComponent(providerId)}/models`, {}, apiKey)

export const getStatus = () => request<StatusResponse>('/api/rag/status')

export function ingestPdf(file: File): Promise<IngestResponse> {
  const form = new FormData()
  form.append('file', file)
  return request<IngestResponse>('/api/rag/ingest', { method: 'POST', body: form })
}

export const query = (body: QueryRequest, apiKey?: string) =>
  request<QueryResponse>(
    '/api/rag/query',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    apiKey,
  )

export const deleteDocument = (id: string) =>
  request<void>(`/api/rag/documents/${encodeURIComponent(id)}`, { method: 'DELETE' })

export const clearStore = () => request<MessageResponse>('/api/rag/clear', { method: 'DELETE' })

/** User-facing text for an error, with hints for the statuses the contract defines. */
export function describeError(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 401) return `API key missing or rejected: ${e.message}`
    if (e.status === 503) return `Provider unreachable: ${e.message}`
    return e.message
  }
  return e instanceof Error ? e.message : 'Unexpected error'
}
