/** Table data for the notes sections. Cells use the RichText markup (see qa.ts); "\n" is a line break. */
export type TableRows = string[][]

export const HISTORY_HEAD = ['Era', 'What They Invented', 'Limitation That Pushed the Next Step']
export const HISTORY_ROWS: TableRows = [
  [
    '**1990s–2017**',
    '**Keyword Search (TF-IDF / BM25 / Elasticsearch)**',
    "Matched exact words only. Didn't understand synonyms/meaning and only returned a list of links—not a direct answer.",
  ],
  [
    '**2017–2019**',
    '**Transformers & BERT (Extractive QA)**',
    "Could highlight an exact answer span inside a short passage, but couldn't search millions of docs or write natural summaries.",
  ],
  [
    '**2019–2020**',
    '**Generative LLMs (GPT-2 / GPT-3)**',
    'Wrote fluent answers, but relied 100% on *parametric memory* (weights)—impossible to update without expensive retraining.',
  ],
  [
    '**2020**',
    '**RAG Paper (Lewis et al., Meta AI)**\n*"Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"*',
    '**The Breakthrough:** Combined *non-parametric memory* (searchable vector index) + *parametric memory* (generative LLM). Retrieve relevant chunks first, then generate a grounded answer!',
  ],
]

export const ALTERNATIVES_HEAD = ['Alternative Today', 'When to Use It Instead of RAG', 'Why RAG Is Still Needed']
export const ALTERNATIVES_ROWS: TableRows = [
  [
    '**Long-Context LLMs**\n(128K–2M tokens, e.g. Gemini, Claude)',
    'Analyzing 1–2 full documents at once (whole-book summary or cross-chapter comparison).',
    'Too slow and costly to re-send 500+ PDFs on every single user question.',
  ],
  [
    '**Fine-Tuning (LoRA / QLoRA)**',
    'Teaching *style, tone, domain jargon, or JSON format*.',
    'Bad for rapidly changing facts; best used *together* with RAG, not instead of it.',
  ],
  [
    '**CAG (Cache-Augmented Generation)**',
    "Small, static knowledge bases pre-loaded into the LLM's KV-cache for ultra-low latency.",
    "Doesn't scale when documents exceed the model's context window or change frequently.",
  ],
  [
    '**Tool Calling / Text-to-SQL**',
    'Structured live data (e.g., *"How many orders did user #42 place today?"*).',
    "SQL can't search unstructured prose inside PDFs, contracts, or manuals.",
  ],
]

export const CONCEPTS_HEAD = ['Concept', 'Plain-English Meaning', 'Why It Matters']
export const CONCEPTS_ROWS: TableRows = [
  [
    '**Document Parsing**',
    'Extracting raw text from a binary file (PDF, DOCX).',
    'LLMs and embedding models only understand plain text, not PDF layout bytes.',
  ],
  [
    '**Chunking**',
    'Splitting long text into smaller pieces (e.g., 1000 chars).',
    'Vector search works best on focused paragraphs, and LLMs have token/speed limits.',
  ],
  [
    '**Chunk Overlap**',
    'Repeating e.g. 100 chars between adjacent chunks.',
    'Prevents cutting a sentence or idea in half across a chunk boundary.',
  ],
  [
    '**Embeddings**',
    'Converting text into a list of numbers (a vector, e.g. 768 floats).',
    'Texts with similar *meaning* have vectors that point in similar directions—even if exact keywords differ.',
  ],
  [
    '**Vector Database**',
    'A store optimized for finding the "nearest" vectors (Cosine Similarity).',
    'Finds the top-K most relevant chunks for any question in milliseconds.',
  ],
  [
    '**Prompt Augmentation**',
    'Injecting retrieved chunks + strict instructions + user question into one prompt.',
    '**Grounds** the LLM so it answers from your PDF and avoids hallucinations.',
  ],
]

export const CODEBASE_HEAD = ['File', 'Responsibility', 'Key Classes / Methods']
export const CODEBASE_ROWS: TableRows = [
  ['`RagApplication.java`', 'Spring Boot entry point.', '`@SpringBootApplication`, `SpringApplication.run(...)`'],
  [
    '`RagConfig.java`',
    'Creates Spring Beans for AI models & vector store from `application.yml`.',
    '`embeddingModel()` (in-process ONNX all-MiniLM-L6-v2), `embeddingStore()` (`InMemoryEmbeddingStore`). Chat models are no longer beans: they are built per request.',
  ],
  [
    '`RagService.java`',
    'Core 5-step RAG business logic.',
    '`ingestPdf(file)`, `askQuestion(question, chat, apiKey)`, `getStatus()`, `deleteDocument(id)`, `clearAll()`',
  ],
  [
    '`RagController.java`',
    'Exposes REST endpoints for the UI / Postman.',
    '`POST /api/rag/ingest`, `POST /api/rag/query`, `GET /api/rag/status`, `DELETE /api/rag/documents/{id}`, `DELETE /api/rag/clear`',
  ],
  [
    '`RagDtos.java`',
    'Java 21 `record` DTOs for clean JSON request/response payloads.',
    '`IngestResponse`, `QueryRequest`, `SourceChunk`, `QueryResponse`, `StatusResponse`',
  ],
  [
    '`provider/` (`ChatModelProvider`, `OllamaProvider`, `AnthropicProvider`, `ChatModelRegistry`)',
    'One class per chat provider behind a common interface, plus a registry that builds and caches chat models per (provider, model, key).',
    'The cache key uses a hash of the API key, never the key itself. Adding OpenAI means adding one class.',
  ],
  [
    '`ProviderController.java`',
    'Lists providers and their models for the UI dropdowns.',
    '`GET /api/providers`, `GET /api/providers/{id}/models`',
  ],
  [
    '`ApiExceptionHandler.java`',
    'Maps every failure to `{"error": "..."}` with the right status.',
    '400 bad input, 401 bad or missing key, 404 unknown provider, 503 provider unreachable',
  ],
  [
    '`frontend/` (React + TypeScript + PrimeReact)',
    'The UI. Built by Maven at package time and served from the jar on `localhost:8080`.',
    '`src/services/` is the only folder that calls the backend. The API key lives in React state only.',
  ],
]

export const DEPENDENCY_HEAD = ['Layer', 'Current Choice', 'Alternatives to Explore']
export const DEPENDENCY_ROWS: TableRows = [
  ['**AI Framework**', 'LangChain4j', '**Spring AI** (`spring-ai-ollama-spring-boot-starter`)'],
  [
    '**File Parser**',
    'Apache PDFBox (PDF only)',
    '`langchain4j-document-parser-apache-tika` (PDF, DOCX, PPTX, HTML, TXT)',
  ],
  [
    '**Vector Database**',
    '`InMemoryEmbeddingStore` (RAM)',
    '`langchain4j-pgvector` (PostgreSQL), `langchain4j-qdrant`, `langchain4j-chroma`, `langchain4j-milvus`, `langchain4j-pinecone`',
  ],
  [
    '**Embeddings**',
    'In-JVM ONNX (`all-MiniLM-L6-v2`)',
    'Ollama (`nomic-embed-text`, `bge-m3`) or cloud (OpenAI / Gemini) for better quality',
  ],
]
