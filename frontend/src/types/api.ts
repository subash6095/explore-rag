// Types mirror docs/api-contract.md exactly. Angular equivalent: model interfaces.

export interface Provider {
  id: string
  label: string
  requiresApiKey: boolean
}
export interface ProvidersResponse {
  providers: Provider[]
}
export interface ModelInfo {
  id: string
  displayName: string
}
export interface ModelsResponse {
  models: ModelInfo[]
}
export interface IngestResponse {
  documentId: string
  fileName: string
  extractedCharacters: number
  chunkCount: number
  durationMs: number
  message: string
}
export interface ChatSelection {
  provider: string
  model: string
}
export interface QueryRequest {
  question: string
  chat: ChatSelection
}
export interface RetrievedChunk {
  rank: number
  score: number
  fileName: string
  text: string
}
export interface QueryResponse {
  question: string
  answer: string
  retrievedChunks: RetrievedChunk[]
  durationMs: number
  chatProvider: string
  chatModel: string
}
export interface IndexedDocument {
  id: string
  fileName: string
  chunkCount: number
}
export interface StatusResponse {
  indexedDocuments: IndexedDocument[]
  totalChunks: number
  embeddingModel: string
  ingestProgress: string
}
export interface MessageResponse {
  message: string
}
export interface ErrorResponse {
  error: string
}
