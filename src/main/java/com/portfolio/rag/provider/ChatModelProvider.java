package com.portfolio.rag.provider;

import dev.langchain4j.model.chat.ChatModel;

import java.util.List;

/** One chat backend (Ollama, Anthropic, ...). Adding a provider means adding one implementation. */
public interface ChatModelProvider {

    String id();

    String label();

    boolean requiresApiKey();

    /** Builds a client. {@code apiKey} is null for providers that do not need one. */
    ChatModel build(String model, String apiKey);

    /** Lists models available to the caller. Never includes or logs the key. */
    List<ModelInfo> listModels(String apiKey);

    record ModelInfo(String id, String displayName) {}
}
