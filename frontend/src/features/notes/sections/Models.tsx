import { Card } from 'primereact/card'
import { Callout } from '../components/Callout'
import { NotesSection } from '../components/NotesSection'
import { RichText } from '../components/RichText'

const CHAT_MODELS = [
  '`llama3.2` (3B, ~2 GB) — Fast, great default for 8–16 GB laptops.',
  '`qwen2.5` / `qwen3.5:4b` — Very strong reasoning & instruction following.',
  '`mistral` (7B, ~4.1 GB) — Strong quality if you have 16+ GB RAM.',
  "`gemma2` / `gemma3` — Google's open-weights models.",
]

const EMBEDDING_MODELS = [
  '`nomic-embed-text` (~274 MB) — Fast, 768-dim, long context (8192 tokens). A natural upgrade from MiniLM.',
  '`mxbai-embed-large` (~670 MB) — Higher accuracy for English, slightly slower.',
  '`bge-m3` (~1.2 GB) — Best if your PDFs have **multiple languages**.',
  '*In-JVM:* `AllMiniLmL6V2EmbeddingModel` (runs inside Java without Ollama). **Currently used**: 384 dimensions, English-focused, about 0.5 s to embed a page, and it works even when you only use Claude.',
  '*Cloud:* OpenAI `text-embedding-3-small`, Google `text-embedding-004`.',
]

function Items({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((t) => (
        <li key={t}>
          <RichText text={t} />
        </li>
      ))}
    </ul>
  )
}

export function Models() {
  return (
    <NotesSection id="models" title="8. Ollama, Chat Models & Embedding Models">
      <p>
        <strong>Ollama</strong> is a local model runner that exposes an HTTP API on <code>localhost:11434</code>. You
        need <strong>two different types of models</strong> for RAG:
      </p>
      <div className="grid-2">
        <Card title="A. Chat / Generation Models (Answer the Question)">
          <Items items={CHAT_MODELS} />
        </Card>
        <Card title="B. Embedding Models (Convert PDF & Question to Vectors)">
          <Items items={EMBEDDING_MODELS} />
        </Card>
      </div>
      <Callout kind="warn">
        <RichText text="**Golden Rule of Embeddings:** You MUST use the **exact same embedding model** to embed the user's question as you used to embed the PDF chunks. Mixing models produces meaningless vector comparisons!" />
      </Callout>
    </NotesSection>
  )
}
