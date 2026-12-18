import { Link } from 'react-router'
import pkg from '../../package.json'
import { useStatus } from '../hooks/useStatus'

export function Footer() {
  const { status } = useStatus()
  return (
    <footer className="app-footer">
      <span>
        RAG Document Assistant v{pkg.version}
      </span>
      <span>
        Embedding model: <strong>{status?.embeddingModel ?? '-'}</strong>
      </span>
      <Link to="/notes">Interview notes</Link>
    </footer>
  )
}
