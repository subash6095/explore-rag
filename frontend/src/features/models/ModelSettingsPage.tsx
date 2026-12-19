import { Card } from 'primereact/card'
import { Tag } from 'primereact/tag'
import { PageHeader } from '../../components/PageHeader'
import { ProviderForm } from './components/ProviderForm'
import { useModelSettings } from './ModelSettingsContext'

export default function ModelSettingsPage() {
  const { selection } = useModelSettings()
  return (
    <>
      <PageHeader
        title="Model Settings"
        icon="pi-cog"
        subtitle="Choose the chat model that answers your questions. The embedding model is fixed on the server."
      />
      <Card title="Chat model" className="narrow">
        <ProviderForm />
        {selection && (
          <p className="mt-3">
            Selected: <Tag value={`${selection.provider.label} / ${selection.model}`} icon="pi pi-check" />
          </p>
        )}
      </Card>
    </>
  )
}
