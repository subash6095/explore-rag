import { Button } from 'primereact/button'
import { useNavigate } from 'react-router'
import { EmptyState } from './EmptyState'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <EmptyState icon="pi-compass" title="Page not found">
      <Button label="Back to Chat" icon="pi pi-arrow-left" onClick={() => navigate('/')} />
    </EmptyState>
  )
}
