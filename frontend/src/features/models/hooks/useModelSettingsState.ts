import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getModels, getProviders } from '../../../services/providerService'
import type { ModelInfo, Provider } from '../../../types/api'
import { describeError } from '../../../utils/errors'

export interface ModelSelection {
  provider: Provider
  model: string
  apiKey: string
}

/**
 * All model-settings state. The API key lives only here (React memory): never in
 * localStorage, sessionStorage, cookies or URLs.
 */
export function useModelSettingsState() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [providersError, setProvidersError] = useState<string | null>(null)
  const [providerId, setProviderId] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [models, setModels] = useState<ModelInfo[]>([])
  const [model, setModel] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const latestLoad = useRef(0)

  useEffect(() => {
    getProviders()
      .then((r) => setProviders(r.providers))
      .catch((e) => setProvidersError(describeError(e)))
  }, [])

  const provider = providers.find((p) => p.id === providerId)

  const loadModels = useCallback(async (p: Provider, key: string) => {
    const id = ++latestLoad.current
    setLoading(true)
    setError(null)
    try {
      const r = await getModels(p.id, key)
      if (id !== latestLoad.current) return
      setModels(r.models)
      setModel(r.models[0]?.id ?? '')
      if (r.models.length === 0) setError('The provider returned no models.')
    } catch (e) {
      if (id !== latestLoad.current) return
      setModels([])
      setModel('')
      setError(describeError(e))
    } finally {
      if (id === latestLoad.current) setLoading(false)
    }
  }, [])

  const selectProvider = useCallback(
    (id: string) => {
      latestLoad.current++
      setProviderId(id)
      setApiKey('') // changing or clearing the provider always clears the key
      setModels([])
      setModel('')
      setError(null)
      setLoading(false)
      const p = providers.find((x) => x.id === id)
      if (p && !p.requiresApiKey) void loadModels(p, '')
    },
    [providers, loadModels],
  )

  const reloadModels = useCallback(() => {
    if (provider) void loadModels(provider, apiKey)
  }, [provider, apiKey, loadModels])

  const selection = useMemo<ModelSelection | null>(
    () => (provider && model ? { provider, model, apiKey } : null),
    [provider, model, apiKey],
  )

  return {
    providers, providersError, provider, providerId, apiKey, models, model, loading, error, selection,
    selectProvider, setApiKey, setModel, reloadModels,
  }
}
