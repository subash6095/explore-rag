import { ConfirmDialog } from 'primereact/confirmdialog'
import { Tag } from 'primereact/tag'
import { PageHeader } from '../../components/PageHeader'
import { useStatus } from '../../hooks/useStatus'
import { DocumentsTable } from './components/DocumentsTable'
import { UploadCard } from './components/UploadCard'

export default function DocumentsPage() {
  const { status } = useStatus()
  return (
    <>
      <PageHeader
        title="Documents"
        icon="pi-file-pdf"
        subtitle="Upload PDFs and manage what the assistant can search."
        actions={
          <span>
            Embedding model (fixed): <Tag value={status?.embeddingModel ?? '-'} severity="secondary" />
          </span>
        }
      />
      <div className="stack">
        <UploadCard />
        <DocumentsTable />
      </div>
      <ConfirmDialog />
    </>
  )
}
