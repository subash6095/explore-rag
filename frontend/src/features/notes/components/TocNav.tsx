import { TOC } from '../content/toc'

interface Props {
  activeId: string
  onSelect: (id: string) => void
}

export function TocNav({ activeId, onSelect }: Props) {
  return (
    <nav className="toc" aria-label="Interview notes contents">
      <h2 className="toc-title">RAG Study Notes</h2>
      <ul className="plain-list">
        {TOC.map((t) => (
          <li key={t.id}>
            <a
              href="#/notes"
              className={t.id === activeId ? 'toc-link active' : 'toc-link'}
              aria-current={t.id === activeId ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault()
                onSelect(t.id)
              }}
            >
              {t.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
