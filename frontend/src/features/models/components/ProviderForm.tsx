import { Button } from 'primereact/button'
import { Dropdown } from 'primereact/dropdown'
import { Password } from 'primereact/password'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { useModelSettings } from '../ModelSettingsContext'

export function ProviderForm() {
  const s = useModelSettings()
  const { provider } = s

  return (
    <form className="stack" onSubmit={(e) => e.preventDefault()} aria-label="Chat model settings">
      <ErrorMessage text={s.providersError} />

      <div className="field">
        <label htmlFor="provider">Provider</label>
        <Dropdown
          inputId="provider"
          value={s.providerId}
          options={s.providers}
          optionLabel="label"
          optionValue="id"
          placeholder="Select a provider..."
          showClear
          onChange={(e) => s.selectProvider(e.value ?? '')}
          className="w-full"
        />
      </div>

      {provider?.requiresApiKey && (
        <div className="field">
          <label htmlFor="api-key">API key</label>
          <Password
            inputId="api-key"
            value={s.apiKey}
            onChange={(e) => s.setApiKey(e.target.value)}
            feedback={false}
            toggleMask
            autoComplete="off"
            spellCheck={false}
            placeholder="Kept in this tab's memory only"
            className="w-full"
            inputClassName="w-full"
          />
          <small className="text-muted">Sent only in the X-Provider-Api-Key header. Never stored.</small>
        </div>
      )}

      {provider && (
        <div className="field">
          <div className="row between">
            <label htmlFor="model">Model</label>
            <Button
              type="button"
              label="Load models"
              icon="pi pi-refresh"
              size="small"
              loading={s.loading}
              onClick={s.reloadModels}
              disabled={s.loading || (provider.requiresApiKey && !s.apiKey)}
            />
          </div>
          <Dropdown
            inputId="model"
            value={s.model}
            options={s.models}
            optionLabel="displayName"
            optionValue="id"
            placeholder={s.models.length === 0 ? 'No models loaded' : 'Select a model...'}
            disabled={s.models.length === 0}
            onChange={(e) => s.setModel(e.value ?? '')}
            className="w-full"
          />
        </div>
      )}

      <ErrorMessage text={s.error} />
    </form>
  )
}
