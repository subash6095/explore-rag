import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installMockApi, type MockApi } from '../../test/mockApi'
import { renderApp } from '../../test/renderApp'

let api: MockApi
beforeEach(() => {
  api = installMockApi()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Documents', () => {
  it('lists documents with singular/plural chunk counts and the read-only embedding model', async () => {
    api.status = {
      ...api.status,
      indexedDocuments: [{ id: 'abc123', fileName: 'hr.pdf', chunkCount: 1 }, { id: 'z', fileName: 'big.pdf', chunkCount: 14 }],
      totalChunks: 15,
    }
    renderApp('/documents')
    expect(await screen.findByText('hr.pdf')).toBeInTheDocument()
    expect(screen.getByText('1 chunk')).toBeInTheDocument()
    expect(screen.getByText('14 chunks')).toBeInTheDocument()
    expect(screen.getByText('Indexed documents (15 chunks)')).toBeInTheDocument()
    expect(screen.getAllByText('all-minilm-l6-v2').length).toBeGreaterThan(0)
  })

  it('deletes a document via the right URL after confirmation', async () => {
    renderApp('/documents')
    await userEvent.click(await screen.findByRole('button', { name: 'Remove hr.pdf' }))
    expect(api.calls.some((c) => c.method === 'DELETE')).toBe(false)
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove' }))
    await waitFor(() =>
      expect(api.calls.some((c) => c.method === 'DELETE' && c.url === '/api/rag/documents/abc123')).toBe(true),
    )
  })

  it('clears everything after confirmation', async () => {
    renderApp('/documents')
    await userEvent.click(await screen.findByRole('button', { name: 'Clear all' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Clear all' }))
    await waitFor(() => expect(api.calls.some((c) => c.method === 'DELETE' && c.url === '/api/rag/clear')).toBe(true))
  })

  it('shows an empty state when nothing is indexed', async () => {
    api.status = { ...api.status, indexedDocuments: [], totalChunks: 0 }
    renderApp('/documents')
    expect(await screen.findByText(/No documents yet/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear all' })).toBeDisabled()
  })

  it('does not poll status when idle', async () => {
    renderApp('/documents')
    await screen.findByText('hr.pdf')
    const statusCalls = api.calls.filter((c) => c.url === '/api/rag/status').length
    await new Promise((r) => setTimeout(r, 1500))
    expect(api.calls.filter((c) => c.url === '/api/rag/status').length).toBe(statusCalls)
  })
})
