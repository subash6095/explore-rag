package com.portfolio.rag.service;

import com.portfolio.rag.dto.RagDtos.ChatSelection;
import com.portfolio.rag.dto.RagDtos.DocumentInfo;
import com.portfolio.rag.dto.RagDtos.IngestResponse;
import com.portfolio.rag.dto.RagDtos.QueryResponse;
import com.portfolio.rag.dto.RagDtos.SourceChunk;
import com.portfolio.rag.dto.RagDtos.StatusResponse;
import com.portfolio.rag.provider.ChatModelRegistry;
import dev.langchain4j.model.chat.ChatModel;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

/**
 * Facade over the RAG pipeline. It validates input and coordinates:
 * <ul>
 *   <li>{@link DocumentIngestionService}: parse, chunk, embed, store</li>
 *   <li>{@link RetrievalService}: question to relevant chunks</li>
 *   <li>{@link AnswerGenerator}: prompt + chat model</li>
 *   <li>{@link DocumentRegistry}: what is indexed, and ingest progress</li>
 * </ul>
 * Mutating operations are synchronized here so the registry and vector store stay consistent.
 */
@Service
public class RagService {

    /** The embedding model is fixed (in-process ONNX), so there is nothing to re-index. */
    public static final String EMBEDDING_MODEL_NAME = "all-minilm-l6-v2";

    private final DocumentIngestionService ingestion;
    private final RetrievalService retrieval;
    private final AnswerGenerator answerGenerator;
    private final DocumentRegistry registry;
    private final ChatModelRegistry chatModels;

    public RagService(
            DocumentIngestionService ingestion,
            RetrievalService retrieval,
            AnswerGenerator answerGenerator,
            DocumentRegistry registry,
            ChatModelRegistry chatModels) {
        this.ingestion = ingestion;
        this.retrieval = retrieval;
        this.answerGenerator = answerGenerator;
        this.registry = registry;
        this.chatModels = chatModels;
    }

    public synchronized IngestResponse ingestPdf(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded PDF file is empty.");
        }
        String fileName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "uploaded.pdf";
        return ingestion.ingest(fileName, file.getBytes());
    }

    public QueryResponse askQuestion(String question, ChatSelection chat, String apiKey) {
        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException("Question must not be blank.");
        }
        if (chat == null) {
            throw new IllegalArgumentException("The chat provider and model must be chosen.");
        }
        ChatModel chatModel = chatModels.get(chat.provider(), chat.model(), apiKey);
        if (registry.isEmpty()) {
            throw new IllegalArgumentException("No documents have been indexed yet. Please upload a PDF first.");
        }

        long startTime = System.currentTimeMillis();
        List<SourceChunk> chunks = retrieval.retrieve(question);
        String answer = answerGenerator.generate(chatModel, question, chunks);

        return new QueryResponse(question, answer, chunks, System.currentTimeMillis() - startTime,
                chat.provider(), chat.model());
    }

    public StatusResponse getStatus() {
        List<DocumentInfo> indexed = registry.list();
        return new StatusResponse(
                indexed,
                indexed.stream().mapToInt(DocumentInfo::chunkCount).sum(),
                EMBEDDING_MODEL_NAME,
                registry.progress());
    }

    /** @return false if no document has this id */
    public synchronized boolean deleteDocument(String documentId) {
        return ingestion.delete(documentId);
    }

    public synchronized void clearAll() {
        ingestion.clearAll();
    }
}
