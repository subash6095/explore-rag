package com.portfolio.rag.service;

import com.portfolio.rag.dto.RagDtos.DocumentInfo;
import com.portfolio.rag.dto.RagDtos.IngestResponse;
import com.portfolio.rag.dto.RagDtos.QueryResponse;
import com.portfolio.rag.dto.RagDtos.SourceChunk;
import com.portfolio.rag.dto.RagDtos.StatusResponse;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.DocumentParser;
import dev.langchain4j.data.document.DocumentSplitter;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.document.splitter.DocumentSplitters;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import com.portfolio.rag.dto.RagDtos.ChatSelection;
import com.portfolio.rag.provider.ChatModelRegistry;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingMatch;
import dev.langchain4j.store.embedding.EmbeddingSearchRequest;
import dev.langchain4j.store.embedding.EmbeddingStore;
import static dev.langchain4j.store.embedding.filter.MetadataFilterBuilder.metadataKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Implements the 5-step Retrieval-Augmented Generation (RAG) pipeline:
 * 1. Parse PDF into raw text
 * 2. Split text into overlapping chunks
 * 3. Embed chunks and store in vector store
 * 4. Embed user question and retrieve top-K similar chunks
 * 5. Augment prompt with retrieved context and generate answer via local LLM
 */
@Service
public class RagService {

    private final EmbeddingModel embeddingModel;
    private final ChatModelRegistry chatModels;
    private final EmbeddingStore<TextSegment> embeddingStore;

    private final int maxSegmentSize;
    private final int maxOverlapSize;
    private final int maxResults;
    private final double minScore;
    /** The embedding model is fixed (in-process ONNX), so there is nothing to re-index. */
    public static final String EMBEDDING_MODEL_NAME = "all-minilm-l6-v2";

    /** Keyed by SHA-256 of the file bytes, so the same PDF is never indexed twice. */
    private final Map<String, DocumentInfo> documents = new ConcurrentHashMap<>();
    private volatile String ingestProgress = "";

    public RagService(
            EmbeddingModel embeddingModel,
            ChatModelRegistry chatModels,
            EmbeddingStore<TextSegment> embeddingStore,
            @Value("${rag.chunking.max-segment-size:1000}") int maxSegmentSize,
            @Value("${rag.chunking.max-overlap-size:100}") int maxOverlapSize,
            @Value("${rag.retrieval.max-results:3}") int maxResults,
            @Value("${rag.retrieval.min-score:0.5}") double minScore
    ) {
        this.embeddingModel = embeddingModel;
        this.chatModels = chatModels;
        this.embeddingStore = embeddingStore;
        this.maxSegmentSize = maxSegmentSize;
        this.maxOverlapSize = maxOverlapSize;
        this.maxResults = maxResults;
        this.minScore = minScore;
    }

    /**
     * Ingestion Pipeline: PDF -> Text -> Chunks -> Embeddings -> Vector Store
     */
    public synchronized IngestResponse ingestPdf(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded PDF file is empty.");
        }

        long startTime = System.currentTimeMillis();
        String fileName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "uploaded.pdf";

        String documentId = sha256(file.getBytes());
        DocumentInfo existing = documents.get(documentId);
        if (existing != null) {
            return new IngestResponse(documentId, fileName, 0, existing.chunkCount(),
                    System.currentTimeMillis() - startTime,
                    "Already indexed as " + existing.fileName() + ", nothing added");
        }

        // Step 1: Extract text from PDF using Apache PDFBox
        DocumentParser pdfParser = new ApachePdfBoxDocumentParser();
        Document document;
        try (InputStream inputStream = file.getInputStream()) {
            document = pdfParser.parse(inputStream);
        } catch (RuntimeException e) {
            throw new IllegalArgumentException(
                    "Could not read text from " + fileName + ". Is it a valid, non-scanned PDF?", e);
        }
        document.metadata().put("file_name", fileName);
        document.metadata().put("document_id", documentId);

        String rawText = document.text();
        if (rawText == null || rawText.isBlank()) {
            throw new IllegalArgumentException("Could not extract any text from PDF: " + fileName);
        }

        // Step 2: Split document into overlapping chunks
        ingestProgress = "Splitting " + fileName + " into chunks...";
        DocumentSplitter splitter = DocumentSplitters.recursive(maxSegmentSize, maxOverlapSize);
        List<TextSegment> chunks = splitter.split(document);

