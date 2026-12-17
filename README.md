# Local RAG Document Assistant (Spring Boot + LangChain4j + Ollama)

A 100% local **Retrieval-Augmented Generation (RAG)** application built with **Java 21**, **Spring Boot**, **LangChain4j**, and **Ollama**. Upload any PDF document, index its contents into a vector store, and ask natural-language questions—with full visibility into the retrieved context chunks and similarity scores.

---

## Architecture & RAG Pipeline

```text
[PDF Upload]
     │
     ▼  1. Document Parsing (Apache PDFBox)
[Raw Text]
     │
     ▼  2. Text Chunking (Recursive splitter: 500 chars, 50 overlap)
[Text Segments]
     │
     ▼  3. Embedding Generation (Ollama: nomic-embed-text)
[Vector Embeddings] ──► [In-Memory Vector Store]
                               ▲
[User Question] ──► [Embed] ───┘  4. Similarity Search (Top-K chunks)
                               │
                               ▼
            [Context + Question Prompt] ──► [Local LLM (Ollama: llama3.2)] ──► [Answer + Sources]
```

### How Each Step Works
1. **PDF Extraction (`ApachePdfBoxDocumentParser`):** Extracts raw text from uploaded PDFs and attaches filename metadata.
2. **Chunking (`DocumentSplitters.recursive`):** Splits text into 500-character segments with a 50-character overlap so context isn't lost across chunk boundaries.
3. **Embeddings (`OllamaEmbeddingModel`):** Converts each chunk into a dense vector using `nomic-embed-text` and stores it in `InMemoryEmbeddingStore`.
4. **Retrieval (`EmbeddingSearchRequest`):** Converts the user's question into an embedding and retrieves the top 3 most similar chunks above the minimum similarity threshold.
5. **Generation (`OllamaChatModel`):** Injects the retrieved chunks into a grounded prompt and sends it to `llama3.2` to generate an answer strictly from the document context.

---

## Tech Stack
* **Backend:** Java 21, Spring Boot 3.4.1
* **AI Orchestration:** LangChain4j 0.36.2
* **PDF Parsing:** Apache PDFBox (via `langchain4j-document-parser-apache-pdfbox`)
* **Local LLM & Embeddings:** Ollama (`llama3.2` + `nomic-embed-text`)
* **Frontend:** Vanilla HTML/CSS/JS served at `http://localhost:8080`

---

## Prerequisites & Setup

1. **Install Java 21** (e.g., Eclipse Temurin JDK 21)
2. **Install & Start Ollama** ([ollama.com](https://ollama.com))
3. **Pull the required local models:**
   ```bash
   ollama pull llama3.2
   ollama pull nomic-embed-text
   ```

## Running the Project

```bash
./mvnw spring-boot:run
```

Then open **http://localhost:8080** in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/rag/ingest` | Upload a PDF (`multipart/form-data`, field `file`) to chunk & index |
| `POST` | `/api/rag/query` | Ask a question (`{ "question": "..." }`) and get answer + source chunks |
| `GET` | `/api/rag/status` | View indexed documents, total chunk count, and active models |
| `DELETE` | `/api/rag/clear` | Clear all indexed chunks from the vector store |
