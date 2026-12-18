package com.portfolio.rag;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Anthropic and Ollama are stubbed with a local JDK HttpServer. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestModelsConfig.class)
@ExtendWith(OutputCaptureExtension.class)
class ProviderApiTest {

    private static final String GOOD_KEY = "sk-ant-good-key";
    private static final String BAD_KEY = "sk-ant-SECRET-bad-key";
    private static final HttpServer SERVER = startStub();

    private static HttpServer startStub() {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            server.createContext("/", exchange -> {
                String path = exchange.getRequestURI().getPath();
                String key = exchange.getRequestHeaders().getFirst("x-api-key");
                int code = 200;
                String body;
                if (path.startsWith("/anthropic/") && !GOOD_KEY.equals(key)) {
                    code = 401;
                    body = "{\"type\":\"error\",\"error\":{\"type\":\"authentication_error\",\"message\":\"invalid x-api-key\"}}";
                } else if (path.equals("/anthropic/models")) {
                    body = "{\"data\":[{\"id\":\"claude-x\",\"display_name\":\"Claude X\",\"type\":\"model\"}],\"has_more\":false}";
                } else if (path.equals("/ollama/api/tags")) {
                    body = "{\"models\":[{\"name\":\"llama3.2:latest\",\"details\":{\"family\":\"llama\"}},"
                            + "{\"name\":\"nomic-embed-text:latest\",\"details\":{\"family\":\"nomic-bert\"}}]}";
                } else {
                    code = 404;
                    body = "{}";
                }
                byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().add("Content-Type", "application/json");
                exchange.sendResponseHeaders(code, bytes.length);
                exchange.getResponseBody().write(bytes);
                exchange.close();
            });
            server.start();
            return server;
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @DynamicPropertySource
    static void stubUrls(DynamicPropertyRegistry registry) {
        String base = "http://127.0.0.1:" + SERVER.getAddress().getPort();
        registry.add("rag.anthropic.base-url", () -> base + "/anthropic");
        registry.add("rag.ollama.base-url", () -> base + "/ollama");
    }

    @AfterAll
    static void stop() {
        SERVER.stop(0);
    }

    @Autowired
    private MockMvc mvc;

    @Test
    void listsProviders() throws Exception {
        mvc.perform(get("/api/providers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.providers[?(@.id=='ollama')].requiresApiKey").value(false))
                .andExpect(jsonPath("$.providers[?(@.id=='anthropic')].requiresApiKey").value(true));
    }

    @Test
    void ollamaModelsSkipEmbeddingOnlyModels() throws Exception {
        mvc.perform(get("/api/providers/ollama/models"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.models.length()").value(1))
                .andExpect(jsonPath("$.models[0].id").value("llama3.2:latest"));
    }

    @Test
    void anthropicModelsWithGoodKey() throws Exception {
        mvc.perform(get("/api/providers/anthropic/models").header("X-Provider-Api-Key", GOOD_KEY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.models[0].id").value("claude-x"))
                .andExpect(jsonPath("$.models[0].displayName").value("Claude X"));
    }

    @Test
    void anthropicModelsWithBadKeyIs401AndNeverEchoesTheKey(CapturedOutput output) throws Exception {
        String body = mvc.perform(get("/api/providers/anthropic/models").header("X-Provider-Api-Key", BAD_KEY))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").exists())
                .andReturn().getResponse().getContentAsString();
        assertFalse(body.contains(BAD_KEY));
        assertFalse(output.getAll().contains(BAD_KEY));
    }

    @Test
    void queryUsesTheChatModelFromTheRequest() throws Exception {
        mvc.perform(multipart("/api/rag/ingest").file(new MockMultipartFile(
                "file", "leave.pdf", "application/pdf", TestPdf.of("Employees get twenty days of annual leave"))))
                .andExpect(status().isOk());

        mvc.perform(post("/api/rag/query").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"annual leave days\",\"chat\":{\"provider\":\"fake\",\"model\":\"picked\"}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").value("answer from picked"))
                .andExpect(jsonPath("$.chatProvider").value("fake"))
                .andExpect(jsonPath("$.chatModel").value("picked"));

        mvc.perform(get("/api/rag/status"))
                .andExpect(jsonPath("$.embeddingModel").value("all-minilm-l6-v2"))
                .andExpect(jsonPath("$.chatModel").doesNotExist());
    }

    @Test
    void rejectedKeyDuringChatIs401AndNeverLeaks(CapturedOutput output) throws Exception {
        mvc.perform(multipart("/api/rag/ingest").file(new MockMultipartFile(
                "file", "pto.pdf", "application/pdf", TestPdf.of("Vacation policy gives thirty days"))))
                .andExpect(status().isOk());

        String body = mvc.perform(post("/api/rag/query").contentType(MediaType.APPLICATION_JSON)
                        .header("X-Provider-Api-Key", BAD_KEY)
                        .content("{\"question\":\"vacation policy days\",\"chat\":{\"provider\":\"anthropic\",\"model\":\"claude-x\"}}"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andReturn().getResponse().getContentAsString();
        assertFalse(body.contains(BAD_KEY));
        assertFalse(output.getAll().contains(BAD_KEY));
    }
}
