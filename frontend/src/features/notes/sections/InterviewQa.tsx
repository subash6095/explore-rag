import { Accordion, AccordionTab } from 'primereact/accordion'
import { NotesSection } from '../components/NotesSection'
import { RichText } from '../components/RichText'
import { QA } from '../content/qa'

export function InterviewQa() {
  return (
    <NotesSection id="interview" title="11. Interview Preparation Q&A (Click to Reveal)">
      <Accordion multiple>
        {QA.map((item) => (
          <AccordionTab key={item.question} header={item.question}>
            <p className="qa-answer">
              <RichText text={item.answer} />
            </p>
          </AccordionTab>
        ))}
      </Accordion>
    </NotesSection>
  )
}
