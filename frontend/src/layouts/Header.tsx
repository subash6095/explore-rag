import { Button } from 'primereact/button'
import { Link } from 'react-router'
import { useTheme } from '../hooks/useTheme'

interface Props {
  onToggleMenu: () => void
}

export function Header({ onToggleMenu }: Props) {
  const { theme, toggleTheme } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <header className="app-header">
      <Button
        type="button"
        icon="pi pi-bars"
        text
        rounded
        aria-label="Toggle menu"
        onClick={onToggleMenu}
      />
      <Link to="/" className="brand">
        <i className="pi pi-database" aria-hidden="true" />
        <span>RAG Document Assistant</span>
      </Link>
      <span className="spacer" />
      <Button
        type="button"
        icon={theme === 'dark' ? 'pi pi-sun' : 'pi pi-moon'}
        text
        rounded
        aria-label={`Switch to ${next} theme`}
        tooltip={`Switch to ${next} theme`}
        tooltipOptions={{ position: 'bottom' }}
        onClick={toggleTheme}
      />
    </header>
  )
}
