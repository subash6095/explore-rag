import { Callout } from '../components/Callout'
import { CodeBlock } from '../components/CodeBlock'
import { NotesSection } from '../components/NotesSection'
import { RichText } from '../components/RichText'

const APPLICATION_YML = `server:
  port: 8080                       # Web UI & REST API run at http://localhost:8080

spring:
  servlet:
    multipart:
      max-file-size: 25MB          # Max single PDF size allowed (Spring default is only 1MB!)
      max-request-size: 25MB

rag:
  ollama:
    base-url: http://localhost:11434  # Default Ollama local server address
    temperature: 0.2                  # Low temperature = factual, focused answers (less creative)
  # The chat model and provider are chosen per request from the UI.
  # The embedding model (all-MiniLM-L6-v2) is fixed in code so the index always matches it.
  chunking:
    max-segment-size: 1000            # Max characters per chunk
    max-overlap-size: 100             # Overlapping characters between consecutive chunks
  retrieval:
    max-results: 3                    # Top-K chunks to retrieve (3 best matches)
    min-score: 0.5                    # Minimum relevance (0.0 to 1.0) to accept a chunk. Note: the store reports (cosine + 1) / 2, so 0.5 is cosine 0`

export function Configuration() {
  return (
    <NotesSection
      id="properties"
      title={
        <>
          6. Configuration (<code>application.yml</code>) Explained
        </>
      }
    >
      <CodeBlock code={APPLICATION_YML} label="application.yml" />
      <Callout kind="tip">
        <RichText text="**Tuning Tip:** Do not guess `min-score`. Scores depend on the embedding model, and 0.5 already means cosine 0. Measure hit rate on a set of known questions, then pick the value (an evaluation step is planned for this project). Increasing `max-results` is the safer first change." />
      </Callout>
    </NotesSection>
  )
}
