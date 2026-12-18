import { TocNav } from './components/TocNav'
import { useActiveSection } from './hooks/useActiveSection'
import { NotesHero } from './NotesHero'
import { Codebase } from './sections/Codebase'
import { CloudProviders } from './sections/CloudProviders'
import { Configuration } from './sections/Configuration'
import { CoreConcepts } from './sections/CoreConcepts'
import { Dependencies } from './sections/Dependencies'
import { DockerVsNative } from './sections/DockerVsNative'
import { EngineeringFeatures } from './sections/EngineeringFeatures'
import { InterviewQa } from './sections/InterviewQa'
import { Models } from './sections/Models'
import { PipelineDiagram } from './sections/PipelineDiagram'
import { WhyRag } from './sections/WhyRag'

export default function NotesPage() {
  const { activeId, scrollTo } = useActiveSection()
  return (
    <div className="notes-layout">
      <div className="notes-content">
        <NotesHero />
        <WhyRag />
        <CoreConcepts />
        <PipelineDiagram />
        <Codebase />
        <EngineeringFeatures />
        <Configuration />
        <Dependencies />
        <Models />
        <CloudProviders />
        <DockerVsNative />
        <InterviewQa />
      </div>
      <TocNav activeId={activeId} onSelect={scrollTo} />
    </div>
  )
}
