package com.portfolio.rag.provider;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.rag.provider.ProviderExceptions.ProviderUnavailableException;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.ollama.OllamaChatModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@Component
public class OllamaProvider implements ChatModelProvider {

    private final String baseUrl;
    private final double temperature;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private final ObjectMapper mapper = new ObjectMapper();

    public OllamaProvider(@Value("${rag.ollama.base-url}") String baseUrl,
                          @Value("${rag.ollama.temperature:0.2}") double temperature) {
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        this.temperature = temperature;
    }

    @Override public String id() { return "ollama"; }

    @Override public String label() { return "Ollama (local)"; }

    @Override public boolean requiresApiKey() { return false; }

    @Override
    public ChatModel build(String model, String apiKey) {
        return OllamaChatModel.builder()
                .baseUrl(baseUrl)
                .modelName(model)
                .temperature(temperature)
                .timeout(Duration.ofMinutes(3))
                .build();
    }

    @Override
    public List<ModelInfo> listModels(String apiKey) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + "/api/tags"))
                .timeout(Duration.ofSeconds(10)).GET().build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new ProviderUnavailableException(
                        "Ollama answered with HTTP " + response.statusCode() + " when listing models.", null);
            }
            List<ModelInfo> models = new ArrayList<>();
            for (JsonNode m : mapper.readTree(response.body()).path("models")) {
                String name = m.path("name").asText("");
                if (name.isBlank() || isEmbeddingOnly(m, name)) {
                    continue;
                }
                models.add(new ModelInfo(name, name));
            }
            return models;
        } catch (IOException e) {
            throw new ProviderUnavailableException(
                    "Could not reach Ollama at " + baseUrl + ". Is it running?", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ProviderUnavailableException("Interrupted while contacting Ollama.", e);
        }
    }

    private static boolean isEmbeddingOnly(JsonNode model, String name) {
        String family = model.path("details").path("family").asText("").toLowerCase();
        return family.contains("bert") || name.toLowerCase().contains("embed");
    }
}
