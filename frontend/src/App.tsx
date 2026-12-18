import { useCallback, useEffect, useState } from 'react'
import * as api from './api'
import type { Provider, StatusResponse } from './api'
import ChatPanel from './ChatPanel'
import KnowledgeBase from './KnowledgeBase'
import ModelPanel, { type ModelSelection } from './ModelPanel'

export default function App() {
  const [status, setStatus] = useState<StatusResponse | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [providers, setProviders] = useState<Provider[]>([])
  const [providersError, setProvidersError] = useState<string | null>(null)
  const [selection, setSelection] = useState<ModelSelection | null>(null)

  const refreshStatus = useCallback(async () => {
    try {
      setStatus(await api.getStatus())
      setStatusError(null)
    } catch (e) {
      setStatusError(api.describeError(e))
    }
  }, [])

  useEffect(() => {
    void refreshStatus()
    api
      .getProviders()
      .then((r) => setProviders(r.providers))
      .catch((e) => setProvidersError(api.describeError(e)))
  }, [refreshStatus])

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">RAG Document Assistant</h1>
          <p className="text-sm text-slate-400">Upload PDFs, pick a chat model, ask questions grounded in your documents.</p>
        </div>
        <a
          href="/rag-interview-notes.html"
          className="rounded text-sm text-sky-400 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          Interview notes
        </a>
      </header>
      <main className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <KnowledgeBase status={status} statusError={statusError} onChanged={refreshStatus} />
          <ModelPanel providers={providers} providersError={providersError} onChange={setSelection} />
        </div>
        <div>
          <ChatPanel selection={selection} documentCount={status?.indexedDocuments.length ?? 0} />
        </div>
      </main>
    </div>
  )
}
