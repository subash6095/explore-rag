package com.portfolio.rag;

import com.portfolio.rag.dto.RagDtos.ChatSelection;
import com.portfolio.rag.service.AnswerGenerator;
import com.portfolio.rag.service.DocumentIngestionService;
import com.portfolio.rag.service.DocumentRegistry;
import com.portfolio.rag.service.RagService;
import com.portfolio.rag.service.RetrievalService;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.document.splitter.DocumentSplitters;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType;
import org.springframework.mock.web.MockMultipartFile;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RagServiceTest {

    private static final ChatSelection CHAT = new ChatSelection("fake", "m1");

    private final InMemoryEmbeddingStore<TextSegment> store = new InMemoryEmbeddingStore<>();

    private RagService service(EmbeddingModel embeddingModel) {
        return service(embeddingModel, 1000, 100, 3, 0.5);
    }

    private RagService service(EmbeddingModel embeddingModel,
                               int segmentSize, int overlap, int maxResults, double minScore) {
        DocumentRegistry registry = new DocumentRegistry(new JdbcTemplate(
                new EmbeddedDatabaseBuilder().generateUniqueName(true)
                        .setType(EmbeddedDatabaseType.H2).addScript("schema.sql").build()));
        DocumentIngestionService ingestion = new DocumentIngestionService(
                new ApachePdfBoxDocumentParser(),
                DocumentSplitters.recursive(segmentSize, overlap),
                embeddingModel, store, registry, 25);
        RetrievalService retrieval = new RetrievalService(embeddingModel, store, maxResults, minScore);
        return new RagService(ingestion, retrieval, new AnswerGenerator(), registry,
                FakeModels.fakeRegistry());
    }

    private static MockMultipartFile pdf(String name, String text) throws IOException {
        return new MockMultipartFile("file", name, "application/pdf", TestPdf.of(text));
    }

    @Test
    void answersWithTheMostRelevantChunkFirst() throws IOException {
        RagService service = service(new FakeModels.WordHashEmbeddingModel());
        service.ingestPdf(pdf("leave.pdf", "Employees get twenty days of annual leave"));
        service.ingestPdf(pdf("travel.pdf", "Flights must be booked in economy class"));

        var response = service.askQuestion("How many days of annual leave do employees get?", CHAT, null);

        assertEquals("answer from m1", response.answer());
        assertEquals("fake", response.chatProvider());
        assertEquals("m1", response.chatModel());
        assertEquals("leave.pdf", response.retrievedChunks().get(0).fileName());
    }

    @Test
    void uploadingTheSameFileTwiceDoesNotDuplicateChunks() throws IOException {
        RagService service = service(new FakeModels.WordHashEmbeddingModel());
        MockMultipartFile file = pdf("leave.pdf", "Employees get twenty days of annual leave");

        service.ingestPdf(file);
        service.ingestPdf(file);

        assertEquals(1, service.getStatus().totalChunks());
        assertEquals(1, service.askQuestion("annual leave days", CHAT, null).retrievedChunks().size());
    }

    @Test
    void deletingADocumentRemovesOnlyItsChunks() throws IOException {
        RagService service = service(new FakeModels.WordHashEmbeddingModel());
        String leaveId = service.ingestPdf(pdf("leave.pdf", "annual leave days")).documentId();
        service.ingestPdf(pdf("travel.pdf", "annual travel days"));

        assertTrue(service.deleteDocument(leaveId));
        assertFalse(service.deleteDocument(leaveId));

        var chunks = service.askQuestion("annual leave days", CHAT, null).retrievedChunks();
        assertEquals(1, chunks.size());
        assertEquals("travel.pdf", chunks.get(0).fileName());
    }

    @Test
    void aFailedIngestLeavesNothingBehind() throws IOException {
        var failingOnSecondBatch = new FakeModels.WordHashEmbeddingModel() {
            int calls;

            @Override
            public dev.langchain4j.model.output.Response<java.util.List<dev.langchain4j.data.embedding.Embedding>>
            embedAll(java.util.List<TextSegment> segments) {
                if (++calls == 2) {
                    throw new RuntimeException("model server went away");
                }
                return super.embedAll(segments);
            }
        };
        // Tiny chunks force more than one batch of 25
        RagService service = service(failingOnSecondBatch, 10, 0, 3, 0.0);

        assertThrows(RuntimeException.class,
                () -> service.ingestPdf(pdf("big.pdf", "word ".repeat(100))));

        assertEquals(0, service.getStatus().totalChunks());
        assertTrue(store.search(dev.langchain4j.store.embedding.EmbeddingSearchRequest.builder()
                .queryEmbedding(failingOnSecondBatch.embed("word").content())
                .build()).matches().isEmpty());
    }

    /** Documents why min-score 0.5 is permissive: the store reports (cosine + 1) / 2, not cosine. */
    @Test
    void storeScoreIsRescaledCosine() {
        store.add(dev.langchain4j.data.embedding.Embedding.from(new float[]{1, 0}), TextSegment.from("unrelated"));

        var match = store.search(dev.langchain4j.store.embedding.EmbeddingSearchRequest.builder()
                .queryEmbedding(dev.langchain4j.data.embedding.Embedding.from(new float[]{0, 1}))
                .build()).matches().get(0);

        assertEquals(0.5, match.score(), 1e-6);
    }
}
