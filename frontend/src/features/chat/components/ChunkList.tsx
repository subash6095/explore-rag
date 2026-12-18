import { Card } from 'primereact/card'
import { Tag } from 'primereact/tag'
import type { RetrievedChunk } from '../../../types/api'
import { formatPercent } from '../../../utils/format'

/** Retrieved chunks, all server text as plain text. */
export function ChunkList({ chunks }: { chunks: RetrievedChunk[] }) {
  if (chunks.length === 0) return <p className="text-muted">No chunks were retrieved.</p>
  return (
    <ul className="plain-list stack">
      {chunks.map((c) => (
        <li key={c.rank}>
          <Card>
            <div className="row between mb-2">
              <strong>
                #{c.rank} {c.fileName}
              </strong>
              <Tag severity="info" value={`Relevance: ${formatPercent(c.score)}`} />
            </div>
            <p className="pre-wrap text-muted">{c.text}</p>
          </Card>
        </li>
      ))}
    </ul>
  )
}
