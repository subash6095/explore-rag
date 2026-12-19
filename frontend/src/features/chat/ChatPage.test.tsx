import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installMockApi, type MockApi } from '../../test/mockApi'
import { pickOption, renderApp } from '../../test/renderApp'

let api: MockApi
beforeEach(() => {
  api = installMockApi()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('Chat', () => {
  it('disables Ask until a model is chosen and a document exists', async () => {
    api.status = { ...api.status, indexedDocuments: [], totalChunks: 0 }
    renderApp('/')
    expect(await screen.findByText('Choose a provider and model first.')).toBeInTheDocument()
    expect(screen.getByText('Upload at least one PDF first.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()
    expect(screen.getByLabelText('Question')).toBeDisabled()
    expect(screen.getByText('No model selected')).toBeInTheDocument()

    // The message offers shortcuts to fix each problem.
    await userEvent.click(screen.getByRole('button', { name: 'Model Settings' }))
    await pickOption('Provider', /Ollama/)
    await screen.findAllByText('llama3.2')
    await userEvent.click(screen.getByRole('link', { name: 'Chat' }))

    await waitFor(() => expect(screen.queryByText('Choose a provider and model first.')).not.toBeInTheDocument())
    expect(screen.getByText('Upload at least one PDF first.')).toBeInTheDocument()
    expect(screen.getByLabelText('Question')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Documents' }))
    expect(await screen.findByRole('heading', { name: /Documents/ })).toBeInTheDocument()
  })

  it('renders answer, provider/model, duration and chunks as plain text', async () => {
    renderApp('/settings')
    await pickOption('Provider', /Ollama/)
    await screen.findAllByText('llama3.2')
    await userEvent.click(screen.getByRole('link', { name: 'Chat' }))
    await userEvent.type(await screen.findByLabelText('Question'), 'leave?')
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }))

    expect(await screen.findByText('You get <b>20</b> days')).toBeInTheDocument()
    expect(screen.getByText('<img src=x> chunk text')).toBeInTheDocument()
    expect(screen.getByText('Relevance: 81.2%')).toBeInTheDocument()
    expect(screen.getByText(/Answered by ollama \/ llama3.2 in 2400 ms/)).toBeInTheDocument()
    expect(document.querySelector('img')).toBeNull()
    expect(document.querySelector('b')).toBeNull()
  })
})
