import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'primereact/resources/primereact.min.css'
import 'primeicons/primeicons.css'
import './styles/app.css'
import App from './app/App'

// The PrimeReact theme stylesheet (<link id="theme-link">) is swapped at runtime by hooks/useTheme.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
