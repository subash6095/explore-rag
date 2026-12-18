import { PrimeReactProvider } from 'primereact/api'
import type { ReactNode } from 'react'
import { ModelSettingsProvider } from '../features/models/ModelSettingsContext'
import { StatusProvider } from '../hooks/useStatus'
import { ToastProvider } from '../hooks/useToast'

/** Global providers, outermost first. Angular equivalent: app.config.ts `providers`. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PrimeReactProvider>
      <ToastProvider>
        <StatusProvider>
          <ModelSettingsProvider>{children}</ModelSettingsProvider>
        </StatusProvider>
      </ToastProvider>
    </PrimeReactProvider>
  )
}
