import { Callout } from '../components/Callout'
import { NotesSection } from '../components/NotesSection'
import { NotesTable } from '../components/NotesTable'
import { RichText } from '../components/RichText'
import { CONCEPTS_HEAD, CONCEPTS_ROWS } from '../content/tables'

export function CoreConcepts() {
  return (
    <NotesSection id="concepts" title="2. Core RAG Concepts (1-Minute Refresh)">
      <Callout>
        <RichText
          text={
            '**What is RAG (Retrieval-Augmented Generation)?**\n' +
            'Instead of expecting an LLM to know your private PDFs (or pasting a 200-page book into one prompt), RAG **retrieves** only the most relevant paragraphs from your documents and feeds them to the LLM as **context** alongside your question.'
          }
        />
      </Callout>
      <NotesTable caption="Core RAG concepts" head={CONCEPTS_HEAD} rows={CONCEPTS_ROWS} />
    </NotesSection>
  )
}
