# RAG Document Assistant (Spring Boot + LangChain4j + React)

A **Retrieval-Augmented Generation (RAG)** application built with **Java 21**, **Spring Boot**, **LangChain4j** and **React**. Choose a local model (Ollama) or Claude for answers. Upload any PDF document, index its contents into a vector store, and ask natural-language questions—with full visibility into the retrieved context chunks and similarity scores.

---

## Architecture & RAG Pipeline

```text
[PDF Upload]
     │
     ▼  1. Document Parsing (Apache PDFBox)
[Raw Text]
     │
     ▼  2. Text Chunking (Recursive splitter: 1000 chars, 100 overlap)
[Text Segments]
     │
     ▼  3. Embedding Generation (in-process all-MiniLM-L6-v2)
[Vector Embeddings] ──► [In-Memory Vector Store]
                               ▲
[User Question] ──► [Embed] ───┘  4. Similarity Search (Top-K chunks)
                               │
                               ▼
            [Context + Question Prompt] ──► [LLM chosen in the UI: Ollama or Claude] ──► [Answer + Sources]
```

### How Each Step Works
1. **PDF Extraction (`ApachePdfBoxDocumentParser`):** Extracts raw text from uploaded PDFs and attaches filename metadata.
2. **Chunking (`DocumentSplitters.recursive`):** Splits text into 1000-character segments with a 100-character overlap so context isn't lost across chunk boundaries.
3. **Embeddings (`AllMiniLmL6V2EmbeddingModel`):** Converts each chunk into a dense vector in-process (ONNX, no server) and stores it in PostgreSQL via `PgVectorEmbeddingStore` (start the database with `docker compose up -d`).
4. **Retrieval (`EmbeddingSearchRequest`):** Converts the user's question into an embedding and retrieves the top 3 most similar chunks above the minimum similarity threshold.
5. **Generation (`ChatModel` from the provider registry):** Injects the retrieved chunks into a grounded prompt and sends it to the chat model you picked (Ollama or Claude) to generate an answer strictly from the document context.

---

## Tech Stack
* **Backend:** Java 21, Spring Boot 3.5.16
* **AI Orchestration:** LangChain4j 1.25.0
* **PDF Parsing:** Apache PDFBox (via `langchain4j-document-parser-apache-pdfbox`)
* **Chat models:** chosen per request: Ollama (local) or Anthropic Claude (API key). **Embeddings:** all-MiniLM-L6-v2 (in-process)
* **Frontend:** React + TypeScript + Tailwind (Vite), in `frontend/`, served by Spring Boot at `http://localhost:8080`

---

## Prerequisites & Setup

1. **Java 21** (e.g., Eclipse Temurin JDK 21). Node.js is downloaded automatically by Maven for the UI build.
2. **A chat model**, either or both:
   - **Local:** install [Ollama](https://ollama.com), start it, and run `ollama pull llama3.2`.
   - **Claude:** an Anthropic API key. You type it into the UI. It stays in browser memory, is sent only in the `X-Provider-Api-Key` header, and the server never stores or logs it.

No embedding model needs installing: embeddings run inside the app (all-MiniLM-L6-v2).

## Running the Project

**Everything in one jar (demo):**

```bash
./mvnw package
java -jar target/rag-spring-boot-1.0.0.jar
```

Open **http://localhost:8080**.

**Development (UI hot reload):** run the backend with `./mvnw spring-boot:run`, then in another terminal:

```bash
cd frontend
npm install
npm run dev
```

and open the address Vite prints (it forwards `/api` to port 8080).

To build without the UI, add `-DskipUi` (for example `./mvnw verify -DskipUi`).

---

## Tests

```bash
./mvnw test            # backend tests only, fast
./mvnw verify          # also builds and tests the UI (downloads Node the first time)
```

The backend tests use fake models, so they run without Ollama or an API key. The UI tests run with `npm test` in `frontend/` (also run by `./mvnw package`). The API is specified in [docs/api-contract.md](docs/api-contract.md).

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/rag/ingest` | Upload a PDF (`multipart/form-data`, field `file`) to chunk & index |
| `GET` | `/api/providers` | List chat providers (`ollama`, `anthropic`) |
| `GET` | `/api/providers/{id}/models` | List models for a provider (header `X-Provider-Api-Key` for keyed providers) |
| `POST` | `/api/rag/query` | Ask a question (`{ "question": "...", "chat": { "provider": "...", "model": "..." } }`, header `X-Provider-Api-Key` if needed) and get answer + source chunks |
| `GET` | `/api/rag/status` | View indexed documents, total chunk count, embedding model, ingest progress |
| `DELETE` | `/api/rag/documents/{id}` | Remove one document and its chunks |
| `DELETE` | `/api/rag/clear` | Clear all indexed chunks from the vector store |
