# API Contract

Single source of truth for the backend (`src/**`) and the React frontend (`frontend/**`).
**Neither side may change this file.** If something is missing or wrong, stop and report it.

Base path: `/api`. All bodies are JSON unless stated. Every error response, from any endpoint, is:

```json
{ "error": "Human readable message" }
```

| Status | Meaning |
|---|---|
| 400 | Bad input: blank question, corrupt PDF, nothing indexed yet, missing model |
| 401 | Provider API key missing or rejected by the provider |
| 404 | Unknown document id or unknown provider id |
| 413 | Upload too large (limit 25 MB) |
| 503 | Model server or provider could not be reached |
| 500 | Anything else |

## Models and keys

- **Chat model** is chosen per request. Providers: `ollama` (local, no key) and `anthropic` (needs key).
- **Embedding model** is fixed on the server (in-process all-MiniLM-L6-v2). It is NOT selectable and is shown read-only.
- **API key** is typed in the UI, held in browser tab memory only, and sent in the header `X-Provider-Api-Key` on requests that need it. The backend must never store it, log it, or return it. Do not put keys in URLs or bodies.

## GET /api/providers

Static list of chat providers. No key needed.

```json
{
  "providers": [
    { "id": "ollama",    "label": "Ollama (local)",    "requiresApiKey": false },
    { "id": "anthropic", "label": "Anthropic (Claude)", "requiresApiKey": true }
  ]
}
```

## GET /api/providers/{id}/models

Header `X-Provider-Api-Key` required when the provider has `requiresApiKey: true`.
For `ollama`: models installed locally (Ollama `/api/tags`), excluding embedding-only models if detectable.
For `anthropic`: fetched live from Anthropic's models endpoint with the supplied key.

200:
```json
{ "models": [ { "id": "llama3.2", "displayName": "llama3.2" } ] }
```

Errors: 401 key missing or rejected, 404 unknown provider, 503 provider unreachable.

## POST /api/rag/ingest

`multipart/form-data`, field `file` (PDF). Header not needed.

200:
```json
{
  "documentId": "sha256 hex",
  "fileName": "report.pdf",
  "extractedCharacters": 12345,
  "chunkCount": 14,
  "durationMs": 820,
  "message": "Successfully indexed 14 chunks from report.pdf"
}
```
Uploading identical bytes again returns 200 with `chunkCount` of the existing document and a message starting with `Already indexed`.
Errors: 400 (corrupt or empty PDF), 413, 503.

## POST /api/rag/query

Header `X-Provider-Api-Key` required when the chosen provider needs a key.

Request:
```json
{
  "question": "What is the leave policy?",
  "chat": { "provider": "anthropic", "model": "claude-sonnet-5-5" }
}
```
`chat` is required. Unknown provider -> 404. Blank question, missing model, or nothing indexed -> 400.

200:
```json
{
  "question": "What is the leave policy?",
  "answer": "Employees get 20 days...",
  "retrievedChunks": [
    { "rank": 1, "score": 0.8123, "fileName": "hr.pdf", "text": "chunk text" }
  ],
  "durationMs": 2400,
  "chatProvider": "anthropic",
  "chatModel": "claude-sonnet-5-5"
}
```
`score` is the store's relevance score in 0..1 (rescaled cosine), not raw cosine. The UI labels it "Relevance".

## GET /api/rag/status

```json
{
  "indexedDocuments": [ { "id": "sha256 hex", "fileName": "hr.pdf", "chunkCount": 14 } ],
  "totalChunks": 14,
  "embeddingModel": "all-minilm-l6-v2",
  "ingestProgress": "Embedding chunks 25 / 120..."
}
```
`ingestProgress` is an empty string when idle. The UI polls this while uploading.
(`chatModel` is no longer part of status because chat is chosen per request.)

## DELETE /api/rag/documents/{id}

204 on success, 404 if unknown.

## DELETE /api/rag/clear

200: `{ "message": "Vector store cleared." }`

## Not in this contract

Streaming, page numbers, hybrid search, and evaluation come in later phases and will extend this file then.
