package com.portfolio.rag;

import com.portfolio.rag.provider.ChatModelProvider;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import dev.langchain4j.model.embedding.EmbeddingModel;

/** Swaps the ONNX embedding model for a fake and adds a keyless "fake" chat provider. */
@TestConfiguration
class TestModelsConfig {

    @Bean
    @Primary
    EmbeddingModel fakeEmbeddingModel() {
        return new FakeModels.WordHashEmbeddingModel();
    }

    @Bean
    ChatModelProvider fakeProvider() {
        return new FakeModels.FakeProvider();
    }
}
