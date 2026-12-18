import { NotesSection } from '../components/NotesSection'
import { NotesTable } from '../components/NotesTable'
import { CODEBASE_HEAD, CODEBASE_ROWS } from '../content/tables'

export function Codebase() {
  return (
    <NotesSection id="codebase" title="4. How Your Current Codebase Works">
      <p>
        Project root: <code>C:\Users\ADMIN\.gemini\antigravity\scratch\rag-spring-boot</code>
      </p>
      <NotesTable caption="Codebase map" head={CODEBASE_HEAD} rows={CODEBASE_ROWS} />
    </NotesSection>
  )
}
