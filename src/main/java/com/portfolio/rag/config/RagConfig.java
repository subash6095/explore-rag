package com.portfolio.rag.config;

import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.ollama.OllamaChatModel;
import dev.langchain4j.model.ollama.OllamaEmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

/**
 * Configures the core RAG components:
 * 1. EmbeddingModel (converts text chunks & questions into vectors via Ollama)
 * 2. EmbeddingStore (in-memory vector database for similarity search)
 * 3. ChatLanguageModel (local LLM via Ollama for answer generation)
 */
@Configuration
public class RagConfig {

    @Value("${rag.ollama.base-url}")
    private String ollamaBaseUrl;

    @Value("${rag.ollama.chat-model}")
    private String chatModelName;

    @Value("${rag.ollama.embedding-model}")
    private String embeddingModelName;

    @Value("${rag.ollama.temperature:0.2}")
    private double temperature;

    @Bean
    public EmbeddingModel embeddingModel() {
        return OllamaEmbeddingModel.builder()
                .baseUrl(ollamaBaseUrl)
                .modelName(embeddingModelName)
                .timeout(Duration.ofMinutes(5))
                .build();
    }

    @Bean
    public ChatLanguageModel chatLanguageModel() {
        return OllamaChatModel.builder()
                .baseUrl(ollamaBaseUrl)
                .modelName(chatModelName)
                .temperature(temperature)
                .timeout(Duration.ofMinutes(3))
                .build();
    }

    @Bean
    public EmbeddingStore<TextSegment> embeddingStore() {
        return new InMemoryEmbeddingStore<>();
    }
}
