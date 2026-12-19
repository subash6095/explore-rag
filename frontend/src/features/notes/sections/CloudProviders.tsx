import { CodeBlock } from '../components/CodeBlock'
import { NotesSection } from '../components/NotesSection'

const OPENAI_POM = `<dependency>
    <groupId>dev.langchain4j</groupId>
    <artifactId>langchain4j-open-ai</artifactId>
    <version>\${langchain4j.version}</version>
</dependency>`

const OPENAI_BEANS = `@Bean
public ChatModel chatModel() {
    return OpenAiChatModel.builder()
            .apiKey(System.getenv("OPENAI_API_KEY"))
            .modelName("gpt-4o-mini")
            .temperature(0.2)
            .build();
}

// Optional: you can also switch embeddings to OpenAI, or keep Ollama/ONNX free!
@Bean
public EmbeddingModel embeddingModel() {
    return OpenAiEmbeddingModel.builder()
            .apiKey(System.getenv("OPENAI_API_KEY"))
            .modelName("text-embedding-3-small")
            .build();
}`

const ANTHROPIC_POM = `<dependency>
    <groupId>dev.langchain4j</groupId>
    <artifactId>langchain4j-anthropic</artifactId>
    <version>\${langchain4j.version}</version>
</dependency>`

const ANTHROPIC_BEAN = `@Bean
public ChatModel chatModel() {
    return AnthropicChatModel.builder()
            .apiKey(System.getenv("ANTHROPIC_API_KEY"))
            .modelName("claude-sonnet-5-5")  // check the provider's current model list
            .maxTokens(1024)
            .build();
}`

export function CloudProviders() {
  return (
    <NotesSection id="cloud" title="9. How to Connect to ChatGPT (OpenAI) or Claude (Anthropic)">
      <p>
        Because <code>RagConfig.java</code> isolates model creation, switching from local Ollama to a cloud LLM takes
        only <strong>3 steps</strong>:
      </p>

      <h3>Option A: Connect to ChatGPT (OpenAI)</h3>
      <ol>
        <li>
          Add dependency in <code>pom.xml</code>:
          <CodeBlock code={OPENAI_POM} label="OpenAI dependency" />
        </li>
        <li>
          Update <code>RagConfig.java</code> beans (read key from environment variable—never hardcode API keys!):
          <CodeBlock code={OPENAI_BEANS} label="OpenAI beans" />
        </li>
        <li>
          Set your env var and run: <code>$env:OPENAI_API_KEY="sk-..." ; .\mvnw.cmd spring-boot:run</code>
        </li>
      </ol>

      <h3>Option B: Connect to Claude (Anthropic)</h3>
      <p>
        <em>Already built in.</em> Anthropic provides a chat model, <strong>not</strong> an embedding model. That is why
        the app uses a separate, fixed in-process embedding model and lets you choose only the chat model. In the UI you
        pick the provider, type your API key (kept in browser memory only, sent in the <code>X-Provider-Api-Key</code>{' '}
        header, never stored or logged by the server), load the model list, and ask. The snippet below shows the plain
        LangChain4j builder for reference.
      </p>
      <CodeBlock code={ANTHROPIC_POM} label="Anthropic dependency" />
      <CodeBlock code={ANTHROPIC_BEAN} label="Anthropic bean" />
    </NotesSection>
  )
}
