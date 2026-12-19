/** Engineering feature cards (section 5). Same markup rules as qa.ts. */
export interface FeatureCard {
  title: string
  body: string
}

export const FEATURES: FeatureCard[] = [
  {
    title: '1. Batched Embeddings (Timeout Prevention)',
    body: 'Sending 500+ chunks from a large PDF in one HTTP call to Ollama caused an HTTP timeout. `RagService.ingestPdf()` splits chunks into batches of **25** (`chunks.subList(i, end)`), making large PDFs reliable.',
  },
  {
    title: '2. Live Progress Tracking',
    body: '`RagService` updates a `volatile String ingestProgress` field per batch. The UI polls `GET /api/rag/status` every 1.2s so users see *"Embedding chunks 75 / 320..."* instead of a frozen spinner.',
  },
  {
    title: '3. Interface-Based Decoupling',
    body: '`RagService` depends only on LangChain4j interfaces (`EmbeddingModel`, `EmbeddingStore<TextSegment>`, `ChatModel`)—never concrete Ollama classes. Swapping to OpenAI or pgvector requires zero changes to `RagService`.',
  },
  {
    title: '4. Grounded Prompt + Source Citations',
    body: 'The prompt explicitly instructs the LLM: *"Answer strictly based on the provided document context... Do not invent facts."* And the API returns `SourceChunk` with rank, similarity score, and exact text for transparency.',
  },
  {
    title: '5. Idempotent Ingestion',
    body: 'Each document is identified by the SHA-256 of its bytes, so uploading the same file twice adds nothing. Without this, duplicate chunks fill the top-K slots with the same text. *Limit:* a re-saved PDF has different bytes and counts as new.',
  },
  {
    title: '6. Rollback and Per-Document Delete',
    body: 'Every chunk carries a `document_id` in its metadata. If embedding fails halfway, those chunks are removed with a metadata filter, and `DELETE /api/rag/documents/{id}` uses the same filter. *Tradeoff:* ingest, delete and clear are `synchronized`, so they wait for a running ingest.',
  },
  {
    title: '7. Clear Error Responses',
    body: '`ApiExceptionHandler` returns 400 for bad input (such as a corrupt PDF) and 503 when the model server is down, always as `{"error": "..."}`.',
  },
  {
    title: '8. What `min-score` Really Means',
    body: 'The in-memory store reports `(cosine + 1) / 2`, not raw cosine. So `min-score: 0.5` means cosine ≥ 0 and filters out very little. *Interview point:* a threshold has to be tuned against evaluation data for each embedding model.',
  },
]
