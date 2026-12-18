import { useCallback, useState } from 'react'
import { query } from '../../../services/ragService'
import type { QueryResponse } from '../../../types/api'
import { describeError } from '../../../utils/errors'
import type { ModelSelection } from '../../models/ModelSettingsContext'

export function useAsk(selection: ModelSelection | null) {
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<QueryResponse | null>(null)

  const ask = useCallback(
    async (question: string) => {
      if (!selection) return
      setAsking(true)
      setError(null)
      try {
        const r = await query(
          { question, chat: { provider: selection.provider.id, model: selection.model } },
          selection.provider.requiresApiKey ? selection.apiKey : undefined,
        )
        setResult(r)
      } catch (e) {
        setResult(null)
        setError(describeError(e))
      } finally {
        setAsking(false)
      }
    },
    [selection],
  )

  return { asking, error, result, ask }
}
