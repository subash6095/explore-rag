package com.portfolio.rag.service;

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
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingMatch;
import dev.langchain4j.store.embedding.EmbeddingSearchRequest;
import dev.langchain4j.store.embedding.EmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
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
    private final ChatLanguageModel chatLanguageModel;
    private final EmbeddingStore<TextSegment> embeddingStore;

    private final int maxSegmentSize;
    private final int maxOverlapSize;
    private final int maxResults;
    private final double minScore;
    private final String chatModelName;
    private final String embeddingModelName;

    private final List<String> indexedDocuments = new CopyOnWriteArrayList<>();
    private final AtomicInteger totalChunks = new AtomicInteger(0);
    private volatile String ingestProgress = "";

    public RagService(
            EmbeddingModel embeddingModel,
            ChatLanguageModel chatLanguageModel,
            EmbeddingStore<TextSegment> embeddingStore,
            @Value("${rag.chunking.max-segment-size:500}") int maxSegmentSize,
            @Value("${rag.chunking.max-overlap-size:50}") int maxOverlapSize,
            @Value("${rag.retrieval.max-results:3}") int maxResults,
            @Value("${rag.retrieval.min-score:0.5}") double minScore,
            @Value("${rag.ollama.chat-model}") String chatModelName,
            @Value("${rag.ollama.embedding-model}") String embeddingModelName
    ) {
        this.embeddingModel = embeddingModel;
        this.chatLanguageModel = chatLanguageModel;
        this.embeddingStore = embeddingStore;
        this.maxSegmentSize = maxSegmentSize;
        this.maxOverlapSize = maxOverlapSize;
        this.maxResults = maxResults;
        this.minScore = minScore;
        this.chatModelName = chatModelName;
        this.embeddingModelName = embeddingModelName;
    }

    /**
     * Ingestion Pipeline: PDF -> Text -> Chunks -> Embeddings -> Vector Store
     */
    public IngestResponse ingestPdf(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded PDF file is empty.");
        }

        long startTime = System.currentTimeMillis();
        String fileName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "uploaded.pdf";

        // Step 1: Extract text from PDF using Apache PDFBox
        DocumentParser pdfParser = new ApachePdfBoxDocumentParser();
        Document document;
        try (InputStream inputStream = file.getInputStream()) {
            document = pdfParser.parse(inputStream);
        }
        document.metadata().put("file_name", fileName);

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
        try {
            for (int i = 0; i < total; i += batchSize) {
                int end = Math.min(i + batchSize, total);
                List<TextSegment> batch = chunks.subList(i, end);
                ingestProgress = "Embedding chunks " + end + " / " + total + "...";
                List<Embedding> embeddings = embeddingModel.embedAll(batch).content();
                embeddingStore.addAll(embeddings, batch);
            }
        } finally {
            ingestProgress = "";
        }

        if (!indexedDocuments.contains(fileName)) {
            indexedDocuments.add(fileName);
        }
        totalChunks.addAndGet(chunks.size());

        long durationMs = System.currentTimeMillis() - startTime;
        return new IngestResponse(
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
    public QueryResponse askQuestion(String question) {
        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException("Question must not be blank.");
        }
        if (totalChunks.get() == 0) {
            throw new IllegalStateException("No documents have been indexed yet. Please upload a PDF first.");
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

            answer = chatLanguageModel.generate(prompt);
        }

        long durationMs = System.currentTimeMillis() - startTime;
        return new QueryResponse(question, answer, retrievedChunks, durationMs);
    }

    public StatusResponse getStatus() {
        return new StatusResponse(
                Collections.unmodifiableList(new ArrayList<>(indexedDocuments)),
                totalChunks.get(),
                chatModelName,
                embeddingModelName,
                ingestProgress
        );
    }

    public void clearAll() {
        embeddingStore.removeAll();
        indexedDocuments.clear();
        totalChunks.set(0);
    }
}
