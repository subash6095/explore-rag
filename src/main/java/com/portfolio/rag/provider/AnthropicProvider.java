package com.portfolio.rag.provider;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.rag.provider.ProviderExceptions.ApiKeyException;
import com.portfolio.rag.provider.ProviderExceptions.ProviderUnavailableException;
import dev.langchain4j.model.anthropic.AnthropicChatModel;
import dev.langchain4j.model.chat.ChatModel;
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
public class AnthropicProvider implements ChatModelProvider {

    private final String baseUrl;
    private final int maxTokens;
    private final double temperature;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private final ObjectMapper mapper = new ObjectMapper();

    public AnthropicProvider(@Value("${rag.anthropic.base-url:https://api.anthropic.com/v1}") String baseUrl,
                             @Value("${rag.anthropic.max-tokens:2048}") int maxTokens,
                             @Value("${rag.ollama.temperature:0.2}") double temperature) {
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        this.maxTokens = maxTokens;
        this.temperature = temperature;
    }

    @Override public String id() { return "anthropic"; }

    @Override public String label() { return "Anthropic (Claude)"; }

    @Override public boolean requiresApiKey() { return true; }

    @Override
    public ChatModel build(String model, String apiKey) {
        return AnthropicChatModel.builder()
                .baseUrl(baseUrl + "/")
                .apiKey(apiKey)
                .modelName(model)
                .maxTokens(maxTokens)
                .temperature(temperature)
                .timeout(Duration.ofMinutes(3))
                .build();
    }

    @Override
    public List<ModelInfo> listModels(String apiKey) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + "/models?limit=1000"))
                .timeout(Duration.ofSeconds(15))
                .header("x-api-key", apiKey)
                .header("anthropic-version", "2023-06-01")
                .GET().build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            int status = response.statusCode();
            if (status == 401 || status == 403) {
                throw new ApiKeyException("Anthropic rejected the API key.");
            }
            if (status != 200) {
                throw new ProviderUnavailableException(
                        "Anthropic answered with HTTP " + status + " when listing models.", null);
            }
            List<ModelInfo> models = new ArrayList<>();
            for (JsonNode m : mapper.readTree(response.body()).path("data")) {
                String id = m.path("id").asText("");
                if (!id.isBlank()) {
                    models.add(new ModelInfo(id, m.path("display_name").asText(id)));
                }
            }
            return models;
        } catch (IOException e) {
            throw new ProviderUnavailableException("Could not reach Anthropic.", null);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ProviderUnavailableException("Interrupted while contacting Anthropic.", null);
        }
    }
}
