import type { ModelsResponse, ProvidersResponse } from '../types/api'
import { request } from './httpClient'

export const getProviders = () => request<ProvidersResponse>('/api/providers')

export const getModels = (providerId: string, apiKey?: string) =>
  request<ModelsResponse>(`/api/providers/${encodeURIComponent(providerId)}/models`, {}, apiKey)
