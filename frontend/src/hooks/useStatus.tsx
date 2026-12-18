// Shared index status (documents, chunks, embedding model). Angular equivalent: a root-provided service.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getStatus } from '../services/ragService'
import type { StatusResponse } from '../types/api'
import { describeError } from '../utils/errors'

interface StatusContextValue {
  status: StatusResponse | null
  statusError: string | null
  refreshStatus: () => Promise<void>
}

const StatusContext = createContext<StatusContextValue | null>(null)

export function StatusProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<StatusResponse | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)

  const refreshStatus = useCallback(async () => {
    try {
      setStatus(await getStatus())
      setStatusError(null)
    } catch (e) {
      setStatusError(describeError(e))
    }
  }, [])

  useEffect(() => {
    void refreshStatus()
  }, [refreshStatus])

  const value = useMemo(() => ({ status, statusError, refreshStatus }), [status, statusError, refreshStatus])
  return <StatusContext.Provider value={value}>{children}</StatusContext.Provider>
}

export function useStatus(): StatusContextValue {
  const ctx = useContext(StatusContext)
  if (!ctx) throw new Error('useStatus must be used inside <StatusProvider>')
  return ctx
}
