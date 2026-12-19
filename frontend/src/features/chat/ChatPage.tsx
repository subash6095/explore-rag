import { Card } from 'primereact/card'
import { ProgressBar } from 'primereact/progressbar'
import { Tag } from 'primereact/tag'
import { ErrorMessage } from '../../components/ErrorMessage'
import { PageHeader } from '../../components/PageHeader'
import { useElapsedSeconds } from '../../hooks/useElapsedSeconds'
import { useStatus } from '../../hooks/useStatus'
import { useModelSettings } from '../models/ModelSettingsContext'
import { AnswerPanel } from './components/AnswerPanel'
import { NotReadyMessage } from './components/NotReadyMessage'
import { QuestionForm } from './components/QuestionForm'
import { useAsk } from './hooks/useAsk'

export default function ChatPage() {
  const { selection } = useModelSettings()
  const { status } = useStatus()
  const { asking, error, result, ask } = useAsk(selection)
  const elapsed = useElapsedSeconds(asking)

  const hasModel = selection !== null
  const hasDocuments = (status?.indexedDocuments.length ?? 0) > 0
  const modelTag = selection ? (
    <Tag value={`${selection.provider.label} / ${selection.model}`} icon="pi pi-microchip-ai" />
  ) : (
    <Tag severity="warning" value="No model selected" icon="pi pi-exclamation-triangle" />
  )

  return (
    <>
      <PageHeader
        title="Chat"
        icon="pi-comments"
        subtitle="Ask questions grounded in your documents."
        actions={modelTag}
      />
      <Card>
        {status && <NotReadyMessage hasModel={hasModel} hasDocuments={hasDocuments} />}
        <div className="mt-3">
          <QuestionForm disabled={!hasModel || !hasDocuments} asking={asking} onAsk={(q) => void ask(q)} />
        </div>
        <div role="status" aria-live="polite" className="mt-3">
          {asking && (
            <>
              <p className="text-muted">
                Searching documents and generating an answer... {elapsed}s
                {elapsed >= 15 && ' (local models can take a minute, please wait)'}
              </p>
              <ProgressBar mode="indeterminate" style={{ height: '6px' }} />
            </>
          )}
        </div>
        <ErrorMessage text={error} />
      </Card>
      {result && <AnswerPanel result={result} />}
    </>
  )
}
