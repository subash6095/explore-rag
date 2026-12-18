import { Card } from 'primereact/card'
import { Callout } from '../components/Callout'
import { NotesSection } from '../components/NotesSection'
import { NotesTable } from '../components/NotesTable'
import { RichText } from '../components/RichText'
import { ALTERNATIVES_HEAD, ALTERNATIVES_ROWS, HISTORY_HEAD, HISTORY_ROWS } from '../content/tables'

export function WhyRag() {
  return (
    <NotesSection id="why-rag" title="1. Why RAG? History, Problems Solved & Alternatives">
      <h3>A. What Problems Did RAG Solve?</h3>
      <p>
        Standalone LLMs (like ChatGPT or Llama) are trained on public internet data up to a cutoff date. Out of the
        box, they suffer from three major limitations:
      </p>
      <ul>
        <li>
          <strong>No Private / Custom Data:</strong> An LLM has never seen your company PDFs, trading books, or
          personal notes.
        </li>
        <li>
          <strong>Knowledge Cutoff (Stale Info):</strong> Model weights are frozen after training—they don't know
          yesterday's updates.
        </li>
        <li>
          <strong>Hallucinations & Zero Citations:</strong> When unsure, LLMs confidently invent plausible-sounding
          wrong answers with no proof of where the fact came from.
        </li>
      </ul>

      <h3>B. History: How They Invented RAG (Timeline)</h3>
      <NotesTable caption="History of RAG" head={HISTORY_HEAD} rows={HISTORY_ROWS} />

      <h3>C. Before RAG (and Without RAG), How Could You Achieve This?</h3>
      <div className="grid-2">
        <Card title="1. Fine-Tuning (Retraining the Model)">
          <p>Baking your PDFs directly into the LLM's weights.</p>
          <ul>
            <li>
              <strong>Slow & Expensive:</strong> Requires GPUs and training pipelines every time a PDF changes.
            </li>
            <li>
              <strong>No Citations & Access Control:</strong> Still hallucinates, and you can't easily restrict
              Document A to User X.
            </li>
          </ul>
        </Card>
        <Card title="2. Prompt Stuffing (Copy-Paste Everything)">
          <p>Pasting the entire PDF into the chat prompt.</p>
          <ul>
            <li>
              <strong>Breaks on Large Files:</strong> Hits context window limits, gets very slow/expensive, and
              suffers from <em>"Lost in the Middle"</em> accuracy drops.
            </li>
          </ul>
        </Card>
      </div>

      <h3>D. What Difference Did RAG Make?</h3>
      <Callout kind="tip">
        <RichText text="**Why RAG Won:** Updating knowledge takes **seconds** (just index a new PDF—zero retraining), costs a fraction of fine-tuning, dramatically reduces hallucinations, and gives **verifiable source citations** (exact chunk + similarity score)." />
      </Callout>

      <h3>E. If Not RAG, What Are the Alternatives Today?</h3>
      <NotesTable caption="Alternatives to RAG" head={ALTERNATIVES_HEAD} rows={ALTERNATIVES_ROWS} />
    </NotesSection>
  )
}
