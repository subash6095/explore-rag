import { NotesSection } from '../components/NotesSection'

export function DockerVsNative() {
  return (
    <NotesSection id="docker" title="10. Running Natively vs. Docker">
      <ul>
        <li>
          <strong>Native (Current):</strong> Fastest on Windows. Ollama directly accesses your GPU/CPU with zero VM
          overhead. Great for local development and learning.
        </li>
        <li>
          <strong>All-in-Docker:</strong> Runs Spring Boot + Vector DB + <code>ollama/ollama</code> in containers. Best
          for portability (<code>docker compose up</code>), but slower on Windows if GPU passthrough isn't enabled for
          WSL2.
        </li>
        <li>
          <strong>Hybrid (Best for Portfolio + Speed):</strong> Run{' '}
          <strong>
            Spring Boot + PostgreSQL (<code>pgvector</code>)
          </strong>{' '}
          in Docker, and keep <strong>Ollama</strong> native on Windows (connect via{' '}
          <code>http://host.docker.internal:11434</code>).
        </li>
      </ul>
    </NotesSection>
  )
}
