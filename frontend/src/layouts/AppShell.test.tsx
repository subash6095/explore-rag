import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installMockApi } from '../test/mockApi'
import { renderApp } from '../test/renderApp'

beforeEach(() => {
  installMockApi()
  localStorage.clear()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

describe('App shell', () => {
  it('shows header, side menu and footer with the embedding model and a notes link', async () => {
    renderApp('/')
    expect(screen.getByRole('banner')).toHaveTextContent('RAG Document Assistant')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    for (const name of ['Chat', 'Documents', 'Model Settings', 'Interview Notes']) {
      expect(within(nav).getByRole('link', { name })).toBeInTheDocument()
    }
    const footer = screen.getByRole('contentinfo')
    expect(await within(footer).findByText('all-minilm-l6-v2')).toBeInTheDocument()
    expect(within(footer).getByRole('link', { name: 'Interview notes' })).toHaveAttribute('href', '/notes')
    expect(document.querySelector('a[href="/rag-interview-notes.html"]')).toBeNull()
  })

  it('switches pages from the side menu', async () => {
    renderApp('/')
    expect(screen.getByRole('heading', { name: /Chat/ })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Main' })

    await userEvent.click(within(nav).getByRole('link', { name: 'Documents' }))
    expect(await screen.findByRole('heading', { name: /Documents/ })).toBeInTheDocument()
    await userEvent.click(within(nav).getByRole('link', { name: 'Model Settings' }))
    expect(await screen.findByRole('heading', { name: /Model Settings/ })).toBeInTheDocument()
    await userEvent.click(within(nav).getByRole('link', { name: 'Interview Notes' }))
    expect(await screen.findByRole('heading', { name: /Master Notes/ })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Interview Notes' })).toHaveAttribute('aria-current', 'page')
  })

  it('shows NotFound for an unknown route', () => {
    renderApp('/nope/at-all')
    expect(screen.getByText('Page not found')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Back to Chat' })).toBeInTheDocument()
  })

  it('toggles the theme and persists only "light" or "dark"', async () => {
    renderApp('/')
    const link = () => document.getElementById('theme-link') as HTMLLinkElement
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.length).toBe(0) // the OS default is not persisted until the user chooses

    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(link().getAttribute('href')).toBe('/themes/lara-dark-blue.css')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(localStorage.length).toBe(1)

    await userEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(link().getAttribute('href')).toBe('/themes/lara-light-blue.css')
    expect(localStorage.getItem('theme')).toBe('light')
  })

  it('starts in the stored theme', () => {
    localStorage.setItem('theme', 'dark')
    renderApp('/')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
