import type { IngestResponse, MessageResponse, QueryRequest, QueryResponse, StatusResponse } from '../types/api'
import { request } from './httpClient'

export const getStatus = () => request<StatusResponse>('/api/rag/status')

export function ingestPdf(file: File): Promise<IngestResponse> {
  const form = new FormData()
  form.append('file', file)
  return request<IngestResponse>('/api/rag/ingest', { method: 'POST', body: form })
}

export const query = (body: QueryRequest, apiKey?: string) =>
  request<QueryResponse>(
    '/api/rag/query',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    apiKey,
  )

export const deleteDocument = (id: string) =>
  request<void>(`/api/rag/documents/${encodeURIComponent(id)}`, { method: 'DELETE' })

export const clearStore = () => request<MessageResponse>('/api/rag/clear', { method: 'DELETE' })
