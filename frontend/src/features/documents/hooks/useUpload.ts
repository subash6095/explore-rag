import { useEffect, useState } from 'react'
import { getStatus, ingestPdf } from '../../../services/ragService'
import { describeError } from '../../../utils/errors'
import { formatDuration } from '../../../utils/format'

interface Options {
  onDone: () => Promise<void>
  onSuccess: (message: string) => void
}

/** Uploads one PDF. Polls GET /api/rag/status for progress ONLY while the upload is in flight. */
export function useUpload({ onDone, onSuccess }: Options) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!uploading) return
    const timer = setInterval(async () => {
      try {
        const s = await getStatus()
        if (s.ingestProgress) setProgress(s.ingestProgress)
      } catch {
        /* transient polling failure; the upload result is authoritative */
      }
    }, 1200)
    return () => clearInterval(timer)
  }, [uploading])

  async function upload(file: File): Promise<boolean> {
    setUploading(true)
    setProgress('Uploading and parsing PDF...')
    setError(null)
    try {
      const r = await ingestPdf(file)
      onSuccess(`${r.message} (${formatDuration(r.durationMs)})`)
      await onDone()
      return true
    } catch (e) {
      setError(describeError(e))
      return false
    } finally {
      setUploading(false)
      setProgress('')
    }
  }

  return { uploading, progress, error, upload }
}
