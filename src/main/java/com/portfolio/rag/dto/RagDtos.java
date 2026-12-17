package com.portfolio.rag.dto;

import java.util.List;

public final class RagDtos {

    private RagDtos() {}

    public record IngestResponse(
            String fileName,
            int extractedCharacters,
            int chunkCount,
            long durationMs,
            String message
    ) {}

    public record QueryRequest(String question) {}

    public record SourceChunk(
            int rank,
            double score,
            String fileName,
            String text
    ) {}

    public record QueryResponse(
            String question,
            String answer,
            List<SourceChunk> retrievedChunks,
            long durationMs
    ) {}

    public record StatusResponse(
            List<String> indexedDocuments,
            int totalChunks,
            String chatModel,
            String embeddingModel,
            String ingestProgress
    ) {}
}
