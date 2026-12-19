import { Button } from 'primereact/button'
import { Column } from 'primereact/column'
import { confirmDialog } from 'primereact/confirmdialog'
import { DataTable } from 'primereact/datatable'
import { Skeleton } from 'primereact/skeleton'
import { useState } from 'react'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { useStatus } from '../../../hooks/useStatus'
import { useToast } from '../../../hooks/useToast'
import { clearStore, deleteDocument } from '../../../services/ragService'
import type { IndexedDocument } from '../../../types/api'
import { describeError } from '../../../utils/errors'
import { pluralize } from '../../../utils/pluralize'

export function DocumentsTable() {
  const { status, statusError, refreshStatus } = useStatus()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const docs = status?.indexedDocuments ?? []

  async function run(action: () => Promise<void>, doneMessage: string) {
    setBusy(true)
    setError(null)
    try {
      await action()
      await refreshStatus()
      toast.show('success', doneMessage)
    } catch (e) {
      setError(describeError(e))
    } finally {
      setBusy(false)
    }
  }

  const confirmRemove = (d: IndexedDocument) =>
    confirmDialog({
      header: 'Remove document',
      message: `Remove ${d.fileName} and its ${pluralize(d.chunkCount, 'chunk')} from the index?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Remove',
      rejectLabel: 'Cancel',
      acceptClassName: 'p-button-danger',
      accept: () => void run(() => deleteDocument(d.id), `Removed ${d.fileName}`),
    })

  const confirmClear = () =>
    confirmDialog({
      header: 'Clear all documents',
      message: 'Remove every document from the knowledge base? This cannot be undone.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Clear all',
      rejectLabel: 'Cancel',
      acceptClassName: 'p-button-danger',
      accept: () => void run(async () => void (await clearStore()), 'Knowledge base cleared'),
    })

  return (
    <>
      <div className="row between mb-2">
        <h2 className="section-title">
          Indexed documents{status ? ` (${pluralize(status.totalChunks, 'chunk')})` : ''}
        </h2>
        <Button
          type="button"
          label="Clear all"
          icon="pi pi-trash"
          severity="danger"
          outlined
          size="small"
          disabled={busy || docs.length === 0}
          onClick={confirmClear}
        />
      </div>
      <ErrorMessage text={statusError ?? error} />
      {!status ? (
        <Skeleton height="6rem" />
      ) : (
        <DataTable
          value={docs}
          dataKey="id"
          emptyMessage={
            <EmptyState icon="pi-file-pdf" title="No documents yet. Upload a PDF to get started." />
          }
        >
          <Column field="fileName" header="Name" />
          <Column header="Chunks" body={(d: IndexedDocument) => pluralize(d.chunkCount, 'chunk')} />
          <Column
            header="Actions"
            body={(d: IndexedDocument) => (
              <Button
                type="button"
                icon="pi pi-trash"
                severity="danger"
                text
                rounded
                aria-label={`Remove ${d.fileName}`}
                disabled={busy}
                onClick={() => confirmRemove(d)}
              />
            )}
          />
        </DataTable>
      )}
    </>
  )
}
