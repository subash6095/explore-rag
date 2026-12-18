import { Card } from 'primereact/card'
import type { QueryResponse } from '../../../types/api'
import { formatDuration } from '../../../utils/format'
import { ChunkList } from './ChunkList'

export function AnswerPanel({ result }: { result: QueryResponse }) {
  return (
    <>
      <Card title="Answer" className="mt-3">
        <p className="pre-wrap">{result.answer}</p>
        <p className="text-muted small">
          Answered by {result.chatProvider} / {result.chatModel} in {formatDuration(result.durationMs)}
        </p>
      </Card>
      <h2 className="section-title">Retrieved chunks</h2>
      <ChunkList chunks={result.retrievedChunks} />
    </>
  )
}
