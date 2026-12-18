import { useState } from 'react'
import * as api from './api'
import type { QueryResponse } from './api'
import type { ModelSelection } from './ModelPanel'
import { btnPrimary, card, inputCls } from './ui'

interface Props {
  selection: ModelSelection | null
  documentCount: number
}

export default function ChatPanel({ selection, documentCount }: Props) {
  const [question, setQuestion] = useState('')
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<QueryResponse | null>(null)

  const hint = !selection
    ? 'Choose a provider and model first.'
    : documentCount === 0
      ? 'Upload at least one PDF first.'
      : null
  const canAsk = hint === null && question.trim() !== '' && !asking

  async function ask() {
    if (!canAsk || !selection) return
    setAsking(true)
    setError(null)
    try {
      const r = await api.query(
        { question: question.trim(), chat: { provider: selection.provider.id, model: selection.model } },
        selection.provider.requiresApiKey ? selection.apiKey : undefined,
      )
      setResult(r)
    } catch (e) {
      setResult(null)
      setError(api.describeError(e))
    } finally {
      setAsking(false)
    }
  }

  return (
    <section className={card} aria-labelledby="chat-heading">
      <h2 id="chat-heading" className="mb-4 text-base font-semibold">
        Ask a question
      </h2>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          void ask()
        }}
      >
        <label htmlFor="question" className="sr-only">
          Question
        </label>
        <input
          id="question"
          type="text"
          className={inputCls}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something about your documents..."
          disabled={hint !== null}
        />
        <button type="submit" className={btnPrimary} disabled={!canAsk}>
          {asking ? 'Thinking...' : 'Ask'}
        </button>
      </form>
      {hint && <p className="mt-2 text-sm text-slate-400">{hint}</p>}

      <div role="status" aria-live="polite" className="mt-3">
        {asking && <p className="text-sm text-sky-300">Searching documents and generating an answer...</p>}
        {error && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
      </div>

      {result && (
        <div className="mt-4">
          <h3 className="mb-2 text-sm font-semibold text-sky-300">Answer</h3>
          <p className="whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950 p-4 text-sm leading-relaxed">
            {result.answer}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Answered by {result.chatProvider} / {result.chatModel} in {result.durationMs} ms
          </p>

          <h3 className="mb-2 mt-5 text-sm font-semibold text-sky-300">Retrieved chunks</h3>
          {result.retrievedChunks.length === 0 ? (
            <p className="text-sm text-slate-500">No chunks were retrieved.</p>
          ) : (
            <ul className="space-y-3">
              {result.retrievedChunks.map((c) => (
                <li key={c.rank} className="rounded-lg border border-slate-800 bg-slate-800/60 p-3 text-sm">
                  <div className="mb-1 flex flex-wrap justify-between gap-2 font-semibold text-sky-300">
                    <span>
                      #{c.rank} {c.fileName}
                    </span>
                    <span>Relevance: {(c.score * 100).toFixed(1)}%</span>
                  </div>
                  <p className="whitespace-pre-wrap text-slate-400">{c.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
