package com.portfolio.rag.controller;

import com.portfolio.rag.dto.RagDtos.ModelListResponse;
import com.portfolio.rag.dto.RagDtos.ProviderInfo;
import com.portfolio.rag.dto.RagDtos.ProviderListResponse;
import com.portfolio.rag.provider.ChatModelProvider;
import com.portfolio.rag.provider.ChatModelRegistry;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/providers")
public class ProviderController {

    private final ChatModelRegistry registry;

    public ProviderController(ChatModelRegistry registry) {
        this.registry = registry;
    }

    @GetMapping
    public ProviderListResponse providers() {
        return new ProviderListResponse(registry.providers().stream()
                .map(p -> new ProviderInfo(p.id(), p.label(), p.requiresApiKey()))
                .toList());
    }

    @GetMapping("/{id}/models")
    public ModelListResponse models(@PathVariable String id,
                                    @RequestHeader(value = RagController.API_KEY_HEADER, required = false) String apiKey) {
        ChatModelProvider provider = registry.provider(id);
        return new ModelListResponse(provider.listModels(registry.requireKey(provider, apiKey)));
    }
}
