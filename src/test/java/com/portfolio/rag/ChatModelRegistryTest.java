package com.portfolio.rag;

import com.portfolio.rag.provider.ChatModelRegistry;
import com.portfolio.rag.provider.ProviderExceptions.ApiKeyException;
import com.portfolio.rag.provider.ProviderExceptions.UnknownProviderException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ChatModelRegistryTest {

    @Test
    void cachesPerProviderAndModel() {
        ChatModelRegistry registry = FakeModels.fakeRegistry();
        var a = registry.get("fake", "m1", null);
        assertSame(a, registry.get("fake", "m1", null));
        assertNotSame(a, registry.get("fake", "m2", null));
    }

    @Test
    void cacheIsBounded() {
        ChatModelRegistry registry = FakeModels.fakeRegistry();
        for (int i = 0; i < 100; i++) {
            registry.get("fake", "m" + i, null);
        }
        assertEquals(ChatModelRegistry.MAX_CACHED_MODELS, registry.cacheSize());
    }

    @Test
    void rejectsUnknownProviderAndBlankModel() {
        ChatModelRegistry registry = FakeModels.fakeRegistry();
        assertThrows(UnknownProviderException.class, () -> registry.get("nope", "m", null));
        assertThrows(IllegalArgumentException.class, () -> registry.get("fake", " ", null));
    }

    @Test
    void keyedProviderNeedsAKey() {
        ChatModelRegistry registry = new ChatModelRegistry(java.util.List.of(new FakeModels.FakeProvider() {
            @Override public boolean requiresApiKey() { return true; }
        }));
        assertThrows(ApiKeyException.class, () -> registry.get("fake", "m", null));
        assertThrows(ApiKeyException.class, () -> registry.get("fake", "m", "  "));
    }
}
