package com.portfolio.rag.service;

import com.portfolio.rag.dto.RagDtos.DocumentInfo;
import com.portfolio.rag.dto.RagDtos.IngestResponse;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.DocumentParser;
import dev.langchain4j.data.document.DocumentSplitter;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

import static dev.langchain4j.store.embedding.filter.MetadataFilterBuilder.metadataKey;

/**
 * Ingestion pipeline: bytes -> text -> chunks -> embeddings -> vector store.
 * Callers must serialize calls (see {@link RagService}); this class is not thread-safe on its own.
 */
@Service
public class DocumentIngestionService {

    static final String FILE_NAME_KEY = "file_name";
    static final String DOCUMENT_ID_KEY = "document_id";

    private final DocumentParser parser;
    private final DocumentSplitter splitter;
    private final EmbeddingModel embeddingModel;
    private final EmbeddingStore<TextSegment> embeddingStore;
    private final DocumentRegistry registry;
    private final int batchSize;

    public DocumentIngestionService(
            DocumentParser parser,
            DocumentSplitter splitter,
            EmbeddingModel embeddingModel,
            EmbeddingStore<TextSegment> embeddingStore,
            DocumentRegistry registry,
            @Value("${rag.ingestion.batch-size:25}") int batchSize) {
        this.parser = parser;
        this.splitter = splitter;
        this.embeddingModel = embeddingModel;
        this.embeddingStore = embeddingStore;
        this.registry = registry;
        this.batchSize = batchSize;
    }

    /**
     * Main entry point: indexes an uploaded file so it can be searched later.
     * <ol>
     *   <li>Hash the bytes (SHA-256) to get a stable document id; if that id is already
     *       registered, skip everything (duplicate upload protection).</li>
     *   <li>Parse the bytes to plain text and tag the document with file name + id metadata
     *       (the id is what lets us delete this document's chunks later).</li>
     *   <li>Split the text into overlapping chunks.</li>
     *   <li>Embed the chunks and store them in the vector store, then register the document.</li>
     * </ol>
     *
     * @throws IllegalArgumentException if the file can't be parsed or contains no text
     */
    public IngestResponse ingest(String fileName, byte[] content) throws IOException {
        long startTime = System.currentTimeMillis();

        String documentId = sha256(content);
        Optional<DocumentInfo> existing = registry.find(documentId);
        if (existing.isPresent()) {
            return new IngestResponse(documentId, fileName, 0, existing.get().chunkCount(),
                    System.currentTimeMillis() - startTime,
                    "Already indexed as " + existing.get().fileName() + ", nothing added");
        }

        // Step 1: Extract text
        Document document;
        try (InputStream in = new ByteArrayInputStream(content)) {
            document = parser.parse(in);
        } catch (RuntimeException e) {
            throw new IllegalArgumentException(
                    "Could not read text from " + fileName + ". Is it a valid, non-scanned PDF?", e);
        }
        document.metadata().put(FILE_NAME_KEY, fileName);
        document.metadata().put(DOCUMENT_ID_KEY, documentId);

        String rawText = document.text();
        if (rawText == null || rawText.isBlank()) {
            throw new IllegalArgumentException("Could not extract any text from PDF: " + fileName);
        }

        // Step 2: Split into overlapping chunks
        registry.setProgress("Splitting " + fileName + " into chunks...");
        List<TextSegment> chunks = splitter.split(document);

        // Step 3: Embed in batches so large PDFs don't time out
        embedAndStore(documentId, chunks);

        registry.register(new DocumentInfo(documentId, fileName, chunks.size()));

        return new IngestResponse(documentId, fileName, rawText.length(), chunks.size(),
                System.currentTimeMillis() - startTime,
                "Successfully indexed " + chunks.size() + " chunks from " + fileName);
    }

    /** Removes a document's chunks and registry entry. @return false if the id is unknown. */
    public boolean delete(String documentId) {
        if (!registry.remove(documentId)) {
            return false;
        }
        removeChunks(documentId);
        return true;
    }

    public void clearAll() {
        embeddingStore.removeAll();
        registry.clear();
    }

    private void embedAndStore(String documentId, List<TextSegment> chunks) {
        int total = chunks.size();
        boolean completed = false;
        try {
            for (int i = 0; i < total; i += batchSize) {
                int end = Math.min(i + batchSize, total);
                List<TextSegment> batch = chunks.subList(i, end);
                registry.setProgress("Embedding chunks " + end + " / " + total + "...");
                List<Embedding> embeddings = embeddingModel.embedAll(batch).content();
                embeddingStore.addAll(embeddings, batch);
            }
            completed = true;
        } finally {
            registry.setProgress("");
            if (!completed) {
                // Don't leave a half-indexed document searchable
                removeChunks(documentId);
            }
        }
    }

    private void removeChunks(String documentId) {
        embeddingStore.removeAll(metadataKey(DOCUMENT_ID_KEY).isEqualTo(documentId));
    }

    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
