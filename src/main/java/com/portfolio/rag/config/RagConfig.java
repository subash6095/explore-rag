package com.portfolio.rag.config;

import dev.langchain4j.data.document.DocumentParser;
import dev.langchain4j.data.document.DocumentSplitter;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.document.splitter.DocumentSplitters;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.embedding.onnx.allminilml6v2.AllMiniLmL6V2EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.pgvector.DefaultMetadataStorageConfig;
import dev.langchain4j.store.embedding.pgvector.MetadataStorageMode;
import dev.langchain4j.store.embedding.pgvector.PgVectorEmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import javax.sql.DataSource;
import java.util.List;

/**
 * Configures the core RAG components:
 * 1. EmbeddingModel (converts text chunks & questions into vectors, in-process ONNX)
 * 2. EmbeddingStore (pgvector: persistent vector database in PostgreSQL)
 * 3. DocumentParser / DocumentSplitter (swap these beans to support other formats or chunking)
 */
@Configuration
public class RagConfig {

    /** One fixed in-process embedding model; chat models are chosen per request via ChatModelRegistry. */
    @Bean
    public EmbeddingModel embeddingModel() {
        return new AllMiniLmL6V2EmbeddingModel();
    }

    /** all-MiniLM-L6-v2 produces 384-dimensional vectors; the table dimension must match the model. */
    @Bean
    @Profile("!test")
    public EmbeddingStore<TextSegment> embeddingStore(
            DataSource dataSource,
            @Value("${rag.vector-store.table:rag_embeddings}") String table) {
        return PgVectorEmbeddingStore.datasourceBuilder()
                .datasource(dataSource)
                .table(table)
                .dimension(384)
                .createTable(true)
                .useIndex(true)
                .indexListSize(1)
                .metadataStorageConfig(DefaultMetadataStorageConfig.builder()
                        .storageMode(MetadataStorageMode.COMBINED_JSONB)
                        .columnDefinitions(List.of("metadata JSONB NULL"))
                        .build())
                .build();
    }

    @Bean
    public DocumentParser documentParser() {
        return new ApachePdfBoxDocumentParser();
    }

    @Bean
    public DocumentSplitter documentSplitter(
            @Value("${rag.chunking.max-segment-size:1000}") int maxSegmentSize,
            @Value("${rag.chunking.max-overlap-size:100}") int maxOverlapSize) {
        return DocumentSplitters.recursive(maxSegmentSize, maxOverlapSize);
    }
}
