import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installMockApi, json, SECRET, type MockApi } from '../../test/mockApi'
import { pickOption, renderApp } from '../../test/renderApp'

let api: MockApi
beforeEach(() => {
  api = installMockApi()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
})

describe('Model Settings', () => {
  it('auto-loads models for a provider without a key', async () => {
    renderApp('/settings')
    await pickOption('Provider', /Ollama/)
    await screen.findAllByText('llama3.2')
    expect(api.calls.some((c) => c.url === '/api/providers/ollama/models')).toBe(true)
    expect(screen.queryByLabelText('API key')).not.toBeInTheDocument()
  })

  it('never stores the API key and sends it only in the header', async () => {
    renderApp('/settings')
    await pickOption('Provider', /Anthropic/)
    await userEvent.type(screen.getByLabelText('API key'), SECRET)
    await userEvent.click(screen.getByRole('button', { name: 'Load models' }))
    await screen.findAllByText('Claude Sonnet')

    const modelsCall = api.calls.find((c) => c.url === '/api/providers/anthropic/models')!
    expect(modelsCall.headers.get('X-Provider-Api-Key')).toBe(SECRET)
    expect(modelsCall.url).not.toContain(SECRET)

    await userEvent.click(screen.getByRole('link', { name: 'Chat' }))
    await userEvent.type(await screen.findByLabelText('Question'), 'hello')
    await userEvent.keyboard('{Enter}')
    await screen.findByText(/You get/)
    const q = api.calls.find((c) => c.url === '/api/rag/query')!
    expect(q.headers.get('X-Provider-Api-Key')).toBe(SECRET)
    expect(JSON.stringify(q.body)).not.toContain(SECRET)
    expect(q.body).toEqual({ question: 'hello', chat: { provider: 'anthropic', model: 'claude-sonnet-5-5' } })

    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
    expect(document.cookie).toBe('')
    expect(window.location.href).not.toContain(SECRET)
  })

  it('shows a clear error for 401', async () => {
    api.routes['GET /api/providers/anthropic/models'] = () => json({ error: 'Invalid x-api-key' }, 401)
    renderApp('/settings')
    await pickOption('Provider', /Anthropic/)
    await userEvent.type(screen.getByLabelText('API key'), 'bad')
    await userEvent.click(screen.getByRole('button', { name: 'Load models' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/key missing or rejected.*Invalid x-api-key/)
  })

  it('shows a clear error for 503', async () => {
    api.routes['GET /api/providers/ollama/models'] = () => json({ error: 'Ollama not running' }, 503)
    renderApp('/settings')
    await pickOption('Provider', /Ollama/)
    expect(await screen.findByRole('alert')).toHaveTextContent(/unreachable.*Ollama not running/)
  })

  it('keeps the selection when navigating from Settings to Chat and back', async () => {
    renderApp('/settings')
    await pickOption('Provider', /Ollama/)
    await screen.findAllByText('llama3.2')

    await userEvent.click(screen.getByRole('link', { name: 'Chat' }))
    expect(await screen.findByText('Ollama (local) / llama3.2')).toBeInTheDocument()
    expect(screen.queryByText('Choose a provider and model first.')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: 'Model Settings' }))
    expect(await screen.findByText('Ollama (local) / llama3.2')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByLabelText('Provider')).toBeInTheDocument()
  })

  it('clears the API key when the provider is cleared', async () => {
    renderApp('/settings')
    await pickOption('Provider', /Anthropic/)
    await userEvent.type(screen.getByLabelText('API key'), SECRET)
    await userEvent.click(screen.getByLabelText('Clear'))
    expect(screen.queryByLabelText('API key')).not.toBeInTheDocument()
    await pickOption('Provider', /Anthropic/)
    expect(screen.getByLabelText('API key')).toHaveValue('')
  })
})
