import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { ProgressBar } from 'primereact/progressbar'
import { useRef, useState } from 'react'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { useStatus } from '../../../hooks/useStatus'
import { useToast } from '../../../hooks/useToast'
import { parseProgressPercent } from '../../../utils/format'
import { useUpload } from '../hooks/useUpload'

export function UploadCard() {
  const { refreshStatus } = useStatus()
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const { uploading, progress, error, upload } = useUpload({
    onDone: refreshStatus,
    onSuccess: (message) => toast.show('success', 'Indexed', message),
  })
  const percent = parseProgressPercent(progress)

  async function submit() {
    if (!file) return
    if (await upload(file)) {
      setFile(null)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <Card title="Upload a PDF">
      <div className="dropzone">
        <label htmlFor="pdf-file">PDF file (max 25 MB)</label>
        <input
          id="pdf-file"
          ref={fileRef}
          type="file"
          accept="application/pdf"
          disabled={uploading}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <div>
          <Button
            type="button"
            label={uploading ? 'Indexing...' : 'Upload & index'}
            icon="pi pi-upload"
            loading={uploading}
            disabled={uploading || !file}
            onClick={() => void submit()}
          />
        </div>
      </div>
      <div role="status" aria-live="polite" className="mt-3">
        {uploading && (
          <>
            <p className="text-muted">{progress}</p>
            {percent === null ? (
              <ProgressBar mode="indeterminate" style={{ height: '8px' }} />
            ) : (
              <ProgressBar value={percent} />
            )}
          </>
        )}
      </div>
      <ErrorMessage text={error} />
    </Card>
  )
}
