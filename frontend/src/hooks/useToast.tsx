import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from 'react'
import { Toast } from 'primereact/toast'

type Severity = 'success' | 'info' | 'warn' | 'error'
interface ToastApi {
  show: (severity: Severity, summary: string, detail?: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const ref = useRef<Toast>(null)
  const show = useCallback<ToastApi['show']>((severity, summary, detail) => {
    ref.current?.show({ severity, summary, detail, life: 4000 })
  }, [])
  const api = useMemo(() => ({ show }), [show])
  return (
    <ToastContext.Provider value={api}>
      <Toast ref={ref} position="top-right" />
      {children}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
