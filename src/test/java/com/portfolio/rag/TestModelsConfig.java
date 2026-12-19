package com.portfolio.rag;

import com.portfolio.rag.provider.ChatModelProvider;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;

/** Swaps the ONNX embedding model for a fake and adds a keyless "fake" chat provider. */
@TestConfiguration
class TestModelsConfig {

    @Bean
    @Primary
    EmbeddingModel fakeEmbeddingModel() {
        return new FakeModels.WordHashEmbeddingModel();
    }

    /** Tests have no Postgres; production uses pgvector (see RagConfig). */
    @Bean
    EmbeddingStore<TextSegment> testEmbeddingStore() {
        return new InMemoryEmbeddingStore<>();
    }

    @Bean
    ChatModelProvider fakeProvider() {
        return new FakeModels.FakeProvider();
    }
}
