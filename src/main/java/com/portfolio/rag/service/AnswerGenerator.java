package com.portfolio.rag.service;

import com.portfolio.rag.dto.RagDtos.SourceChunk;
import dev.langchain4j.model.chat.ChatModel;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

/** Generation step: builds the augmented prompt from retrieved chunks and asks the chat model. */
@Component
public class AnswerGenerator {

    static final String NO_CONTEXT_ANSWER =
            "I could not find any relevant context in the uploaded PDF(s) to answer your question.";

    public String generate(ChatModel chatModel, String question, List<SourceChunk> chunks) {
        if (chunks.isEmpty()) {
            return NO_CONTEXT_ANSWER;
        }
        return chatModel.chat(buildPrompt(question, chunks));
    }

    String buildPrompt(String question, List<SourceChunk> chunks) {
        String context = chunks.stream()
                .map(chunk -> "[Source " + chunk.rank() + " | " + chunk.fileName() + "]\n" + chunk.text())
                .collect(Collectors.joining("\n\n---\n\n"));

        return """
                You are a helpful assistant answering questions based strictly on the provided document context.
                If the answer cannot be found in the context below, clearly say that the document does not contain that information.
                Do not invent facts outside the context.

                Context:
                %s

                Question: %s

                Answer:
                """.formatted(context, question);
    }
}
