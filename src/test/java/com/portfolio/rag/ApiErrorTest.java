package com.portfolio.rag;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Ollama points at a closed port; embeddings and the "fake" chat provider are test doubles. */
@SpringBootTest(properties = "rag.ollama.base-url=http://localhost:1")
@AutoConfigureMockMvc
@Import(TestModelsConfig.class)
class ApiErrorTest {

    private static final String FAKE_CHAT = "\"chat\":{\"provider\":\"fake\",\"model\":\"m1\"}";

    @Autowired
    private MockMvc mvc;

    private org.springframework.test.web.servlet.ResultActions query(String json) throws Exception {
        return mvc.perform(post("/api/rag/query").contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void queryBeforeUploadIsABadRequest() throws Exception {
        query("{\"question\":\"hi\"," + FAKE_CHAT + "}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void missingChatOrBlankModelIsABadRequest() throws Exception {
        query("{\"question\":\"hi\"}").andExpect(status().isBadRequest());
        query("{\"question\":\"hi\",\"chat\":{\"provider\":\"fake\",\"model\":\" \"}}")
                .andExpect(status().isBadRequest());
    }

    @Test
    void unknownProviderIsNotFound() throws Exception {
        query("{\"question\":\"hi\",\"chat\":{\"provider\":\"nope\",\"model\":\"x\"}}")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").exists());
        mvc.perform(get("/api/providers/nope/models")).andExpect(status().isNotFound());
    }

    @Test
    void keyedProviderWithoutKeyIsUnauthorized() throws Exception {
        query("{\"question\":\"hi\",\"chat\":{\"provider\":\"anthropic\",\"model\":\"x\"}}")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").exists());
        mvc.perform(get("/api/providers/anthropic/models")).andExpect(status().isUnauthorized());
    }

    @Test
    void malformedJsonStaysABadRequest() throws Exception {
        query("{").andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").exists());
    }

    @Test
    void aCorruptPdfIsABadRequest() throws Exception {
        mvc.perform(multipart("/api/rag/ingest")
                        .file(new MockMultipartFile("file", "a.pdf", "application/pdf", "not a pdf".getBytes())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void unreachableOllamaIsReportedAsUnavailable() throws Exception {
        mvc.perform(get("/api/providers/ollama/models"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").exists());
    }
}
