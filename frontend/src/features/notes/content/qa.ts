/**
 * Interview flashcards. To add one, append an entry.
 * Answer markup (rendered by RichText, never as HTML): **bold**, *italic*, `code`, newline = line break.
 */
export interface QaItem {
  question: string
  answer: string
}

export const QA: QaItem[] = [
  {
    question: 'Q1: Why not just paste the entire PDF into the LLM prompt instead of using RAG?',
    answer:
      '1) **Cost & Latency:** Sending 200 pages on every question is very slow and expensive.\n' +
      '2) **Context Window & "Lost in the Middle":** LLMs struggle to accurately recall details buried in massive prompts.\n' +
      '3) **Scalability:** RAG scales to thousands of PDFs because you only send the top 3–5 relevant chunks.',
  },
  {
    question: 'Q2: Why do we use chunk overlap (e.g., 1000 chars with 100 overlap)?',
    answer:
      'If a key sentence or answer sits right on a boundary between Chunk 1 and Chunk 2, splitting without overlap cuts the meaning in half. A 10% overlap preserves context across boundaries so retrieval still matches the full idea.',
  },
  {
    question: 'Q3: What happens if chunk size is too small vs. too large?',
    answer:
      '**Too small (e.g. 100 chars):** Chunks lack context, and you generate way too many embeddings (slow ingestion).\n' +
      '**Too large (e.g. 5000 chars):** Embeddings become "diluted" (averaging too many topics), reducing search precision, and you waste LLM context window. 500–1000 chars is a sweet spot.',
  },
  {
    question: 'Q4: Why did you batch embeddings (25 at a time) in RagService?',
    answer:
      'Sending all chunks of a large PDF in one HTTP request to Ollama caused an OkHttp client timeout. Batching in groups of 25 keeps each request fast, prevents timeouts, and enables live progress reporting to the UI.',
  },
  {
    question: 'Q5: How do you prevent the LLM from hallucinating answers not in the PDF?',
    answer:
      'Three defenses: 1) Set a `min-score` threshold (e.g., `0.5`) and return a fallback message if no chunks match; 2) Use a low `temperature` (`0.2`) for deterministic output; 3) Use strict prompt instructions telling the model to answer *only* from the provided context.',
  },
  {
    question: 'Q6: What is the limitation of InMemoryEmbeddingStore, and how would you scale this to production?',
    answer:
      "`InMemoryEmbeddingStore` keeps vectors in JVM RAM, so data is lost on restart and doesn't scale across multiple server instances. For production, I would swap the `EmbeddingStore` bean in `RagConfig` to **PostgreSQL + pgvector** or **Qdrant**—without changing any business logic in `RagService`.",
  },
  {
    question: 'Q7: Why do you need two different models (the embedding model and the chat model)?',
    answer:
      'The embedding model (here all-MiniLM-L6-v2) is an **encoder/embedding model** specialized in converting text into semantic vectors for fast similarity search. The chat model (for example llama3.2 or Claude) is a **generative chat model** specialized in reading context and writing human-readable answers.',
  },
  {
    question: 'Q8: Why can the user pick the chat model per request, but the embedding model is fixed?',
    answer:
      'Chat models are stateless: each request just sends a prompt, so any model can answer any question. Embeddings are different. Every chunk in the index was turned into a vector by one specific model, and a query vector is only comparable to vectors from the **same** model (different dimensions and different vector spaces). Switching embedding model means re-embedding every document. So the app fixes one embedding model (all-MiniLM-L6-v2, in-process) and keeps the index valid. It also means Claude, which has no embedding API, works without a second provider.',
  },
  {
    question: 'Q9: How would you add another LLM provider such as OpenAI?',
    answer:
      "Implement the `ChatModelProvider` interface in one new class (provider id, label, whether it needs a key, how to list models, how to build a `ChatModel`) and register it as a Spring bean. The registry, the controllers, the API contract and the UI dropdown pick it up without changes. This is the strategy pattern behind LangChain4j's own `ChatModel` abstraction.",
  },
  {
    question: 'Q10: Is it safe to let users type an API key into the browser?',
    answer:
      'It is a tradeoff. The key passes through page JavaScript, so a cross-site scripting bug would expose it. Mitigations used here: the key lives only in React state (not localStorage, cookies or URLs), it is sent only in the `X-Provider-Api-Key` header over the connection to the backend, the backend never stores or logs it (tests assert it is absent from responses and logs), and the model cache is keyed by a hash of the key. All text from the server is rendered as plain text, which closes the usual XSS route. Without HTTPS the key would travel in clear text, so a deployed version must use HTTPS. The safer alternative is keeping keys in server environment variables, at the cost of being less flexible for a demo.',
  },
]
