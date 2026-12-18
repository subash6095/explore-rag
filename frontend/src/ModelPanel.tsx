import { useCallback, useEffect, useState } from 'react'
import * as api from './api'
import type { ModelInfo, Provider } from './api'
import { btnPrimary, card, inputCls } from './ui'

export interface ModelSelection {
  provider: Provider
  model: string
  apiKey: string
}

interface Props {
  providers: Provider[]
  providersError: string | null
  onChange: (sel: ModelSelection | null) => void
}

export default function ModelPanel({ providers, providersError, onChange }: Props) {
  const [providerId, setProviderId] = useState('')
  // The API key lives only in this component's state (tab memory).
  const [apiKey, setApiKey] = useState('')
  const [models, setModels] = useState<ModelInfo[]>([])
  const [model, setModel] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const provider = providers.find((p) => p.id === providerId)

  useEffect(() => {
    onChange(provider && model ? { provider, model, apiKey } : null)
  }, [provider, model, apiKey, onChange])

  const loadModels = useCallback(async (p: Provider, key: string) => {
    setLoading(true)
    setError(null)
    try {
      const r = await api.getModels(p.id, key)
      setModels(r.models)
      setModel(r.models[0]?.id ?? '')
      if (r.models.length === 0) setError('The provider returned no models.')
    } catch (e) {
      setModels([])
      setModel('')
      setError(api.describeError(e))
    } finally {
      setLoading(false)
    }
  }, [])

  function selectProvider(id: string) {
    setProviderId(id)
    setApiKey('')
    setModels([])
    setModel('')
    setError(null)
    const p = providers.find((x) => x.id === id)
    if (p && !p.requiresApiKey) void loadModels(p, '')
  }

  return (
    <section className={card} aria-labelledby="model-heading">
      <h2 id="model-heading" className="mb-4 text-base font-semibold">
        Chat model
      </h2>
      {providersError && (
        <p role="alert" className="mb-3 text-sm text-red-400">
          {providersError}
        </p>
      )}

      <label htmlFor="provider" className="mb-1 block text-sm text-slate-300">
        Provider
      </label>
      <select
        id="provider"
        className={inputCls}
        value={providerId}
        onChange={(e) => selectProvider(e.target.value)}
      >
        <option value="">Select a provider...</option>
        {providers.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>

      {provider?.requiresApiKey && (
        <div className="mt-3">
          <label htmlFor="api-key" className="mb-1 block text-sm text-slate-300">
            API key
          </label>
          <input
            id="api-key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            className={inputCls}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Kept in this tab's memory only"
          />
        </div>
      )}

      {provider && (
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="model" className="text-sm text-slate-300">
              Model
            </label>
            <button
              type="button"
              className={`${btnPrimary} !px-3 !py-1 !text-xs`}
              onClick={() => void loadModels(provider, apiKey)}
              disabled={loading || (provider.requiresApiKey && !apiKey)}
            >
              {loading ? 'Loading...' : 'Load models'}
            </button>
          </div>
          <select
            id="model"
            className={inputCls}
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={models.length === 0}
          >
            <option value="">{models.length === 0 ? 'No models loaded' : 'Select a model...'}</option>
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.displayName}
              </option>
            ))}
          </select>
        </div>
      )}

      <div role="status" aria-live="polite">
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
      </div>
    </section>
  )
}
