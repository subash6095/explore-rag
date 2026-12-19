import { NotesSection } from '../components/NotesSection'

// Colours come from CSS variables (see app.css, .rag-diagram) so the diagram follows light/dark.
export function PipelineDiagram() {
  return (
    <NotesSection id="diagram" title="3. Full RAG Flow Diagram">
      <p>
        Every RAG system has <strong>two separate pipelines</strong>: <em>Ingestion (offline/upload)</em> and{' '}
        <em>Retrieval & Generation (query time)</em>.
      </p>
      <div className="diagram-box">
        <svg
          className="rag-diagram"
          viewBox="0 0 880 340"
          width="100%"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-labelledby="rag-diagram-title"
        >
          <title id="rag-diagram-title">
            RAG flow: ingestion pipeline (PDF upload, chunking, batch embeddings, vector store) and query pipeline
            (question embedding, similarity search, augmented prompt, LLM answer with sources)
          </title>
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" className="dg-arrow-head" />
            </marker>
          </defs>

          <text x="15" y="26" className="dg-label dg-green" fontSize="13" fontWeight="700">PHASE 1: INGESTION PIPELINE (POST /api/rag/ingest)</text>
          <text x="15" y="196" className="dg-label dg-sky" fontSize="13" fontWeight="700">PHASE 2: QUERY PIPELINE (POST /api/rag/query)</text>

          <rect x="15" y="45" width="135" height="62" rx="8" className="dg-box dg-stroke-green" />
          <text x="82" y="72" textAnchor="middle" className="dg-title" fontSize="12" fontWeight="600">1. PDF Upload</text>
          <text x="82" y="90" textAnchor="middle" className="dg-sub" fontSize="10">Apache PDFBox</text>

          <line x1="150" y1="76" x2="185" y2="76" className="dg-line" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="188" y="45" width="145" height="62" rx="8" className="dg-box dg-stroke-green" />
          <text x="260" y="72" textAnchor="middle" className="dg-title" fontSize="12" fontWeight="600">2. Text Chunking</text>
          <text x="260" y="90" textAnchor="middle" className="dg-sub" fontSize="10">1000 chars / 100 overlap</text>

          <line x1="333" y1="76" x2="368" y2="76" className="dg-line" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="371" y="45" width="165" height="62" rx="8" className="dg-box dg-stroke-green" />
          <text x="453" y="72" textAnchor="middle" className="dg-title" fontSize="12" fontWeight="600">3. Batch Embeddings</text>
          <text x="453" y="90" textAnchor="middle" className="dg-sub" fontSize="10">all-MiniLM-L6-v2 (25/batch)</text>

          <line x1="536" y1="76" x2="585" y2="76" className="dg-line" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="588" y="45" width="270" height="108" rx="10" className="dg-store" strokeWidth="2" />
          <text x="723" y="82" textAnchor="middle" className="dg-label dg-amber" fontSize="13" fontWeight="700">InMemoryEmbeddingStore</text>
          <text x="723" y="102" textAnchor="middle" className="dg-title" fontSize="11">(Vector Database in RAM)</text>
          <text x="723" y="122" textAnchor="middle" className="dg-sub" fontSize="10">Stores: Vector + TextSegment + file_name</text>

          <rect x="15" y="218" width="145" height="64" rx="8" className="dg-box dg-stroke-sky" />
          <text x="87" y="246" textAnchor="middle" className="dg-title" fontSize="12" fontWeight="600">4a. User Question</text>
          <text x="87" y="264" textAnchor="middle" className="dg-sub" fontSize="10">Embed via MiniLM</text>

          <line x1="160" y1="250" x2="195" y2="250" className="dg-line" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="198" y="218" width="165" height="64" rx="8" className="dg-box dg-stroke-sky" />
          <text x="280" y="246" textAnchor="middle" className="dg-title" fontSize="12" fontWeight="600">4b. Similarity Search</text>
          <text x="280" y="264" textAnchor="middle" className="dg-sub" fontSize="10">Top 3 chunks (score ≥ 0.5)</text>

          <path d="M 363 230 L 640 230 L 640 156" fill="none" className="dg-search" strokeWidth="1.8" strokeDasharray="5,4" markerEnd="url(#arrow)" />

          <line x1="363" y1="258" x2="405" y2="258" className="dg-line" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="408" y="218" width="195" height="64" rx="8" className="dg-box dg-stroke-indigo" />
          <text x="505" y="246" textAnchor="middle" className="dg-title" fontSize="12" fontWeight="600">5a. Augmented Prompt</text>
          <text x="505" y="264" textAnchor="middle" className="dg-sub" fontSize="10">System Rule + Context + Question</text>

          <line x1="603" y1="250" x2="640" y2="250" className="dg-line" strokeWidth="2" markerEnd="url(#arrow)" />

          <rect x="643" y="218" width="215" height="64" rx="8" className="dg-box dg-stroke-indigo" />
          <text x="750" y="246" textAnchor="middle" className="dg-title" fontSize="12" fontWeight="600">5b. Local LLM (Ollama)</text>
          <text x="750" y="264" textAnchor="middle" className="dg-sub" fontSize="10">chosen LLM → Answer + Sources</text>
        </svg>
      </div>
    </NotesSection>
  )
}
