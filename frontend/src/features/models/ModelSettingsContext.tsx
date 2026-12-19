// In-memory selection shared by Settings and Chat. Survives in-app navigation, not a page refresh.
import { createContext, useContext, type ReactNode } from 'react'
import { useModelSettingsState } from './hooks/useModelSettingsState'

export type { ModelSelection } from './hooks/useModelSettingsState'

type ModelSettingsValue = ReturnType<typeof useModelSettingsState>

const ModelSettingsContext = createContext<ModelSettingsValue | null>(null)

export function ModelSettingsProvider({ children }: { children: ReactNode }) {
  const value = useModelSettingsState()
  return <ModelSettingsContext.Provider value={value}>{children}</ModelSettingsContext.Provider>
}

export function useModelSettings(): ModelSettingsValue {
  const ctx = useContext(ModelSettingsContext)
  if (!ctx) throw new Error('useModelSettings must be used inside <ModelSettingsProvider>')
  return ctx
}
