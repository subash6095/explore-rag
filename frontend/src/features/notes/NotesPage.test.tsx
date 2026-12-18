import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installMockApi } from '../../test/mockApi'
import { renderApp } from '../../test/renderApp'
import { QA } from './content/qa'
import { FEATURES } from './content/features'
import { TOC } from './content/toc'

const SECTION_HEADINGS: Record<string, RegExp> = {
  'why-rag': /^1\. Why RAG\? History, Problems Solved & Alternatives$/,
  concepts: /^2\. Core RAG Concepts/,
  diagram: /^3\. Full RAG Flow Diagram$/,
  codebase: /^4\. How Your Current Codebase Works$/,
  features: /^5\. Key Engineering Features/,
  properties: /^6\. Configuration \(application\.yml\) Explained$/,
  dependencies: /^7\. Dependencies Used & What Else You Can Explore$/,
  models: /^8\. Ollama, Chat Models & Embedding Models$/,
  cloud: /^9\. How to Connect to ChatGPT \(OpenAI\) or Claude \(Anthropic\)$/,
  docker: /^10\. Running Natively vs\. Docker$/,
  interview: /^11\. Interview Preparation Q&A/,
}

beforeEach(() => {
  installMockApi()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Interview notes', () => {
  it('renders a heading for every section', () => {
    renderApp('/notes')
    expect(TOC).toHaveLength(11)
    for (const t of TOC) {
      expect(screen.getByRole('heading', { level: 2, name: SECTION_HEADINGS[t.id] })).toBeInTheDocument()
      expect(document.getElementById(t.id)).toBeInTheDocument()
    }
  })

  it('has a table-of-contents link per section', async () => {
    renderApp('/notes')
    const toc = screen.getByRole('navigation', { name: 'Interview notes contents' })
    for (const t of TOC) {
      expect(within(toc).getByRole('link', { name: t.label })).toBeInTheDocument()
    }
    await userEvent.click(within(toc).getByRole('link', { name: TOC[4].label }))
    expect(within(toc).getByRole('link', { name: TOC[4].label })).toHaveAttribute('aria-current', 'location')
  })

  it('shows all engineering feature cards, including 5 to 8', () => {
    renderApp('/notes')
    expect(FEATURES).toHaveLength(8)
    expect(screen.getByText('5. Idempotent Ingestion')).toBeInTheDocument()
    expect(screen.getByText('6. Rollback and Per-Document Delete')).toBeInTheDocument()
    expect(screen.getByText('7. Clear Error Responses')).toBeInTheDocument()
    expect(screen.getByText(/^8\. What/)).toHaveTextContent('8. What min-score Really Means')
  })

  it('reveals an answer when a question is opened, as plain text', async () => {
    renderApp('/notes')
    expect(QA).toHaveLength(10)
    expect(screen.getByText(/^Q10:/)).toBeInTheDocument()
    expect(screen.queryByText(/Sending 200 pages/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByText(QA[0].question))
    const answer = await screen.findByText(/Sending 200 pages on every question/)
    expect(answer).toBeVisible()
    expect(answer.querySelector('strong')).toHaveTextContent('Cost & Latency:')
  })

  it('renders the diagram and code samples as text, with no iframe or injected HTML', () => {
    renderApp('/notes')
    expect(screen.getByRole('img', { name: /RAG flow/ })).toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getByText(/max-file-size: 25MB/)).toBeInTheDocument()
    expect(screen.getAllByText(/<artifactId>langchain4j/).length).toBeGreaterThan(0)
  })
})
