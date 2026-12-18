import { Button } from 'primereact/button'
import { Message } from 'primereact/message'
import { useNavigate } from 'react-router'

interface Props {
  hasModel: boolean
  hasDocuments: boolean
}

/** Tells the user what is missing before they can ask, with shortcuts to fix it. */
export function NotReadyMessage({ hasModel, hasDocuments }: Props) {
  const navigate = useNavigate()
  if (hasModel && hasDocuments) return null
  return (
    <Message
      severity="info"
      className="w-full justify-content-start"
      content={
        <div className="stack">
          {!hasModel && <span>Choose a provider and model first.</span>}
          {!hasDocuments && <span>Upload at least one PDF first.</span>}
          <div className="row">
            {!hasModel && (
              <Button label="Model Settings" icon="pi pi-cog" size="small" onClick={() => navigate('/settings')} />
            )}
            {!hasDocuments && (
              <Button label="Documents" icon="pi pi-file-pdf" size="small" onClick={() => navigate('/documents')} />
            )}
          </div>
        </div>
      }
    />
  )
}
