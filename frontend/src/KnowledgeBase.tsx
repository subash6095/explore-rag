import { useEffect, useRef, useState } from 'react'
import * as api from './api'
import type { StatusResponse } from './api'
import { btnDanger, btnPrimary, card } from './ui'

interface Props {
  status: StatusResponse | null
  statusError: string | null
  onChanged: () => Promise<void>
}

export default function KnowledgeBase({ status, statusError, onChanged }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')
  const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  // Poll ingest progress only while an upload is in flight.
  useEffect(() => {
    if (!uploading) return
    const timer = setInterval(async () => {
      try {
        const s = await api.getStatus()
        if (s.ingestProgress) setProgress(s.ingestProgress)
      } catch {
        /* transient polling failure; the upload result is authoritative */
      }
    }, 1200)
    return () => clearInterval(timer)
  }, [uploading])

  async function upload() {
    if (!file) {
      setMessage({ kind: 'err', text: 'Please choose a PDF file first.' })
      return
    }
    setUploading(true)
    setProgress('Uploading and parsing PDF...')
    setMessage(null)
    try {
      const r = await api.ingestPdf(file)
      setMessage({ kind: 'ok', text: `${r.message} (${r.durationMs} ms)` })
      setFile(null)
      if (fileRef.current) fileRef.current.value = ''
      await onChanged()
    } catch (e) {
      setMessage({ kind: 'err', text: api.describeError(e) })
    } finally {
      setUploading(false)
      setProgress('')
    }
  }

  async function remove(id: string) {
    setBusyId(id)
    try {
      await api.deleteDocument(id)
      await onChanged()
    } catch (e) {
      setMessage({ kind: 'err', text: api.describeError(e) })
    } finally {
      setBusyId(null)
    }
  }

  async function clearAll() {
    setBusyId('*')
    try {
      await api.clearStore()
      setMessage({ kind: 'ok', text: 'Knowledge base cleared.' })
      await onChanged()
    } catch (e) {
      setMessage({ kind: 'err', text: api.describeError(e) })
    } finally {
      setBusyId(null)
    }
  }

  const docs = status?.indexedDocuments ?? []

  return (
    <section className={card} aria-labelledby="kb-heading">
      <h2 id="kb-heading" className="mb-4 text-base font-semibold">
        Knowledge base
      </h2>

      <div className="rounded-lg border-2 border-dashed border-slate-700 p-4">
        <label htmlFor="pdf-file" className="mb-2 block text-sm text-slate-300">
          PDF file (max 25 MB)
        </label>
        <input
          id="pdf-file"
          ref={fileRef}
          type="file"
          accept="application/pdf"
          disabled={uploading}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mb-3 block w-full text-sm text-slate-400 file:mr-3 file:rounded-md file:border-0 file:bg-slate-800 file:px-3 file:py-1.5 file:text-slate-200"
        />
        <button type="button" className={btnPrimary} onClick={upload} disabled={uploading || !file}>
          {uploading ? 'Indexing...' : 'Upload & index'}
        </button>
        <div role="status" aria-live="polite" className="mt-3 min-h-5 text-sm">
          {uploading && <p className="text-sky-300">{progress}</p>}
          {message && (
            <p className={message.kind === 'ok' ? 'text-emerald-400' : 'text-red-400'}>{message.text}</p>
          )}
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-400">
        Embedding model: <span className="font-medium text-slate-200">{status?.embeddingModel ?? '-'}</span>
      </p>
      {statusError && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {statusError}
        </p>
      )}

      <h3 className="mb-2 mt-4 text-sm font-semibold text-slate-300">
        Indexed documents{status ? ` (${status.totalChunks} chunks)` : ''}
      </h3>
      {!status ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : docs.length === 0 ? (
        <p className="text-sm text-slate-500">No documents yet. Upload a PDF to get started.</p>
      ) : (
        <ul className="space-y-2">
          {docs.map((d) => (
            <li
              key={d.id}
              className="flex items-center justify-between gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm"
            >
              <span className="min-w-0">
                <span className="block truncate" title={d.fileName}>
                  {d.fileName}
                </span>
                <span className="text-xs text-slate-400">{d.chunkCount} chunks</span>
              </span>
              <button
                type="button"
                className={btnDanger}
                onClick={() => remove(d.id)}
                disabled={busyId !== null}
                aria-label={`Remove ${d.fileName}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className={`${btnDanger} mt-4 w-full py-2`}
        onClick={clearAll}
        disabled={busyId !== null || docs.length === 0}
      >
        Clear all
      </button>
    </section>
  )
}
