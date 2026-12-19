# RAG Document Assistant

**Upload a PDF, then ask questions about it in plain English. The AI answers using only what is in your document, and shows you the exact passages it used.**

Built with **Java 21**, **Spring Boot**, **LangChain4j**, **PostgreSQL (pgvector)** and **React**.

---

## What is this project?

Normal AI chatbots (ChatGPT, Claude, etc.) answer from what they learned during training. They know nothing about *your* files, and when they don't know something they sometimes make up an answer.

This project fixes that with a technique called **RAG (Retrieval-Augmented Generation)**:

> Instead of asking the AI to answer from memory, we first **find the relevant parts of your document**, then hand those parts to the AI and say: *"Answer using only this."*

### Example

1. You upload `employee-handbook.pdf`.
2. You ask: *"How many vacation days do new employees get?"*
3. The app finds the 3 most relevant paragraphs in the handbook.
4. The AI reads only those paragraphs and answers: *"New employees get 20 days…"*
5. The screen shows the answer **and** the source paragraphs with similarity scores, so you can check it.

If the document does not contain the answer, the AI is told to say so instead of guessing.

---

## What can you do in the app?

| Page | What it does |
| :--- | :--- |
| **Documents** | Upload PDFs, see which ones are indexed and how many chunks each has, delete one or clear everything. |
| **Chat** | Ask a question. Get the answer plus the source chunks and their similarity scores. |
| **Model settings** | Pick which AI answers: a **local model through Ollama** (free, private, runs on your machine) or **Claude** (needs an Anthropic API key). |
| **Interview notes** | Built-in study notes explaining RAG concepts, the design of this project and common interview questions. |

---

## How it works (the 2 phases)

### Phase 1: Indexing (when you upload a PDF)

```text
 PDF file
   │  1. Parse     Apache PDFBox pulls the text out of the PDF
   ▼
 Raw text
   │  2. Chunk     Split into ~1000-character pieces (100 chars overlap
   ▼               so a sentence cut in half is still found)
 Chunks
   │  3. Embed     all-MiniLM-L6-v2 turns each chunk into a list of numbers
   ▼               (a "vector") that captures its meaning
 Vectors  ───►  4. Store in PostgreSQL with the pgvector extension
```

### Phase 2: Asking (when you type a question)

```text
 Your question
   │  1. Embed     Turn the question into a vector with the same model
   ▼
 Question vector
   │  2. Search    pgvector finds the 3 chunks whose meaning is closest
   ▼               (ignoring anything below a 0.5 similarity score)
 Top chunks
   │  3. Prompt    "Answer ONLY from this context: ... Question: ..."
   ▼
 Chat model (Ollama or Claude, chosen in the UI)
   │
   ▼
 Answer + the source chunks it was based on
```

**Why vectors?** Two pieces of text that *mean* the same thing end up with vectors that are close together, even if they share no words. That lets the app find "annual leave policy" when you ask about "vacation days".

---

## Key design points

- **Embeddings run inside the app.** No separate embedding server and no API key needed for indexing.
- **You choose the chat model per question.** Local Ollama or Claude, switchable in the UI.
- **Your API key is never stored.** It lives in browser memory only, is sent in the `X-Provider-Api-Key` header, and the server neither saves nor logs it.
- **Grounded answers.** The prompt forbids the model from inventing facts outside the retrieved context.
- **Transparent.** Every answer shows its sources and similarity scores.
- **Testable.** Backend tests use fake models, so they run without Ollama or an API key (H2 stands in for PostgreSQL in tests).

---

## Tech stack

| Layer | Technology |
| :--- | :--- |
| Backend | Java 21, Spring Boot 3.5 |
| AI orchestration | LangChain4j 1.25 |
| PDF parsing | Apache PDFBox |
| Embeddings | all-MiniLM-L6-v2 (ONNX, in-process) |
| Vector database | PostgreSQL 16 + pgvector |
| Chat models | Ollama (local) or Anthropic Claude |
| Frontend | React + TypeScript + PrimeReact (Vite) |
| Packaging | Maven (builds the UI into the jar), Docker + Docker Compose |

---

## Project layout