        // Step 3: Convert chunks into vector embeddings in batches so large PDFs don't time out
        int batchSize = 25;
        int total = chunks.size();
        boolean completed = false;
        try {
            for (int i = 0; i < total; i += batchSize) {
                int end = Math.min(i + batchSize, total);
                List<TextSegment> batch = chunks.subList(i, end);
                ingestProgress = "Embedding chunks " + end + " / " + total + "...";
                List<Embedding> embeddings = embeddingModel.embedAll(batch).content();
                embeddingStore.addAll(embeddings, batch);
            }
            completed = true;
        } finally {
            ingestProgress = "";
            if (!completed) {
                // Don't leave a half-indexed document searchable
                removeChunks(documentId);
            }
        }

        documents.put(documentId, new DocumentInfo(documentId, fileName, chunks.size()));

        long durationMs = System.currentTimeMillis() - startTime;
        return new IngestResponse(
                documentId,
                fileName,
                rawText.length(),
                chunks.size(),
                durationMs,
                "Successfully indexed " + chunks.size() + " chunks from " + fileName
        );
    }

    /**
     * Query Pipeline: Question -> Embedding -> Similarity Search -> Augmented Prompt -> LLM Answer
     */
    public QueryResponse askQuestion(String question, ChatSelection chat, String apiKey) {
        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException("Question must not be blank.");
        }
        if (chat == null) {
            throw new IllegalArgumentException("The chat provider and model must be chosen.");
        }
        ChatModel chatModel = chatModels.get(chat.provider(), chat.model(), apiKey);
        if (documents.isEmpty()) {
            throw new IllegalArgumentException("No documents have been indexed yet. Please upload a PDF first.");
        }

        long startTime = System.currentTimeMillis();

        // Step 4: Convert user question into an embedding and find nearest chunks
        Embedding questionEmbedding = embeddingModel.embed(question).content();
        EmbeddingSearchRequest searchRequest = EmbeddingSearchRequest.builder()
                .queryEmbedding(questionEmbedding)
                .maxResults(maxResults)
                .minScore(minScore)
                .build();

        List<EmbeddingMatch<TextSegment>> matches = embeddingStore.search(searchRequest).matches();

        List<SourceChunk> retrievedChunks = new ArrayList<>();
        for (int i = 0; i < matches.size(); i++) {
            EmbeddingMatch<TextSegment> match = matches.get(i);
            String fileName = match.embedded().metadata().getString("file_name");
            retrievedChunks.add(new SourceChunk(
                    i + 1,
                    Math.round(match.score() * 10000.0) / 10000.0,
                    fileName != null ? fileName : "unknown",
                    match.embedded().text()
            ));
        }

        // Step 5: Combine retrieved context + question and send to local LLM
        String answer;
        if (retrievedChunks.isEmpty()) {
            answer = "I could not find any relevant context in the uploaded PDF(s) to answer your question.";
        } else {
            String context = retrievedChunks.stream()
                    .map(chunk -> "[Source " + chunk.rank() + " | " + chunk.fileName() + "]\n" + chunk.text())
                    .collect(Collectors.joining("\n\n---\n\n"));

            String prompt = """
                    You are a helpful assistant answering questions based strictly on the provided document context.
                    If the answer cannot be found in the context below, clearly say that the document does not contain that information.
                    Do not invent facts outside the context.

                    Context:
                    %s

                    Question: %s

                    Answer:
                    """.formatted(context, question);

            answer = chatModel.chat(prompt);
        }

        long durationMs = System.currentTimeMillis() - startTime;
        return new QueryResponse(question, answer, retrievedChunks, durationMs,
                chat.provider(), chat.model());
    }

    public StatusResponse getStatus() {
        List<DocumentInfo> indexed = documents.values().stream()
                .sorted(Comparator.comparing(DocumentInfo::fileName))
                .toList();
        return new StatusResponse(
                indexed,
                indexed.stream().mapToInt(DocumentInfo::chunkCount).sum(),
                EMBEDDING_MODEL_NAME,
                ingestProgress
        );
    }

    /** @return false if no document has this id */
    public synchronized boolean deleteDocument(String documentId) {
        if (documents.remove(documentId) == null) {
            return false;
        }
        removeChunks(documentId);
        return true;
    }

    public synchronized void clearAll() {
        embeddingStore.removeAll();
        documents.clear();
    }

    private void removeChunks(String documentId) {
        embeddingStore.removeAll(metadataKey("document_id").isEqualTo(documentId));
    }

    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
