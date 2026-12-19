/** Order and labels of the in-page table of contents; ids match each section's id. */
export interface TocEntry {
  id: string
  label: string
}

export const TOC: TocEntry[] = [
  { id: 'why-rag', label: '1. Why RAG? History & Alternatives' },
  { id: 'concepts', label: '2. Core RAG Concepts' },
  { id: 'diagram', label: '3. Full Architecture Diagram' },
  { id: 'codebase', label: '4. How Your Code Works' },
  { id: 'features', label: '5. Key Engineering Features' },
  { id: 'properties', label: '6. application.yml Explained' },
  { id: 'dependencies', label: '7. Dependencies & Alternatives' },
  { id: 'models', label: '8. Ollama & Embedding Models' },
  { id: 'cloud', label: '9. Switching to ChatGPT / Claude' },
  { id: 'docker', label: '10. Native vs Docker' },
  { id: 'interview', label: '11. Interview Q&A Flashcards' },
]