```text
explore-rag/
├── src/main/java/com/portfolio/rag/
│   ├── controller/   REST endpoints (RagController, ProviderController)
│   ├── service/      DocumentIngestionService  → parse, chunk, embed, store
│   │                 RetrievalService          → find the most similar chunks
│   │                 AnswerGenerator           → build the prompt, call the model
│   │                 RagService / DocumentRegistry → tie it together, track documents
│   ├── provider/     Ollama and Anthropic chat models behind one interface
│   └── config/       Spring beans (embedding model, vector store)
├── src/main/resources/   application.yml, schema.sql
├── frontend/             React app (pages: documents, chat, model settings, notes)
├── docs/api-contract.md  Full API specification
├── Dockerfile            Builds the app image
└── docker-compose.yml    Runs the app + PostgreSQL/pgvector together
```

---

## Getting started

### Prerequisites

1. **Java 21** (for running without Docker). Node.js is downloaded automatically by Maven.
2. **PostgreSQL with pgvector**, easiest through Docker.
3. **A chat model**, either or both:
   - **Local:** install [Ollama](https://ollama.com), then run `ollama pull llama3.2`.
   - **Claude:** an Anthropic API key, entered in the UI.

### Option A: Docker (app and database together)

```bash
docker compose up --build
```

Open **http://localhost:8080**. The container reaches Ollama on your host machine at `host.docker.internal:11434`.

### Option B: Run locally

```bash
docker compose up -d postgres      # start only the database
./mvnw package                     # builds the UI and the backend into one jar
java -jar target/rag-spring-boot-1.0.0.jar
```

Open **http://localhost:8080**.

### Option C: Development with UI hot reload

```bash
docker compose up -d postgres
./mvnw spring-boot:run             # backend on :8080

# in a second terminal
cd frontend
npm install
npm run dev                        # open the address Vite prints
```

Add `-DskipUi` to any Maven command to skip building the UI.

---

## Configuration

Defaults live in [src/main/resources/application.yml](src/main/resources/application.yml). The common ones:

| Setting | Default | Meaning |
| :--- | :--- | :--- |
| `DB_URL` / `DB_USER` / `DB_PASSWORD` | `localhost:5432/rag`, `rag`, `rag` | Database connection |
| `rag.chunking.max-segment-size` | `1000` | Characters per chunk |
| `rag.chunking.max-overlap-size` | `100` | Overlap between chunks |
| `rag.retrieval.max-results` | `3` | How many chunks are sent to the AI |
| `rag.retrieval.min-score` | `0.5` | Minimum similarity to count as relevant |
| `rag.ollama.base-url` | `http://localhost:11434` | Where Ollama is running |

---

## REST API

Swagger UI is included while the app runs. The full specification is in [docs/api-contract.md](docs/api-contract.md).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/rag/ingest` | Upload a PDF (`multipart/form-data`, field `file`) to chunk and index it |
| `GET` | `/api/providers` | List chat providers (`ollama`, `anthropic`) |
| `GET` | `/api/providers/{id}/models` | List models for a provider (header `X-Provider-Api-Key` for keyed providers) |
| `POST` | `/api/rag/query` | Ask a question: `{ "question": "...", "chat": { "provider": "...", "model": "..." } }`. Returns the answer and source chunks |
| `GET` | `/api/rag/status` | Indexed documents, total chunk count, embedding model, ingest progress |
| `DELETE` | `/api/rag/documents/{id}` | Remove one document and its chunks |
| `DELETE` | `/api/rag/clear` | Remove all indexed chunks |

---

## Tests

```bash
./mvnw test       # backend tests only (fast, no Ollama or API key needed)
./mvnw verify     # also builds and tests the UI (downloads Node the first time)
```

UI tests run with `npm test` inside `frontend/`.

---

## Privacy

- Uploaded text is stored **unencrypted** in your PostgreSQL database and shown in full in the "Retrieved chunks" panel.
- With the **Claude** provider, the retrieved chunks and your question are sent to Anthropic. With **Ollama**, nothing leaves your machine.
- Don't index documents with personal data (medical, financial, IDs) if you plan to share screenshots or demos. Use sample PDFs, and clear them with the Documents page or `DELETE /api/rag/clear`.

---

## Limitations

- **PDF only**, up to 25 MB per file.
- **Text-based PDFs only.** Scanned images are not read (there is no OCR).
- Answer quality depends on the chat model you choose; small local models are weaker than Claude.
