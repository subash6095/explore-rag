import { Card } from 'primereact/card'
import { Tag } from 'primereact/tag'

const BADGES = [
  'Java 21',
  'Spring Boot 3.5.16',
  'LangChain4j 1.25.0',
  'Chat: Ollama or Claude',
  'Embeddings: all-MiniLM-L6-v2 (in-process)',
  'React + TypeScript',
  'Apache PDFBox',
]

export function NotesHero() {
  return (
    <Card className="notes-hero">
      <h1 className="page-title">Local RAG Document Assistant — Master Notes</h1>
      <p>
        A quick-recall reference & interview preparation guide for your{' '}
        <strong>Spring Boot + LangChain4j + Ollama</strong> RAG project.
      </p>
      <div className="row wrap">
        {BADGES.map((b) => (
          <Tag key={b} value={b} severity="info" rounded />
        ))}
      </div>
    </Card>
  )
}
