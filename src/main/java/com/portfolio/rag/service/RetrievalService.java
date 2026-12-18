package com.portfolio.rag.service;

import com.portfolio.rag.dto.RagDtos.SourceChunk;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingMatch;
import dev.langchain4j.store.embedding.EmbeddingSearchRequest;
import dev.langchain4j.store.embedding.EmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/** Query step: question -> embedding -> similarity search -> ranked source chunks. */
@Service
public class RetrievalService {

    private final EmbeddingModel embeddingModel;
    private final EmbeddingStore<TextSegment> embeddingStore;
    private final int maxResults;
    private final double minScore;

    public RetrievalService(
            EmbeddingModel embeddingModel,
            EmbeddingStore<TextSegment> embeddingStore,
            @Value("${rag.retrieval.max-results:3}") int maxResults,
            @Value("${rag.retrieval.min-score:0.5}") double minScore) {
        this.embeddingModel = embeddingModel;
        this.embeddingStore = embeddingStore;
        this.maxResults = maxResults;
        this.minScore = minScore;
    }

    public List<SourceChunk> retrieve(String question) {
        Embedding questionEmbedding = embeddingModel.embed(question).content();
        EmbeddingSearchRequest request = EmbeddingSearchRequest.builder()
                .queryEmbedding(questionEmbedding)
                .maxResults(maxResults)
                .minScore(minScore)
                .build();

        List<EmbeddingMatch<TextSegment>> matches = embeddingStore.search(request).matches();

        List<SourceChunk> chunks = new ArrayList<>();
        for (int i = 0; i < matches.size(); i++) {
            EmbeddingMatch<TextSegment> match = matches.get(i);
            String fileName = match.embedded().metadata().getString(DocumentIngestionService.FILE_NAME_KEY);
            chunks.add(new SourceChunk(
                    i + 1,
                    Math.round(match.score() * 10000.0) / 10000.0,
                    fileName != null ? fileName : "unknown",
                    match.embedded().text()));
        }
        return chunks;
    }
}
