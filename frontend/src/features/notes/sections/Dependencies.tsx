import { NotesSection } from '../components/NotesSection'
import { NotesTable } from '../components/NotesTable'
import { RichText } from '../components/RichText'
import { DEPENDENCY_HEAD, DEPENDENCY_ROWS } from '../content/tables'

const CURRENT_DEPENDENCIES = [
  '`spring-boot-starter-web` — Embedded Tomcat, REST controllers, multipart file upload, JSON, static HTML.',
  '`dev.langchain4j:langchain4j` — Core RAG abstractions (`Document`, `DocumentSplitters`, `InMemoryEmbeddingStore`, `EmbeddingSearchRequest`).',
  '`dev.langchain4j:langchain4j-ollama` — HTTP client for local chat models in Ollama.',
  '`dev.langchain4j:langchain4j-anthropic` — Claude chat models.',
  '`dev.langchain4j:langchain4j-embeddings-all-minilm-l6-v2` — the embedding model, running inside the JVM (ONNX).',
  '`dev.langchain4j:langchain4j-document-parser-apache-pdfbox` — Extracts text from PDFs.',
]

export function Dependencies() {
  return (
    <NotesSection id="dependencies" title="7. Dependencies Used & What Else You Can Explore">
      <h3>
        Current Dependencies (<code>pom.xml</code>)
      </h3>
      <ul>
        {CURRENT_DEPENDENCIES.map((d) => (
          <li key={d}>
            <RichText text={d} />
          </li>
        ))}
      </ul>
      <h3>What Else You Can Swap In (Upgrade Paths)</h3>
      <NotesTable caption="Upgrade paths" head={DEPENDENCY_HEAD} rows={DEPENDENCY_ROWS} />
    </NotesSection>
  )
}
