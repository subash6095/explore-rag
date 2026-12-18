import { Card } from 'primereact/card'
import { NotesSection } from '../components/NotesSection'
import { RichText } from '../components/RichText'
import { FEATURES } from '../content/features'

export function EngineeringFeatures() {
  return (
    <NotesSection id="features" title="5. Key Engineering Features (Highlight These in Interviews!)">
      <div className="grid-2">
        {FEATURES.map((f) => (
          <Card key={f.title} title={<RichText text={f.title} />}>
            <p>
              <RichText text={f.body} />
            </p>
          </Card>
        ))}
      </div>
    </NotesSection>
  )
}
