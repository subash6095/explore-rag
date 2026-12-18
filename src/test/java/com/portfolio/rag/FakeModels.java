package com.portfolio.rag;

import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.model.embedding.EmbeddingModel;
import com.portfolio.rag.provider.ChatModelProvider;
import com.portfolio.rag.provider.ChatModelRegistry;
import dev.langchain4j.model.output.Response;

import java.util.List;

/** Deterministic stand-ins for Ollama, so tests run without a model server. */
final class FakeModels {

    private FakeModels() {}

    /** Bag-of-words vector: texts that share words end up close together. */
    static class WordHashEmbeddingModel implements EmbeddingModel {
        @Override
        public Response<List<Embedding>> embedAll(List<TextSegment> segments) {
            return Response.from(segments.stream().map(s -> embedText(s.text())).toList());
        }

        private static Embedding embedText(String text) {
            float[] vector = new float[64];
            for (String word : text.toLowerCase().split("\\W+")) {
                vector[Math.floorMod(word.hashCode(), vector.length)]++;
            }
            return Embedding.from(vector);
        }
    }

    static class CannedChatModel implements ChatModel {
        private final String answer;

        CannedChatModel() {
            this("canned answer");
        }

        CannedChatModel(String answer) {
            this.answer = answer;
        }

        @Override
        public ChatResponse doChat(ChatRequest request) {
            return ChatResponse.builder().aiMessage(AiMessage.from(answer)).build();
        }
    }

    /** Keyless provider whose models answer "answer from <model>", so tests can see which one was used. */
    static class FakeProvider implements ChatModelProvider {
        @Override public String id() { return "fake"; }
        @Override public String label() { return "Fake"; }
        @Override public boolean requiresApiKey() { return false; }

        @Override
        public ChatModel build(String model, String apiKey) {
            return new CannedChatModel("answer from " + model);
        }

        @Override
        public List<ModelInfo> listModels(String apiKey) {
            return List.of(new ModelInfo("m1", "Model One"));
        }
    }

    static ChatModelRegistry fakeRegistry() {
        return new ChatModelRegistry(List.of(new FakeProvider()));
    }
}
