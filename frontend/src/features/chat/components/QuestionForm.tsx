import { Button } from 'primereact/button'
import { InputTextarea } from 'primereact/inputtextarea'
import { useState } from 'react'

interface Props {
  disabled: boolean
  asking: boolean
  onAsk: (question: string) => void
}

export function QuestionForm({ disabled, asking, onAsk }: Props) {
  const [question, setQuestion] = useState('')
  const canAsk = !disabled && !asking && question.trim() !== ''

  function submit() {
    if (canAsk) onAsk(question.trim())
  }

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <label htmlFor="question" className="sr-only">
        Question
      </label>
      <InputTextarea
        id="question"
        rows={3}
        autoResize
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            submit()
          }
        }}
        placeholder="Ask something about your documents... (Enter to send, Shift+Enter for a new line)"
        disabled={disabled}
      />
      <div>
        <Button type="submit" label={asking ? 'Thinking...' : 'Ask'} icon="pi pi-send" loading={asking} disabled={!canAsk} />
      </div>
    </form>
  )
}
