import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import type { QueryResponse, StatusResponse } from './api'

interface Call {
  url: string
  method: string
  headers: Headers
  body: unknown
}

const SECRET = 'sk-ant-secret-123'
let calls: Call[]
let status: StatusResponse
let routes: Record<string, () => Response>

const json = (body: unknown, code = 200) =>
  new Response(JSON.stringify(body), { status: code, headers: { 'Content-Type': 'application/json' } })

const doc = { id: 'abc123', fileName: 'hr.pdf', chunkCount: 14 }
const queryResult: QueryResponse = {
  question: 'q',
  answer: 'You get <b>20</b> days',
  retrievedChunks: [{ rank: 1, score: 0.8123, fileName: 'hr.pdf', text: '<img src=x> chunk text' }],
  durationMs: 2400,
  chatProvider: 'ollama',
  chatModel: 'llama3.2',
}

beforeEach(() => {
  calls = []
  status = { indexedDocuments: [doc], totalChunks: 14, embeddingModel: 'all-minilm-l6-v2', ingestProgress: '' }
  routes = {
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
    'GET /api/rag/status': () => json(status),
    'POST /api/rag/query': () => json(queryResult),
    'DELETE /api/rag/documents/abc123': () => new Response(null, { status: 204 }),
  }
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const method = init.method ?? 'GET'
      const body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body
      calls.push({ url, method, headers: new Headers(init.headers), body })
      const route = routes[`${method} ${url}`]
      return route ? route() : json({ error: `no route ${method} ${url}` }, 500)
    }),
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
})

async function selectProvider(id: string) {
  await screen.findByRole('option', { name: /Ollama/ })
  await userEvent.selectOptions(screen.getByLabelText('Provider'), id)
}

describe('App', () => {
  it('loads models when the provider changes and links interview notes', async () => {
    render(<App />)
    expect(screen.getByRole('link', { name: 'Interview notes' })).toHaveAttribute(
      'href',
      '/rag-interview-notes.html',
    )
    await selectProvider('ollama')
    await screen.findByRole('option', { name: 'llama3.2' })
    expect(calls.some((c) => c.url === '/api/providers/ollama/models')).toBe(true)
    expect(screen.getByText('all-minilm-l6-v2')).toBeInTheDocument()
  })

  it('never stores the API key and sends it only in the header', async () => {
    render(<App />)
    await selectProvider('anthropic')
    await userEvent.type(screen.getByLabelText('API key'), SECRET)
    await userEvent.click(screen.getByRole('button', { name: 'Load models' }))
    await screen.findByRole('option', { name: 'Claude Sonnet' })

    const modelsCall = calls.find((c) => c.url === '/api/providers/anthropic/models')!
    expect(modelsCall.headers.get('X-Provider-Api-Key')).toBe(SECRET)
    expect(modelsCall.url).not.toContain(SECRET)

    await userEvent.type(screen.getByLabelText('Question'), 'hello')
    await userEvent.keyboard('{Enter}')
    await screen.findByText(/You get/)
    const q = calls.find((c) => c.url === '/api/rag/query')!
    expect(q.headers.get('X-Provider-Api-Key')).toBe(SECRET)
    expect(JSON.stringify(q.body)).not.toContain(SECRET)
    expect(q.body).toEqual({ question: 'hello', chat: { provider: 'anthropic', model: 'claude-sonnet-5-5' } })

    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
    expect(document.cookie).toBe('')
  })

  it('shows a clear error for 401', async () => {
    routes['GET /api/providers/anthropic/models'] = () => json({ error: 'Invalid x-api-key' }, 401)
    render(<App />)
    await selectProvider('anthropic')
    await userEvent.type(screen.getByLabelText('API key'), 'bad')
    await userEvent.click(screen.getByRole('button', { name: 'Load models' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/key missing or rejected.*Invalid x-api-key/)
  })

  it('shows a clear error for 503', async () => {
    routes['GET /api/providers/ollama/models'] = () => json({ error: 'Ollama not running' }, 503)
    render(<App />)
    await selectProvider('ollama')
    expect(await screen.findByRole('alert')).toHaveTextContent(/unreachable.*Ollama not running/)
  })

  it('disables Ask until a model is chosen and a document exists', async () => {
    status = { ...status, indexedDocuments: [], totalChunks: 0 }
    render(<App />)
    await screen.findByText(/No documents yet/)
    const ask = screen.getByRole('button', { name: 'Ask' })
    expect(ask).toBeDisabled()
    expect(screen.getByText('Choose a provider and model first.')).toBeInTheDocument()

    await selectProvider('ollama')
    await screen.findByRole('option', { name: 'llama3.2' })
    await waitFor(() => expect(screen.getByText('Upload at least one PDF first.')).toBeInTheDocument())
    expect(screen.getByLabelText('Question')).toBeDisabled()
    expect(ask).toBeDisabled()
  })

  it('renders answer and chunks as plain text', async () => {
    render(<App />)
    await selectProvider('ollama')
    await screen.findByRole('option', { name: 'llama3.2' })
    await userEvent.type(screen.getByLabelText('Question'), 'leave?')
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }))

    expect(await screen.findByText('You get <b>20</b> days')).toBeInTheDocument()
    expect(screen.getByText('<img src=x> chunk text')).toBeInTheDocument()
    expect(screen.getByText('Relevance: 81.2%')).toBeInTheDocument()
    expect(screen.getByText(/Answered by ollama \/ llama3.2 in 2400 ms/)).toBeInTheDocument()
    expect(document.querySelector('img')).toBeNull()
    expect(document.querySelector('b')).toBeNull()
  })

  it('deletes a document via the right URL', async () => {
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: 'Remove hr.pdf' }))
    await waitFor(() =>
      expect(calls.some((c) => c.method === 'DELETE' && c.url === '/api/rag/documents/abc123')).toBe(true),
    )
  })
})
