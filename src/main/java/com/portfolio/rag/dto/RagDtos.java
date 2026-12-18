package com.portfolio.rag.dto;

import com.portfolio.rag.provider.ChatModelProvider.ModelInfo;

import java.util.List;

public final class RagDtos {

    private RagDtos() {}

    public record IngestResponse(
            String documentId,
            String fileName,
            int extractedCharacters,
            int chunkCount,
            long durationMs,
            String message
    ) {}

    public record ChatSelection(String provider, String model) {}

    public record QueryRequest(String question, ChatSelection chat) {}

    public record ProviderInfo(String id, String label, boolean requiresApiKey) {}

    public record ProviderListResponse(List<ProviderInfo> providers) {}

    public record ModelListResponse(List<ModelInfo> models) {}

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
            long durationMs,
            String chatProvider,
            String chatModel
    ) {}

    public record DocumentInfo(String id, String fileName, int chunkCount) {}

    public record StatusResponse(
            List<DocumentInfo> indexedDocuments,
            int totalChunks,
            String embeddingModel,
            String ingestProgress
    ) {}
}
