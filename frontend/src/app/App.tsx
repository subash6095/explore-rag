import { HashRouter } from 'react-router'
import { AppProviders } from './AppProviders'
import { AppRoutes } from './routes'

// Hash routing (/#/documents) needs no backend fallback routes.
export default function App() {
  return (
    <HashRouter>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </HashRouter>
  )
}
