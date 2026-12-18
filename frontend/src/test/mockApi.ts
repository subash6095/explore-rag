// fetch mock shaped exactly like docs/api-contract.md.
import { vi } from 'vitest'
import type { QueryResponse, StatusResponse } from '../types/api'

export interface Call {
  url: string
  method: string
  headers: Headers
  body: unknown
}

export const SECRET = 'sk-ant-secret-123'

export const json = (body: unknown, code = 200) =>
  new Response(JSON.stringify(body), { status: code, headers: { 'Content-Type': 'application/json' } })

export const doc = { id: 'abc123', fileName: 'hr.pdf', chunkCount: 14 }

export const queryResult: QueryResponse = {
  question: 'q',
  answer: 'You get <b>20</b> days',
  retrievedChunks: [{ rank: 1, score: 0.8123, fileName: 'hr.pdf', text: '<img src=x> chunk text' }],
  durationMs: 2400,
  chatProvider: 'ollama',
  chatModel: 'llama3.2',
}

export function defaultStatus(): StatusResponse {
  return { indexedDocuments: [doc], totalChunks: 14, embeddingModel: 'all-minilm-l6-v2', ingestProgress: '' }
}

export interface MockApi {
  calls: Call[]
  routes: Record<string, () => Response>
  status: StatusResponse
}

/** Installs a fetch stub. Mutate `api.routes` / `api.status` in a test to change responses. */
export function installMockApi(): MockApi {
  const api: MockApi = { calls: [], status: defaultStatus(), routes: {} }
  api.routes = {
    'GET /api/providers': () =>
      json({
        providers: [
          { id: 'ollama', label: 'Ollama (local)', requiresApiKey: false },
          { id: 'anthropic', label: 'Anthropic (Claude)', requiresApiKey: true },
        ],
      }),
    'GET /api/providers/ollama/models': () => json({ models: [{ id: 'llama3.2', displayName: 'llama3.2' }] }),
    'GET /api/providers/anthropic/models': () =>
      json({ models: [{ id: 'claude-sonnet-5-5', displayName: 'Claude Sonnet' }] }),
    'GET /api/rag/status': () => json(api.status),
    'POST /api/rag/query': () => json(queryResult),
    'DELETE /api/rag/documents/abc123': () => new Response(null, { status: 204 }),
    'DELETE /api/rag/clear': () => json({ message: 'Vector store cleared.' }),
  }
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const method = init.method ?? 'GET'
      const body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body
      api.calls.push({ url, method, headers: new Headers(init.headers), body })
      const route = api.routes[`${method} ${url}`]
      return route ? route() : json({ error: `no route ${method} ${url}` }, 500)
    }),
  )
  return api
}
