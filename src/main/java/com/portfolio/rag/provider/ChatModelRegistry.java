package com.portfolio.rag.provider;

import com.portfolio.rag.provider.ProviderExceptions.ApiKeyException;
import com.portfolio.rag.provider.ProviderExceptions.UnknownProviderException;
import dev.langchain4j.model.chat.ChatModel;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Finds providers and caches built chat models per (provider, model, key fingerprint). */
@Component
public class ChatModelRegistry {

    public static final int MAX_CACHED_MODELS = 32;

    private final Map<String, ChatModelProvider> providers = new LinkedHashMap<>();

    /** Access-ordered LRU. The raw API key is never part of a cache key. */
    private final Map<String, ChatModel> cache = new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, ChatModel> eldest) {
            return size() > MAX_CACHED_MODELS;
        }
    };

    public ChatModelRegistry(List<ChatModelProvider> providerList) {
        providerList.forEach(p -> providers.put(p.id(), p));
    }

    public List<ChatModelProvider> providers() {
        return List.copyOf(providers.values());
    }

    public ChatModelProvider provider(String id) {
        ChatModelProvider provider = id == null ? null : providers.get(id);
        if (provider == null) {
            throw new UnknownProviderException(id);
        }
        return provider;
    }

    /** Key to use for a provider call: null when not needed, 401 when needed but missing. */
    public String requireKey(ChatModelProvider provider, String apiKey) {
        if (!provider.requiresApiKey()) {
            return null;
        }
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiKeyException("An API key is required for " + provider.label()
                    + ". Send it in the X-Provider-Api-Key header.");
        }
        return apiKey.trim();
    }

    public ChatModel get(String providerId, String model, String apiKey) {
        ChatModelProvider provider = provider(providerId);
        if (model == null || model.isBlank()) {
            throw new IllegalArgumentException("A chat model must be chosen.");
        }
        String key = requireKey(provider, apiKey);
        String cacheKey = provider.id() + "|" + model + "|" + fingerprint(key);
        synchronized (cache) {
            ChatModel cached = cache.get(cacheKey);
            if (cached == null) {
                cached = provider.build(model, key);
                cache.put(cacheKey, cached);
            }
            return cached;
        }
    }

    public int cacheSize() {
        synchronized (cache) {
            return cache.size();
        }
    }

    private static String fingerprint(String key) {
        if (key == null) {
            return "-";
        }
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(key.getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest, 0, 8);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
